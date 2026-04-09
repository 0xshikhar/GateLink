import { SiteConfig } from "@/types"

import { env } from "@/env.mjs"

export const siteConfig: SiteConfig = {
  name: "Policy Gate",
  author: "X Layer Hackathon Team",
  description:
    "A polished control surface for autonomous wallets. Define scoped, revocable permissions for AI agents on X Layer with a sharp, hackathon-ready interface.",
  keywords: ["AI agents", "delegation", "X Layer", "Onchain OS", "permission management", "smart contracts", "RainbowKit", "Wagmi", "viem"],
  url: {
    base: env.NEXT_PUBLIC_APP_URL,
    author: "https://x.com/XLayerOfficial",
  },
  links: {
    github: "https://github.com/your-repo/agent-delegation-registry",
  },
  ogImage: `${env.NEXT_PUBLIC_APP_URL}/og.svg`,
}
