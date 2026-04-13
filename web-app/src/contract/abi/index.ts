import type { Abi } from "viem";
import { delegationRegistryAbi as DelegationRegistryAbiType } from "./DelegationRegistry";
import { policyGateAbi as PolicyGateAbiType } from "./PolicyGate";

export const delegationRegistryAbi: Abi = DelegationRegistryAbiType as unknown as Abi;
export const policyGateAbi: Abi = PolicyGateAbiType as unknown as Abi;