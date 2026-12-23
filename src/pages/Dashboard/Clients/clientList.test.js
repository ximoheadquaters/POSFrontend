import { describe, expect, it } from "vitest";
import {
  licenseState,
  mergeClients,
  openServers,
  searchClients,
  storeCode,
} from "./clientList";

const NOW = Date.parse("2026-12-23T00:00:00Z");
const client = (id, name, organizationId) => ({
  id,
  legal_name: name,
  client_systems: organizationId
    ? [{ system_code: "pos", external_tenant_id: organizationId }]
    : [],
});
const org = (id, name, extra = {}) => ({
  id,
  name,
  businessProfile: "cafe",
  subscriptionStatus: "active",
  ...extra,
});

describe("licenseState", () => {
  it("is active with no end date", () => {
    expect(licenseState(org("1", "A"), NOW)).toMatchObject({
      works: true,
      label: "Active",
    });
  });

  it("warns about an old end date and stops after it", () => {
    const ends = (currentPeriodEndsAt) =>
      licenseState(org("1", "A", { currentPeriodEndsAt }), NOW);
    expect(ends("2027-01-05T00:00:00Z")).toMatchObject({
      works: true,
      tone: "warn",
      label: "Ends Jan 5, 2027",
    });
    expect(ends("2026-12-01T00:00:00Z")).toMatchObject({
      works: false,
      label: "Ended",
    });
  });

  it("is stopped when the POS server has it cancelled or unpaid", () => {
    for (const subscriptionStatus of ["cancelled", "past_due"])
      expect(
        licenseState(org("1", "A", { subscriptionStatus }), NOW),
      ).toMatchObject({ works: false, label: "Stopped" });
  });
});

describe("separate servers", () => {
  it("offers empty servers first and never a used or silent one", () => {
    const servers = [
      { code: "shared", clients: ["A", "B"] },
      { code: "bean-bar", clients: [] },
      { code: "used", clients: ["C"] },
      { code: "silent", clients: null },
    ];
    expect(openServers(servers).map((item) => item.code)).toEqual([
      "bean-bar",
      "shared",
    ]);
  });

  it("reads the store code from the client's ID", () => {
    expect(storeCode("bean-bar.o1")).toBe("bean-bar");
    expect(storeCode("o1")).toBe("");
    expect(storeCode(undefined)).toBe("");
  });
});

describe("mergeClients", () => {
  it("shows each client once, with or without a record", () => {
    const rows = mergeClients(
      [client("c1", "Bean Bar", "o1"), client("c2", "Zed Trading")],
      [org("o1", "Bean Bar"), org("o2", "Alpha Store")],
    );
    expect(rows.map((row) => [row.name, row.to, row.license.label])).toEqual([
      ["Alpha Store", "/admin/pos/o2", "Active"],
      ["Bean Bar", "/admin/clients/c1", "Active"],
      ["Zed Trading", "/admin/clients/c2", "No POS yet"],
    ]);
  });

  it("keeps clients when the POS server is down", () => {
    const [row] = mergeClients([client("c1", "Bean Bar", "o1")], null);
    expect(row.license.label).toBe("Unknown");
  });

  it("searches by name, email, and type", () => {
    const rows = mergeClients(
      [],
      [org("o1", "Bean Bar", { ownerEmail: "ana@bean.test" })],
    );
    expect(searchClients(rows, "ANA")).toHaveLength(1);
    expect(searchClients(rows, "café")).toHaveLength(1);
    expect(searchClients(rows, "zzz")).toHaveLength(0);
  });
});
