// What a client setup can contain. Module codes match the POS server.

/** Every store has these. They have no switch. */
export const CORE_MODULES = [
  "pos",
  "products",
  "registers",
  "returns",
  "dashboard",
  "audit",
];

/** The switches on the setup page. `needs` lists other switches that must be on too. */
export const FEATURES = [
  {
    id: "inventory",
    group: "Daily use",
    label: "Stock count",
    description: "Know how many items are left",
    modules: ["inventory"],
  },
  {
    id: "reports",
    group: "Daily use",
    label: "Reports",
    description: "Sales, VAT, and the BIR readings",
    modules: ["reports"],
  },
  {
    id: "held",
    group: "Daily use",
    label: "Hold a sale",
    description: "Save an order and finish it later",
    modules: ["held_sales"],
  },
  {
    id: "offline",
    group: "Daily use",
    label: "Sell without internet",
    description: "Sales are saved and sent when internet is back",
    modules: ["offline"],
  },
  {
    id: "customers",
    group: "Customers",
    label: "Customer list",
    description: "Names and TIN for invoices",
    modules: ["customers"],
  },
  {
    id: "promotions",
    group: "Customers",
    label: "Promotions",
    description: "Combos and discounts",
    modules: ["promotions"],
  },
  {
    id: "recipes",
    group: "Kitchen",
    label: "Recipes",
    description: "Subtract ingredients when an item is sold",
    modules: ["ingredients", "recipes", "prepared_food"],
    needs: ["inventory"],
  },
  {
    id: "production",
    group: "Kitchen",
    label: "Batches and repacking",
    description: "Bake a batch, or split bulk items into packs",
    modules: ["production"],
    needs: ["inventory"],
  },
  {
    id: "buying",
    group: "Stock supply",
    label: "Suppliers and buying",
    description: "Purchase orders and deliveries",
    modules: ["suppliers", "purchasing"],
    needs: ["inventory"],
  },
  {
    id: "transfers",
    group: "Stock supply",
    label: "Branch transfers",
    description: "For clients with two or more branches",
    modules: ["stock_transfers"],
    needs: ["inventory"],
  },
  {
    id: "printer",
    group: "Devices",
    label: "Receipt printer",
    description: "Print receipts on a Bluetooth printer",
    modules: ["receipt_printer"],
  },
  {
    id: "scanner",
    group: "Devices",
    label: "Barcode scanner",
    description: "Scan items instead of searching",
    modules: ["barcode_scanner"],
  },
];

/** Business types and the features each one starts with. */
export const BUSINESS_TYPES = [
  {
    id: "cafe",
    label: "Café",
    description: "Coffee and pastries",
    features: ["inventory", "reports", "held", "offline", "printer"],
  },
  {
    id: "retail",
    label: "Retail store",
    description: "Sari-sari store, grocery",
    features: [
      "inventory",
      "reports",
      "held",
      "offline",
      "customers",
      "buying",
      "production",
      "printer",
      "scanner",
    ],
  },
  {
    id: "food_service",
    label: "Restaurant",
    description: "Cooked food with recipes",
    features: [
      "inventory",
      "reports",
      "held",
      "offline",
      "recipes",
      "production",
      "buying",
      "printer",
    ],
  },
  {
    id: "hybrid",
    label: "Store and food",
    description: "Sells packed goods and cooked food",
    features: [
      "inventory",
      "reports",
      "held",
      "offline",
      "customers",
      "recipes",
      "production",
      "buying",
      "printer",
      "scanner",
    ],
  },
];

const featureById = new Map(FEATURES.map((feature) => [feature.id, feature]));

export function presetFor(typeId) {
  return [
    ...(BUSINESS_TYPES.find((type) => type.id === typeId)?.features ?? []),
  ];
}

/** Switch one feature. Returns the new list and the other features that changed with it. */
export function toggleFeature(selected, id, on) {
  const next = new Set(selected);
  const changed = [];
  if (on) {
    next.add(id);
    for (const need of featureById.get(id)?.needs ?? []) {
      if (!next.has(need)) {
        next.add(need);
        changed.push(need);
      }
    }
  } else {
    next.delete(id);
    for (const feature of FEATURES) {
      if (next.has(feature.id) && feature.needs?.includes(id)) {
        next.delete(feature.id);
        changed.push(feature.id);
      }
    }
  }
  return {
    selected: FEATURES.map((feature) => feature.id).filter((key) =>
      next.has(key),
    ),
    changed,
  };
}

export function modulesForFeatures(selected) {
  return FEATURES.filter((feature) => selected.includes(feature.id)).flatMap(
    (feature) => feature.modules,
  );
}

/** Read the switches back from the module codes that are on in the POS. */
export function featuresFromModules(codes) {
  const enabled = new Set(codes);
  return FEATURES.filter((feature) =>
    feature.modules.every((code) => enabled.has(code)),
  ).map((feature) => feature.id);
}

export function featureLabels(ids) {
  return ids.map((id) => featureById.get(id)?.label).filter(Boolean);
}

/** The owner's pages in the POS for these choices, with the names the POS uses. */
export function menuPreview(typeId, selected) {
  const has = (id) => selected.includes(id);
  const pick = (...entries) =>
    entries.filter(([show]) => show).map(([, title]) => title);
  return [
    {
      title: "Main menu",
      pages: pick(
        [true, "Sell"],
        [true, "Orders"],
        [true, "Items"],
        [has("inventory"), "Stock"],
        [has("reports"), "Reports"],
      ),
    },
    {
      title: "Under More",
      pages: pick(
        [true, "Today"],
        [has("reports"), "Analytics"],
        [has("customers"), "Customers"],
        [true, "Shift & cash"],
        [true, "Returns"],
        [has("buying"), "Purchasing"],
        [has("transfers"), "Stock transfers"],
        [has("promotions"), "Promotions"],
        [true, "Staff, branches, and settings"],
        [true, "Activity log"],
        [has("offline"), "Offline sync"],
      ),
    },
    {
      title: "Under All pages",
      pages: pick(
        [has("production") && typeId === "retail", "Repacking"],
        [has("recipes") && typeId !== "retail", "Ingredients and recipes"],
        [has("production") && typeId !== "retail", "Batch production"],
      ),
    },
  ].filter((section) => section.pages.length);
}

/** Plans still exist inside the POS server. A license only needs one that can start as active. */
export function licensePlanCode(plans) {
  const usable = plans.filter(
    (plan) =>
      plan.isActive !== false &&
      plan.isAvailableForOnboarding !== false &&
      (plan.allowedOnboardingStatuses ?? ["active"]).includes("active"),
  );
  return (
    usable.find((plan) => plan.code === "business")?.code ?? usable[0]?.code
  );
}
