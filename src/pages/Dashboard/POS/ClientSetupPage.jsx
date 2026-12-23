import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Button from "../../../components/common/Button";
import {
  AdminError,
  AdminLoading,
  BackLink,
  PageHeader,
  TextField,
} from "../../../components/admin/AdminUi";
import usePosResource from "../../../hooks/usePosResource";
import { platformAdminApi } from "../../../services/platformAdminApi";
import {
  posPlatformApi,
  unwrapCollection,
  unwrapEntity,
} from "../../../services/posPlatformApi";
import {
  BUSINESS_TYPES,
  FEATURES,
  featureLabels,
  featuresFromModules,
  licensePlanCode,
  menuPreview,
  modulesForFeatures,
  presetFor,
  toggleFeature,
} from "./clientSetup";
import {
  moduleCode,
  modulesFrom,
  organizationFrom,
  organizationName,
} from "./posModels";
import {
  licenseState,
  openServers,
  posAssignment,
  serverName,
  storeCode,
} from "../Clients/clientList";

const GROUPS = [...new Set(FEATURES.map((feature) => feature.group))];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ClientSetupPage() {
  const { organizationId } = useParams();
  return organizationId ? (
    <ExistingClient key={organizationId} organizationId={organizationId} />
  ) : (
    <NewClient />
  );
}

function ExistingClient({ organizationId }) {
  const resource = usePosResource(
    () =>
      Promise.all([
        posPlatformApi.getOrganization(organizationId),
        posPlatformApi.getModules(organizationId),
      ]),
    [organizationId],
  );
  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return <AdminError error={resource.error} retry={resource.refresh} />;
  const organization = organizationFrom(resource.data[0]);
  const enabled = modulesFrom(resource.data[1])
    .filter((module) => module.effectiveEnabled)
    .map(moduleCode);
  return (
    <SetupForm
      organizationId={organizationId}
      name={organizationName(organization)}
      initialType={organization?.businessProfile ?? "retail"}
      initialFeatures={featuresFromModules(enabled)}
      licenseStopped={!licenseState(organization).works}
    />
  );
}

function NewClient() {
  const [search] = useSearchParams();
  const clientId = search.get("client");
  // A record that was added earlier without a POS. The new POS is added to it.
  const resource = usePosResource(async () => {
    const [record, servers] = await Promise.all([
      clientId ? platformAdminApi.getClient(clientId) : {},
      posPlatformApi.listServers(),
    ]);
    return { record, servers: openServers(unwrapCollection(servers)) };
  }, [clientId]);
  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return <AdminError error={resource.error} retry={resource.refresh} />;
  const { record, servers } = resource.data;
  const pos = posAssignment(record);
  if (pos)
    return (
      <ExistingClient
        key={pos.external_tenant_id}
        organizationId={pos.external_tenant_id}
      />
    );
  return (
    <SetupForm
      key={clientId}
      record={record}
      servers={servers}
      initialType="cafe"
      initialFeatures={presetFor("cafe")}
      isNew
    />
  );
}

