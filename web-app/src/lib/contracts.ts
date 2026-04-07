import { nftABI } from "../../contract/abi/nftABI";
import { tokenMintABI } from "../../contract/abi/tokenMintABI";
import { delegationRegistryABI, policyGateABI } from "../../contract/abi/delegation";

// X Layer Mainnet addresses (update after deployment)
export const contractAddresses = {
    nft: "0x73E2dCc244FA575C143F886b9804321b4C0061b4",
    tokenMint: "0x3BfaD8D88E5F8f86b9cA1A0A29bcb4f083D1E60A",
    // Delegation Registry contracts - TODO: update after deployment
    delegationRegistry: "0x0000000000000000000000000000000000000001",
    policyGate: "0x0000000000000000000000000000000000000002",
};

// X Layer chain ID
export const xLayerChainId = {
    mainnet: 196,
    testnet: 195,
};

// block explorer - blockscout
export const blockExplorer = {
    nft: "https://eth-sepolia.blockscout.com/address/0x73E2dCc244FA575C143F886b9804321b4C0061b4?tab=contract",
    tokenMint: "https://eth-sepolia.blockscout.com/address/0x3BfaD8D88E5F8f86b9cA1A0A29bcb4f083D1E60A?tab=contract",
    // X Layer explorer
    delegationRegistry: "https://xlayer.calldev.click/address/{{address}}",
    policyGate: "https://xlayer.calldev.click/address/{{address}}",
};


export const contractABIs = {
    nft: nftABI,
    tokenMint: tokenMintABI,
    delegationRegistry: delegationRegistryABI,
    policyGate: policyGateABI,
};
