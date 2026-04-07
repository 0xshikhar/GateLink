"use client";

import { useAccount, useDisconnect } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Icons } from "@/components/icons";
import Link from "next/link";
import { ArrowRight, Shield, Wallet, History, Plus, Settings } from "lucide-react";

export default function Home() {
	const { address, isConnected } = useAccount();
	const { disconnect } = useDisconnect();

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
			<main className="container mx-auto px-4 py-8">
				<div className="flex flex-col items-center justify-center mb-12">
					<Card className="w-full max-w-3xl bg-gradient-to-br from-slate-900/90 to-slate-800/90 border-slate-700/50 backdrop-blur">
						<CardHeader className="text-center space-y-4">
							<div className="flex justify-center mb-4">
								<div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
									<Shield className="h-12 w-12 text-blue-400" />
								</div>
							</div>
							<CardTitle className="text-4xl font-bold">
								Agent{" "}
								<span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
									Delegation Registry
								</span>
							</CardTitle>
							<CardDescription className="text-lg text-slate-300 max-w-xl mx-auto">
								Define scoped, revocable permissions for your Agentic Wallet. Set swap limits, protocol
								allowlists, and time-bounded access — all stored onchain on X Layer.
							</CardDescription>
						</CardHeader>

						<CardContent className="space-y-6">
							{!isConnected ? (
								<div className="text-center space-y-4">
									<p className="text-slate-400">Connect your wallet to manage delegation policies</p>
									<Link href="/policies">
										<Button
											size="lg"
											className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
										>
											<Wallet className="mr-2 h-4 w-4" />
											Connect Wallet
											<ArrowRight className="ml-2 h-4 w-4" />
										</Button>
									</Link>
								</div>
							) : (
								<div className="space-y-4">
									<Alert className="bg-slate-800/50 border-slate-600">
										<Shield className="h-4 w-4" />
										<AlertTitle>Wallet Connected</AlertTitle>
										<AlertDescription className="text-slate-300">
											Connected:{" "}
											<code className="bg-slate-700 px-2 py-0.5 rounded text-sm">
												{address?.slice(0, 6)}...{address?.slice(-4)}
											</code>
										</AlertDescription>
									</Alert>

									<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
										<Link href="/policies/create">
											<Card className="h-full bg-slate-800/30 border-slate-700 hover:border-blue-500/50 transition-colors cursor-pointer">
												<CardContent className="pt-6 text-center">
													<Plus className="h-8 w-8 mx-auto mb-2 text-blue-400" />
													<h3 className="font-semibold text-white">Create Policy</h3>
													<p className="text-sm text-slate-400 mt-1">Set up new delegation rules</p>
												</CardContent>
											</Card>
										</Link>

										<Link href="/policies">
											<Card className="h-full bg-slate-800/30 border-slate-700 hover:border-purple-500/50 transition-colors cursor-pointer">
												<CardContent className="pt-6 text-center">
													<Shield className="h-8 w-8 mx-auto mb-2 text-purple-400" />
													<h3 className="font-semibold text-white">My Policies</h3>
													<p className="text-sm text-slate-400 mt-1">View active delegations</p>
												</CardContent>
											</Card>
										</Link>

										<Link href="/audit">
											<Card className="h-full bg-slate-800/30 border-slate-700 hover:border-cyan-500/50 transition-colors cursor-pointer">
												<CardContent className="pt-6 text-center">
													<History className="h-8 w-8 mx-auto mb-2 text-cyan-400" />
													<h3 className="font-semibold text-white">Audit Log</h3>
													<p className="text-sm text-slate-400 mt-1">Transaction history</p>
												</CardContent>
											</Card>
										</Link>
									</div>

									<div className="flex justify-center pt-4">
										<Button variant="outline" onClick={() => disconnect()}>
											Disconnect
										</Button>
									</div>
								</div>
							)}
						</CardContent>
					</Card>

					<div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
						<Card className="bg-slate-900/50 border-slate-700">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-white">
									<Icons.uniswap className="h-5 w-5 text-pink-400" />
									Protocol Allowlists
								</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-slate-400 text-sm">
									Restrict your agent to specific DeFi protocols. Only Uniswap, only Aave, or your custom
									set — the agent cannot interact with anything else.
								</p>
							</CardContent>
						</Card>

						<Card className="bg-slate-900/50 border-slate-700">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-white">
									<Icons.token className="h-5 w-5 text-green-400" />
									Spend Limits
								</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-slate-400 text-sm">
									Set daily caps and per-transaction limits. Your agent can trade freely within bounds —
									everything else gets blocked automatically.
								</p>
							</CardContent>
						</Card>
					</div>
				</div>
			</main>
		</div>
	);
}
