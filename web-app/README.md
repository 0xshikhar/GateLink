# GateLink Web App

Frontend for the X Layer hackathon project.

## Stack

- Next.js 14 App Router
- RainbowKit
- Wagmi
- viem
- Tailwind CSS
- shadcn/ui primitives

## What this app does

- Connects a wallet on X Layer
- Reads delegation policy state from the deployed contracts
- Shows policy status, audit activity, and create/update policy flows
- Focused entirely on delegation policies and policy gating

## Policy Write Behavior

- The create page checks the selected agent wallet against the registry before sending a transaction.
- The registry is keyed by `agentWallet`, but ownership comes from the connected wallet. An existing policy for the same agent wallet can belong to a different owner.
- If the loaded policy belongs to the connected wallet, the form uses `updatePolicy`. If it belongs to another wallet, the form shows a conflict state instead of pretending it is yours.
- Policy reads start from the registry deployment block instead of block zero so the page does not crawl the entire chain.

## Development

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```
```
