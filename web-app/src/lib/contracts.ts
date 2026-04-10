import { delegationRegistryABI, policyGateABI } from "../contract/abi/delegation";
import deployment from "../deployments/xlayerTestnet.json";

export const contractAddresses = {
    delegationRegistry: deployment.delegationRegistry,
    policyGate: deployment.policyGate,
};

// X Layer chain ID
export const xLayerChainId = {
    mainnet: 196,
    testnet: 1952,
};

export const blockExplorer = {
    delegationRegistry: "https://xlayer.calldev.click/address/{{address}}",
    policyGate: "https://xlayer.calldev.click/address/{{address}}",
};


export const contractABIs = {
    delegationRegistry: delegationRegistryABI,
    policyGate: policyGateABI,
};
