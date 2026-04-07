import { SiteConfig } from "@/types"

import { env } from "@/env.mjs"

export const siteConfig: SiteConfig = {
  name: "Agent Delegation Registry",
  author: "X Layer Hackathon Team",
  description:
    "Onchain permission management for AI agents. Define scoped, revocable permissions for your Agentic Wallet — swap limits, protocol allowlists, and time-bounded access.",
  keywords: ["AI agents", "delegation", "X Layer", "Onchain OS", "permission management", "smart contracts"],
  url: {
    base: env.NEXT_PUBLIC_APP_URL,
    author: "https://x.com/XLayerOfficial",
  },
  links: {
    github: "https://github.com/your-repo/agent-delegation-registry",
  },
  ogImage: `${env.NEXT_PUBLIC_APP_URL}/og.jpg`,
}