function SetupForm({
  organizationId: savedId,
  name: savedName = "",
  record,
  servers = [],
  initialType,
  initialFeatures,
  licenseStopped = false,
  isNew = false,
}) {
  const [details, setDetails] = useState({
    name: savedName || record?.display_name || record?.legal_name || "",
    ownerName: "",
    ownerEmail: record?.primary_email ?? "",
  });
  const [server, setServer] = useState(servers[0]?.code ?? "");
  const [type, setType] = useState(initialType);
  const [selected, setSelected] = useState(initialFeatures);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  // What is already done for a new client, so a retry continues and never creates a second one.
  const [created, setCreated] = useState(
    record?.id ? { clientId: record.id } : {},
  );
  const request = useRef({ body: "", key: "" });
  const messageRef = useRef(null);
  const organizationId = savedId ?? created.organizationId;
  const locked = Boolean(created.organizationId);

  useEffect(() => {
    if (message) messageRef.current?.focus();
  }, [message]);

  function chooseType(id) {
    setType(id);
    setSelected(presetFor(id));
    setNote("");
    setMessage(null);
  }

  function change(id, on) {
    const result = toggleFeature(selected, id, on);
    const others = featureLabels(result.changed).join(", ");
    setSelected(result.selected);
    setNote(
      others
        ? on
          ? `Also turned on, because it is needed: ${others}.`
          : `Also turned off, because it cannot work alone: ${others}.`
        : "",
    );
    setMessage(null);
  }

  function edit(field, value) {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function check() {
    if (!isNew) return {};
    const found = {};
    if (!details.name.trim()) found.name = "Enter the business name.";
    if (!server) found.server = "Choose a server.";
    if (!details.ownerName.trim()) found.ownerName = "Enter the owner's name.";
    if (!EMAIL.test(details.ownerEmail.trim()))
      found.ownerEmail = "Enter a valid email address.";
    return found;
  }

  async function createClient() {
    const progress = { ...created };
    const name = details.name.trim();
    const ownerName = details.ownerName.trim();
    const ownerEmail = details.ownerEmail.trim().toLowerCase();
    if (!progress.organizationId && !progress.clientId) {
      // Check first, so a used email never leaves a POS without a client record.
      const existing = (await platformAdminApi.listClients()).find(
        (item) => item.primary_email?.trim().toLowerCase() === ownerEmail,
      );
      if (existing && posAssignment(existing))
        throw Object.assign(
          new Error(
            `${existing.display_name || existing.legal_name} already uses ${ownerEmail} and has a POS. Use a different owner email.`,
          ),
          { nothingCreated: true },
        );
      progress.clientId = existing?.id;
    }
    if (!progress.organizationId) {
      const planCode = licensePlanCode(
        unwrapCollection(await posPlatformApi.listPlans(server), ["plans"]),
      );
      if (!planCode)
        throw new Error("The POS server has no plan that can be used.");
      const body = {
        server,
        name,
        currency: "PHP",
        timezone: "Asia/Manila",
        planCode,
        subscriptionStatus: "active",
        businessProfile: type,
        ownerEmail,
        ownerName,
      };
      // The same details keep the same key, so a repeated request returns the same client.
      const text = JSON.stringify(body);
      if (request.current.body !== text)
        request.current = {
          body: text,
          key: `ximo-setup-${crypto.randomUUID()}`,
        };
      const organization = unwrapEntity(
        await posPlatformApi.createOrganization(body, request.current.key),
        ["organization"],
      );
      progress.organizationId = organization?.id;
      if (!progress.organizationId)
        throw new Error("The POS server did not return the new client.");
      setCreated({ ...progress });
    }
    if (!progress.clientId) {
      const client = await platformAdminApi.createClient({
        kind: "company",
        status: "active",
        legalName: name,
        displayName: "",
        primaryEmail: ownerEmail,
        primaryPhone: "",
        industry: BUSINESS_TYPES.find((item) => item.id === type)?.label ?? "",
        currency: "PHP",
        timezone: "Asia/Manila",
      });
      progress.clientId = client.id;
      setCreated({ ...progress });
    }
    if (!progress.assigned) {
      await platformAdminApi.assignSystem(progress.clientId, {
        externalTenantId: progress.organizationId,
        metadata: { ownerEmail, ownerName, invitationStatus: "pending" },
      });
      progress.assigned = true;
      setCreated({ ...progress });
    }
    return progress.organizationId;
  }

  async function save(event) {
    event.preventDefault();
    const found = check();
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }
    setSaving(true);
    setMessage(null);
    const creating = isNew && !created.done;
    let id = organizationId;
    try {
      if (creating) id = await createClient();
      await posPlatformApi.saveSetup(id, {
        businessProfile: type,
        enabledModules: modulesForFeatures(selected),
      });
      if (creating) setCreated((current) => ({ ...current, done: true }));
      setMessage({
        type: "success",
        text: creating
          ? `Client created. A link to set a password was sent to ${details.ownerEmail.trim()}.${storeCode(id) ? ` Store code: ${storeCode(id)}.` : ""}`
          : "Setup saved. On the client's POS, open More and tap Refresh access.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: creating && !error.nothingCreated
          ? `${error.message} Press the button again to continue. It will not create a second client.`
          : error.message,
      });
    } finally {
      setSaving(false);
    }
  }

  const menu = menuPreview(type, selected);
  const createNow = isNew && !created.done;

  return (
    <form onSubmit={save} noValidate>
      <BackLink to={savedId ? `/admin/pos/${savedId}` : "/admin/clients"}>
        {savedId ? savedName : "Clients"}
      </BackLink>
      <PageHeader
        title={isNew ? "New client" : "Change setup"}
        description="Choose the business type, then turn features on or off."
      />

      {licenseStopped && (
        <p className="mb-6 rounded-card bg-amber-50 p-4 text-sm text-amber-900">
          This client&apos;s license is not active, so all features stay hidden.{" "}
          <Link
            className="font-semibold underline underline-offset-2"
            to={`/admin/pos/${savedId}`}
          >
            Open the license
          </Link>
        </p>
      )}
      {message && (
        <div
          ref={messageRef}
          tabIndex={-1}
          role={message.type === "error" ? "alert" : "status"}
          className={`mb-6 rounded-card p-4 text-sm ${
            message.type === "error"
              ? "bg-red-50 text-red-800"
              : "bg-primary-50 text-primary-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {isNew && (
        <fieldset disabled={saving || locked} className="mb-8">
          <legend className="mb-3 text-lg font-semibold">Business</legend>
          <div className="grid gap-4 md:grid-cols-3">
            <TextField
              id="name"
              label="Business name"
              value={details.name}
              error={errors.name}
              onChange={(value) => edit("name", value)}
            />
            <TextField
              id="ownerName"
              label="Owner's name"
              value={details.ownerName}
              error={errors.ownerName}
              onChange={(value) => edit("ownerName", value)}
            />
            <TextField
              id="ownerEmail"
              label="Owner's email"
              type="email"
              value={details.ownerEmail}
              error={errors.ownerEmail}
              onChange={(value) => edit("ownerEmail", value)}
            />
          </div>
          <div className="mt-4 max-w-md">
            <label
              htmlFor="server"
              className="mb-1.5 block text-sm font-medium"
            >
              Server
            </label>
            <select
              id="server"
              value={server}
              aria-invalid={Boolean(errors.server)}
              onChange={(event) => setServer(event.target.value)}
              className="min-h-12 w-full rounded-button border border-neutral-300 bg-white px-3 disabled:bg-neutral-100"
            >
              {!servers.length && <option value="">No free server</option>}
              {servers.map((item) => (
                <option key={item.code} value={item.code}>
                  {serverName(item.code)}
                </option>
              ))}
            </select>
            {errors.server && (
              <p className="mt-1 text-sm text-red-700">{errors.server}</p>
            )}
            <p className="mt-1 text-sm text-neutral-500">
              {server === "shared"
                ? "This client will share a server with other clients. "
                : server
                  ? "This server is for this client only. "
                  : ""}
              <Link
                className="font-semibold text-primary underline underline-offset-2"
                to="/admin/servers"
              >
                Connect a new server
              </Link>
            </p>
          </div>
        </fieldset>
      )}

      <fieldset disabled={saving} className="mb-8">
        <legend className="mb-3 text-lg font-semibold">Business type</legend>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {BUSINESS_TYPES.map((item) => (
            <label
              key={item.id}
              className={`cursor-pointer rounded-card border p-4 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 ${
                type === item.id
                  ? "border-primary bg-primary text-white"
                  : "border-neutral-200 bg-white hover:border-primary-300"
              }`}
            >
              <input
                type="radio"
                name="businessType"
                className="sr-only"
                checked={type === item.id}
                onChange={() => chooseType(item.id)}
              />
              <span className="block font-semibold">{item.label}</span>
              <span
                className={`mt-1 block text-sm ${type === item.id ? "text-primary-100" : "text-neutral-500"}`}
              >
                {item.description}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-neutral-500">
          Choosing a type resets the switches below to its usual features.
        </p>
      </fieldset>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <fieldset disabled={saving} className="min-w-0">
          <legend className="mb-1 text-lg font-semibold">Features</legend>
          <p className="mb-4 text-sm text-neutral-500">
            Selling, items, orders, returns, cash count, and activity logs are
            always included.
          </p>
          <p
            role="status"
            className={
              note
                ? "mb-4 rounded-button bg-amber-50 px-3 py-2 text-sm text-amber-900"
                : "sr-only"
            }
          >
            {note}
          </p>
          <div className="rounded-card border border-neutral-200 bg-white px-5">
            {GROUPS.map((group) => (
              <section key={group} aria-label={group} className="py-3">
                <h3 className="pt-2 text-sm font-semibold text-primary">
                  {group}
                </h3>
                {FEATURES.filter((feature) => feature.group === group).map(
                  (feature) => (
                    <FeatureSwitch
                      key={feature.id}
                      feature={feature}
                      on={selected.includes(feature.id)}
                      onChange={(on) => change(feature.id, on)}
                    />
                  ),
                )}
              </section>
            ))}
          </div>
        </fieldset>

        <aside className="lg:sticky lg:top-8">
          <h2 className="mb-1 text-lg font-semibold">What the owner sees</h2>
          <p className="mb-4 text-sm text-neutral-500">
            Cashiers see fewer pages.
          </p>
          <div className="space-y-4 rounded-card bg-primary p-5 text-white">
            {menu.map((section) => (
              <section key={section.title}>
                <h3 className="text-sm text-primary-100">{section.title}</h3>
                <ul className="mt-1">
                  {section.pages.map((page) => (
                    <li key={page} className="py-1 font-medium">
                      {page}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <Button type="submit" loading={saving} className="mt-4 w-full">
            {createNow ? "Create client" : "Save setup"}
          </Button>
          {createNow && (
            <p className="mt-2 text-sm text-neutral-500">
              This emails the owner a link to set a password.
            </p>
          )}
          {created.done && (
            <Link
              className="mt-3 block text-center text-sm font-semibold text-primary"
              to={`/admin/clients/${created.clientId}`}
            >
              Open client
            </Link>
          )}
        </aside>
      </div>
    </form>
  );
}

function FeatureSwitch({ feature, on, onChange }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block font-medium">{feature.label}</span>
        <span className="block text-sm text-neutral-500">
          {feature.description}
        </span>
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={on}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="h-7 w-12 rounded-full bg-neutral-300 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2" />
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
