import {
  unwrapCollection,
  unwrapEntity,
} from "../../../services/posPlatformApi";

export function organizationFrom(payload) {
  return unwrapEntity(payload, ["organization"]);
}

export function modulesFrom(payload) {
  return unwrapCollection(payload, ["modules"]);
}

export function organizationName(organization) {
  return organization?.name ?? "POS account";
}

export function organizationStatus(organization) {
  return organization?.subscriptionStatus ?? "unknown";
}

export function moduleCode(module) {
  return module?.code;
}
