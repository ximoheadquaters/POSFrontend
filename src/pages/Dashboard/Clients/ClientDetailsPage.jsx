import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import {
  AdminError,
  AdminLoading,
  BackLink,
  Notice,
  PageHeader,
  StatusBadge,
} from "../../../components/admin/AdminUi";
import usePosResource from "../../../hooks/usePosResource";
import { platformAdminApi } from "../../../services/platformAdminApi";
import {
  posPlatformApi,
  unwrapCollection,
} from "../../../services/posPlatformApi";
import { featureLabels, featuresFromModules } from "../POS/clientSetup";
import {
  moduleCode,
  modulesFrom,
  organizationFrom,
  organizationName,
} from "../POS/posModels";
import {
  businessTypeLabel,
  formatDate,
  licenseState,
  posAssignment,
  storeCode,
} from "./clientList";

/** Opened by client record, or by POS account when that account has no record. */
async function loadClient(clientId, organizationId) {
  const client = clientId
    ? await platformAdminApi.getClient(clientId)
    : (await platformAdminApi.listClients()).find(
        (item) => posAssignment(item)?.external_tenant_id === organizationId,
      );
  const id = organizationId ?? posAssignment(client)?.external_tenant_id;
  if (!id) return { client };
  try {
    const [organization, modules] = await Promise.all([
      posPlatformApi.getOrganization(id),
      posPlatformApi.getModules(id),
    ]);
    return {
      client,
      id,
      organization: organizationFrom(organization),
      features: featureLabels(
        featuresFromModules(
          modulesFrom(modules)
            .filter((module) => module.effectiveEnabled)
            .map(moduleCode),
        ),
      ),
    };
  } catch (error) {
    if (!client) throw error;
    return { client, id, posError: error };
  }
}

