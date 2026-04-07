"use client";

import { useAccount } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Shield, Plus, Wallet, Clock, DollarSign, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function PoliciesPage() {
	const { address, isConnected } = useAccount();

	const mockPolicies = [
		{
			agentWallet: "0x742d35Cc6634C0532925a3b844Bc9e7595f2b123",
			protocols: ["Uniswap V3", "Curve"],
			tokens: ["USDC", "ETH", "OKB"],
			dailyCap: 500,
			maxPerTx: 200,
			validUntil: 1767225600,
			active: true,
		},
	];

	if (!isConnected) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
				<main className="container mx-auto px-4 py-8">
					<Card className="max-w-md mx-auto bg-slate-900 border-slate-700">
						<CardHeader>
							<CardTitle className="text-white">Connect Wallet</CardTitle>
							<CardDescription className="text-slate-400">
								Connect your wallet to view your delegation policies
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Link href="/">
								<Button className="w-full">
									<Shield className="mr-2 h-4 w-4" />
									Go to Home
								</Button>
							</Link>
						</CardContent>
					</Card>
				</main>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
			<main className="container mx-auto px-4 py-8">
				<Link href="/">
					<Button variant="ghost" className="mb-6 text-slate-400 hover:text-white">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Button>
				</Link>

				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-3xl font-bold text-white">My Policies</h1>
						<p className="text-slate-400 mt-1">Manage your delegation permissions</p>
					</div>
					<Link href="/policies/create">
						<Button className="bg-gradient-to-r from-blue-600 to-purple-600">
							<Plus className="mr-2 h-4 w-4" />
							Create Policy
						</Button>
					</Link>
				</div>

				{mockPolicies.length === 0 ? (
					<Card className="bg-slate-900/50 border-slate-700">
						<CardContent className="py-12 text-center">
							<Shield className="h-12 w-12 mx-auto mb-4 text-slate-600" />
							<h3 className="text-lg font-semibold text-white mb-2">No Policies Yet</h3>
							<p className="text-slate-400 mb-4">
								Create your first delegation policy to give your agent scoped permissions.
							</p>
							<Link href="/policies/create">
								<Button>
									<Plus className="mr-2 h-4 w-4" />
									Create Your First Policy
								</Button>
							</Link>
						</CardContent>
					</Card>
				) : (
					<div className="grid gap-4">
						{mockPolicies.map((policy, index) => (
							<Card key={index} className="bg-slate-900/70 border-slate-700">
								<CardHeader className="pb-4">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-3">
											<div className="p-2 rounded-lg bg-blue-500/20">
												<Wallet className="h-5 w-5 text-blue-400" />
											</div>
											<div>
												<CardTitle className="text-white text-lg">
													Agent: {policy.agentWallet.slice(0, 6)}...{policy.agentWallet.slice(-4)}
												</CardTitle>
												<CardDescription className="text-slate-400">
													Created{" "}
													{new Date(policy.validUntil * 1000).toLocaleDateString()}
												</CardDescription>
											</div>
										</div>
										<Badge className={policy.active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
											{policy.active ? "Active" : "Revoked"}
										</Badge>
									</div>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
										<div className="flex items-center gap-2">
											<DollarSign className="h-4 w-4 text-green-400" />
											<div>
												<p className="text-xs text-slate-500">Daily Cap</p>
												<p className="text-white font-medium">{policy.dailyCap} USDC</p>
											</div>
										</div>
										<div className="flex items-center gap-2">
											<AlertTriangle className="h-4 w-4 text-yellow-400" />
											<div>
												<p className="text-xs text-slate-500">Max/Tx</p>
												<p className="text-white font-medium">{policy.maxPerTx} USDC</p>
											</div>
										</div>
										<div className="flex items-center gap-2">
											<Clock className="h-4 w-4 text-purple-400" />
											<div>
												<p className="text-xs text-slate-500">Expires</p>
												<p className="text-white font-medium">
													{new Date(policy.validUntil * 1000).toLocaleDateString()}
												</p>
											</div>
										</div>
									</div>

									<div className="space-y-2">
										<div>
											<p className="text-xs text-slate-500 mb-1">Protocols</p>
											<div className="flex flex-wrap gap-2">
												{policy.protocols.map((p) => (
													<Badge key={p} variant="outline" className="border-slate-600 text-slate-300">
														{p}
													</Badge>
												))}
											</div>
										</div>
										<div>
											<p className="text-xs text-slate-500 mb-1">Tokens</p>
											<div className="flex flex-wrap gap-2">
												{policy.tokens.map((t) => (
													<Badge key={t} variant="outline" className="border-slate-600 text-slate-300">
														{t}
													</Badge>
												))}
											</div>
										</div>
									</div>

									<div className="flex gap-2 mt-4 pt-4 border-t border-slate-700">
										<Button variant="outline" size="sm" className="border-slate-600 text-slate-300">
											Edit
										</Button>
										<Button variant="outline" size="sm" className="border-slate-600 text-slate-300 hover:text-red-400">
											Revoke
										</Button>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</main>
		</div>
	);
}
