import { describe, expect, it } from "vitest";
import { modulesFrom, organizationFrom } from "./posModels";

describe("POS response models", () => {
  it("unwraps nested Platform API responses", () => {
    expect(
      organizationFrom({ data: { organization: { id: "org-1" } } }),
    ).toEqual({ id: "org-1" });
    expect(modulesFrom({ data: { modules: [{ code: "inventory" }] } })).toEqual(
      [{ code: "inventory" }],
    );
  });
});
