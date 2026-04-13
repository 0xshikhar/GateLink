import { delegationRegistryAbi, policyGateAbi } from "../contract/abi/index";
import deployment from "../deployments/xlayerTestnet.json";

export const contractAddresses = {
    delegationRegistry: deployment.delegationRegistry,
    policyGate: deployment.policyGate,
};

export const xLayerChainId = {
    mainnet: 196,
    testnet: 1952,
};

export const blockExplorer = {
    delegationRegistry: "https://xlayer.calldev.click/address/{{address}}",
    policyGate: "https://xlayer.calldev.click/address/{{address}}",
};

export const contractABIs = {
    delegationRegistry: delegationRegistryAbi,
    policyGate: policyGateAbi,
};