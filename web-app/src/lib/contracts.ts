import { delegationRegistryABI, policyGateABI } from "../contract/abi/delegation";
import deployment from "../deployments/localhost.json";

export const contractAddresses = {
    delegationRegistry: deployment.delegationRegistry,
    policyGate: deployment.policyGate,
};

// X Layer chain ID
export const xLayerChainId = {
    mainnet: 196,
    testnet: 195,
};

export const blockExplorer = {
    delegationRegistry: "https://xlayer.calldev.click/address/{{address}}",
    policyGate: "https://xlayer.calldev.click/address/{{address}}",
};


export const contractABIs = {
    delegationRegistry: delegationRegistryABI,
    policyGate: policyGateABI,
};
