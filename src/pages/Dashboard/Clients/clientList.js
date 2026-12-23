import { BUSINESS_TYPES } from "../POS/clientSetup";
import { organizationName, organizationStatus } from "../POS/posModels";

export function businessTypeLabel(organization) {
  const id = organization?.businessProfile;
  return BUSINESS_TYPES.find((type) => type.id === id)?.label ?? "";
}

export function posAssignment(client) {
  return client?.client_systems?.find((item) => item.system_code === "pos");
}

/** The store code of a client with its own server. Clients on the shared server have none. */
export function storeCode(organizationId) {
  return organizationId?.includes(".") ? organizationId.split(".")[0] : "";
}

/** Servers a new client can use. A separate server holds one client only. */
export function openServers(servers) {
  return servers
    .filter(
      (server) => server.code === "shared" || server.clients?.length === 0,
    )
    .sort((a, b) => (a.code === "shared") - (b.code === "shared"));
}

export const serverName = (code) =>
  code === "shared" ? "Shared server" : code;

export function formatDate(value) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "Asia/Manila",
      })
    : "";
}

/**
 * Whether the POS works for this client now. Clients made before licenses
 * can still have an end date, and the POS server locks them on that day.
 */
export function licenseState(organization, now = Date.now()) {
  const status = organizationStatus(organization);
  const endsAt = organization?.currentPeriodEndsAt ?? null;
  const ended = Boolean(endsAt) && new Date(endsAt).getTime() <= now;
  const works = ["active", "trialing"].includes(status) && !ended;
  if (!works)
    return {
      works,
      endsAt: null,
      label: ended && status !== "cancelled" ? "Ended" : "Stopped",
      tone: "bad",
    };
  if (endsAt)
    return {
      works,
      endsAt,
      label: `Ends ${formatDate(endsAt)}`,
      tone: "warn",
    };
  return { works, endsAt: null, label: "Active", tone: "good" };
}

/**
 * One row per client. `organizations` is null when the POS server cannot be
 * reached, so linked clients then show an unknown license instead of vanishing.
 */
export function mergeClients(clients, organizations) {
  const byId = new Map((organizations ?? []).map((item) => [item.id, item]));
  const linked = new Set();
  const rows = clients.map((client) => {
    const organizationId = posAssignment(client)?.external_tenant_id;
    if (organizationId) linked.add(organizationId);
    const organization = byId.get(organizationId);
    return {
      key: client.id,
      to: `/admin/clients/${client.id}`,
      name: client.display_name || client.legal_name,
      contact: organization?.ownerEmail || client.primary_email || "",
      type: businessTypeLabel(organization),
      license: organization
        ? licenseState(organization)
        : organizationId
          ? { label: "Unknown", tone: "none" }
          : { label: "No POS yet", tone: "none" },
    };
  });
  for (const organization of organizations ?? []) {
    if (linked.has(organization.id)) continue;
    rows.push({
      key: organization.id,
      to: `/admin/pos/${organization.id}`,
      name: organizationName(organization),
      contact: organization.ownerEmail || "",
      type: businessTypeLabel(organization),
      license: licenseState(organization),
    });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export function searchClients(rows, text) {
  const wanted = text.trim().toLowerCase();
  return wanted
    ? rows.filter((row) =>
        [row.name, row.contact, row.type].some((value) =>
          value.toLowerCase().includes(wanted),
        ),
      )
    : rows;
}
