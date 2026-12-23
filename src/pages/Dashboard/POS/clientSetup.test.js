import { describe, expect, it } from "vitest";
import {
  BUSINESS_TYPES,
  FEATURES,
  featuresFromModules,
  licensePlanCode,
  menuPreview,
  modulesForFeatures,
  presetFor,
  toggleFeature,
} from "./clientSetup";

const pages = (type, features) =>
  menuPreview(type, features).flatMap((section) => section.pages);

describe("client setup", () => {
  it("starts a café without the kitchen and buying features", () => {
    const cafe = modulesForFeatures(presetFor("cafe"));
    expect(cafe).toEqual([
      "inventory",
      "reports",
      "held_sales",
      "offline",
      "receipt_printer",
    ]);
  });

  it("gives every business type a complete set of features", () => {
    for (const type of BUSINESS_TYPES) {
      for (const id of type.features) {
        const feature = FEATURES.find((item) => item.id === id);
        expect(feature, `${type.id}: ${id}`).toBeTruthy();
        for (const need of feature.needs ?? [])
          expect(type.features).toContain(need);
      }
    }
  });

  it("turns on what a feature needs", () => {
    expect(toggleFeature([], "recipes", true)).toEqual({
      selected: ["inventory", "recipes"],
      changed: ["inventory"],
    });
  });

  it("turns off what can no longer work", () => {
    expect(
      toggleFeature(["inventory", "reports", "buying"], "inventory", false),
    ).toEqual({ selected: ["reports"], changed: ["buying"] });
  });

  it("reads saved modules back as the same switches", () => {
    for (const type of BUSINESS_TYPES) {
      const selected = toggleFeature(
        presetFor(type.id),
        "reports",
        true,
      ).selected;
      expect(featuresFromModules(modulesForFeatures(selected))).toEqual(
        selected,
      );
    }
  });

  it("shows only the pages the client will have", () => {
    expect(pages("cafe", [])).toEqual([
      "Sell",
      "Orders",
      "Items",
      "Today",
      "Shift & cash",
      "Returns",
      "Staff, branches, and settings",
      "Activity log",
    ]);
    expect(pages("cafe", ["inventory", "customers"])).toEqual(
      expect.arrayContaining(["Stock", "Customers"]),
    );
    expect(pages("retail", ["production"])).toContain("Repacking");
    expect(pages("food_service", ["production"])).toContain("Batch production");
  });

  it("picks a plan that can start as active", () => {
    expect(
      licensePlanCode([
        { code: "starter", allowedOnboardingStatuses: ["trialing"] },
        { code: "professional", allowedOnboardingStatuses: ["active"] },
      ]),
    ).toBe("professional");
    expect(licensePlanCode([])).toBeUndefined();
  });
});