export default function ClientDetailsPage() {
  const { clientId, organizationId } = useParams();
  const resource = usePosResource(
    () => loadClient(clientId, organizationId),
    [clientId, organizationId],
  );
  const [asking, setAsking] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return (
      <>
        <BackLink to="/admin/clients">Clients</BackLink>
        <AdminError error={resource.error} retry={resource.refresh} />
      </>
    );

  const { client, id, organization, features, posError } = resource.data;
  const saved = posAssignment(client)?.metadata;
  const name =
    client?.display_name ||
    client?.legal_name ||
    organizationName(organization);
  const owner = {
    name: organization?.ownerName || saved?.ownerName || "",
    email:
      organization?.ownerEmail ||
      saved?.ownerEmail ||
      client?.primary_email ||
      "",
  };
  const license = organization && licenseState(organization);

  const actions = {
    start: {
      title: "Turn on this license?",
      body: `${name} can use the POS again. The license will have no end date.`,
      button: "Turn on license",
      done: "License is on.",
      run: () => posPlatformApi.setLicense(id, true),
    },
    keep: {
      title: "Remove the end date?",
      body: `${name} can keep using the POS with no end date.`,
      button: "Remove end date",
      done: "End date removed.",
      run: () => posPlatformApi.setLicense(id, true),
    },
    stop: {
      title: "Stop this license?",
      body: `${name} cannot sell on the POS until you turn the license on again. Their records are kept.`,
      button: "Stop license",
      done: "License stopped.",
      run: () => posPlatformApi.setLicense(id, false),
    },
    link: {
      title: "Send a new password link?",
      body: `The link goes to ${owner.email}. Older links stop working.`,
      button: "Send link",
      done: `A password link was sent to ${owner.email}.`,
      run: () => posPlatformApi.resendOwnerInvitation(id, owner.email),
    },
  };
  const action = actions[asking?.id];

  function ask(actionId) {
    setMessage(null);
    setAsking({ id: actionId });
  }

  async function confirm() {
    setSaving(true);
    try {
      await action.run();
      setMessage({ tone: "good", text: action.done });
      if (asking.id !== "link") resource.refresh();
    } catch (error) {
      setMessage({ tone: "bad", text: error.message });
    } finally {
      setSaving(false);
      setAsking(null);
    }
  }

  return (
    <>
      <BackLink to="/admin/clients">Clients</BackLink>
      <PageHeader title={name} description={businessTypeLabel(organization)} />
      {message && (
        <div className="mb-5">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
      {posError && (
        <div className="mb-5">
          <AdminError error={posError} retry={resource.refresh} />
        </div>
      )}
      {!id && <NoPos client={client} onLinked={resource.refresh} />}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {organization && (
          <Card
            title="Features"
            action={
              <Link
                className="inline-flex min-h-11 items-center rounded-button bg-primary px-5 font-medium text-white hover:bg-primary-600"
                to={`/admin/pos/${id}/setup`}
              >
                Change
              </Link>
            }
          >
            {!license.works ? (
              <p className="text-neutral-600">
                All features are hidden while the license is stopped.
              </p>
            ) : features.length ? (
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 py-2">
                    <Check
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                      className="text-primary-500"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-600">Only basic selling is on.</p>
            )}
          </Card>
        )}
        <div className="space-y-5">
          {license && (
            <Card
              title="License"
              action={
                <StatusBadge tone={license.tone}>{license.label}</StatusBadge>
              }
            >
              <p className="mb-4 text-neutral-600">
                {!license.works
                  ? "This client cannot sell on the POS."
                  : license.endsAt
                    ? `The POS stops working on ${formatDate(license.endsAt)}.`
                    : "No end date."}
              </p>
              <div className="flex flex-wrap gap-2">
                {!license.works && (
                  <Button size="sm" onClick={() => ask("start")}>
                    Turn on license
                  </Button>
                )}
                {license.endsAt && (
                  <Button size="sm" onClick={() => ask("keep")}>
                    Remove end date
                  </Button>
                )}
                {license.works && (
                  <button
                    type="button"
                    onClick={() => ask("stop")}
                    className="min-h-11 rounded-button border border-red-200 px-4 text-sm font-medium text-red-800 hover:bg-red-50"
                  >
                    Stop license
                  </button>
                )}
              </div>
            </Card>
          )}
          {storeCode(id) && (
            <Card title="Store code">
              <p className="select-all text-xl font-semibold">
                {storeCode(id)}
              </p>
              <p className="mt-1 text-neutral-600">
                The client types this once on each new device.
              </p>
            </Card>
          )}
          <Card title={id ? "Owner" : "Contact"}>
            {owner.name && <p className="font-medium">{owner.name}</p>}
            <p className="break-all text-neutral-600">
              {owner.email || "No email saved"}
            </p>
            {client?.primary_phone && (
              <p className="text-neutral-600">{client.primary_phone}</p>
            )}
            {organization && owner.email && (
              <button
                type="button"
                onClick={() => ask("link")}
                className="mt-4 min-h-11 rounded-button border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-100"
              >
                Send new password link
              </button>
            )}
          </Card>
        </div>
      </div>

      <Modal
        isOpen={Boolean(action)}
        onClose={() => !saving && setAsking(null)}
        title={action?.title}
      >
        <p className="text-neutral-600">{action?.body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setAsking(null)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={confirm}
            loading={saving}
            className={
              asking?.id === "stop" ? "!bg-red-700 hover:!bg-red-800" : ""
            }
          >
            {action?.button}
          </Button>
        </div>
      </Modal>
    </>
  );
}

function Card({ title, action, children }) {
  return (
    <section className="rounded-card bg-white p-5">
      <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A client record made without a POS: make a new one, or link one that exists. */
function NoPos({ client, onLinked }) {
  const navigate = useNavigate();
  const resource = usePosResource(
    () =>
      Promise.all([
        posPlatformApi.listOrganizations(),
        platformAdminApi.listClients(),
      ]),
    [client.id],
  );
  const [chosen, setChosen] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const linked = new Set(
    (resource.data?.[1] ?? []).map(
      (item) => posAssignment(item)?.external_tenant_id,
    ),
  );
  const free = unwrapCollection(resource.data?.[0], ["organizations"]).filter(
    (item) => !linked.has(item.id),
  );

  async function link(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await platformAdminApi.assignSystem(client.id, {
        systemCode: "pos",
        externalTenantId: chosen,
      });
      onLinked();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  return (
    <div className="mb-5">
      <Card
        title="This client has no POS yet"
        action={
          <Button
            size="sm"
            onClick={() => navigate(`/admin/clients/new?client=${client.id}`)}
          >
            Set up POS
          </Button>
        }
      >
        {error && <Notice tone="bad">{error}</Notice>}
        {free.length > 0 && (
          <form onSubmit={link} className="mt-3">
            <label htmlFor="existing" className="mb-1.5 block text-sm">
              Or connect a POS account that already exists
            </label>
            <div className="flex flex-wrap gap-2">
              <select
                id="existing"
                required
                value={chosen}
                onChange={(event) => setChosen(event.target.value)}
                className="min-h-12 min-w-0 flex-1 rounded-button border border-neutral-300 bg-white px-3"
              >
                <option value="">Choose a POS account</option>
                {free.map((item) => (
                  <option key={item.id} value={item.id}>
                    {organizationName(item)}
                  </option>
                ))}
              </select>
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                loading={saving}
                disabled={!chosen}
              >
                Connect
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
