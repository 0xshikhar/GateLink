import { Command, Moon, SunMedium, Wallet, Shield, History, DollarSign } from "lucide-react"

export type IconKeys = keyof typeof icons

type IconsType = {
  [key in IconKeys]: React.ElementType
}

const icons = {
  logo: Command,
  sun: SunMedium,
  moon: Moon,
  uniswap: DollarSign,
  token: DollarSign,
  wallet: Wallet,
  shield: Shield,
  history: History,
}

export const Icons: IconsType = icons
