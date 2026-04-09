import type { Address } from "viem";

import type { PolicyRecord } from "./contracts";

export function stringify(value: unknown): string {
  return JSON.stringify(
    value,
    (_key, current) => (typeof current === "bigint" ? current.toString() : current),
    2
  );
}

export function formatPolicy(policy: PolicyRecord | null, extras: Record<string, unknown> = {}) {
  if (!policy) {
    return stringify({ exists: false, ...extras });
  }

  return stringify({
    ...extras,
    exists: policy.exists,
    owner: policy.owner,
    agentWallet: policy.agentWallet,
    tokenAllowlist: policy.tokenAllowlist,
    protocolAllowlist: policy.protocolAllowlist,
    allowedActions: policy.allowedActions,
    maxAmountPerTx: policy.maxAmountPerTx.toString(),
    dailySpendCap: policy.dailySpendCap.toString(),
    currentDaySpend: policy.currentDaySpend.toString(),
    lastResetDay: policy.lastResetDay.toString(),
    validUntil: policy.validUntil.toString(),
    subDelegationAllowed: policy.subDelegationAllowed,
    active: policy.active,
  });
}

export function formatAddressList(addresses: Address[]) {
  return addresses.map((address) => address.toLowerCase());
}
