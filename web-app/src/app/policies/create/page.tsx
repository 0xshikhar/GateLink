"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2, Shield, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";

export default function CreatePolicyPage() {
	const { address, isConnected } = useAccount();
	const { writeContract, isPending, data: txHash } = useWriteContract();
	const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
		hash: txHash,
	});

	const [formData, setFormData] = useState({
		agentWallet: "",
		dailySpendCap: "",
		maxAmountPerTx: "",
		validUntil: "",
		subDelegationAllowed: false,
	});

	const [tokenAllowlist, setTokenAllowlist] = useState<string[]>([""]);
	const [protocolAllowlist, setProtocolAllowlist] = useState<string[]>([""]);

	const addTokenField = () => setTokenAllowlist([...tokenAllowlist, ""]);
	const addProtocolField = () => setProtocolAllowlist([...protocolAllowlist, ""]);

	const removeTokenField = (index: number) => {
		if (tokenAllowlist.length > 1) {
			setTokenAllowlist(tokenAllowlist.filter((_, i) => i !== index));
		}
	};

	const removeProtocolField = (index: number) => {
		if (protocolAllowlist.length > 1) {
			setProtocolAllowlist(protocolAllowlist.filter((_, i) => i !== index));
		}
	};

	const updateToken = (index: number, value: string) => {
		const updated = [...tokenAllowlist];
		updated[index] = value;
		setTokenAllowlist(updated);
	};

	const updateProtocol = (index: number, value: string) => {
		const updated = [...protocolAllowlist];
		updated[index] = value;
		setProtocolAllowlist(updated);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!isConnected) return;

		try {
			// Placeholder - will wire to actual contract once deployed
			console.log("Creating policy:", {
				...formData,
				tokenAllowlist: tokenAllowlist.filter((t) => t),
				protocolAllowlist: protocolAllowlist.filter((p) => p),
			});
		} catch (error) {
			console.error("Error creating policy:", error);
		}
	};

	if (!isConnected) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
				<main className="container mx-auto px-4 py-8">
					<Card className="max-w-md mx-auto bg-slate-900 border-slate-700">
						<CardHeader>
							<CardTitle className="text-white">Connect Wallet</CardTitle>
							<CardDescription className="text-slate-400">
								Connect your wallet to create a delegation policy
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
			<main className="container mx-auto px-4 py-8 max-w-3xl">
				<Link href="/">
					<Button variant="ghost" className="mb-6 text-slate-400 hover:text-white">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Dashboard
					</Button>
				</Link>

				<Card className="bg-slate-900/90 border-slate-700">
					<CardHeader>
						<div className="flex items-center gap-3">
							<div className="p-2 rounded-lg bg-blue-500/20">
								<Shield className="h-5 w-5 text-blue-400" />
							</div>
							<div>
								<CardTitle className="text-white text-xl">Create Delegation Policy</CardTitle>
								<CardDescription className="text-slate-400">
									Define scoped permissions for your agent wallet
								</CardDescription>
							</div>
						</div>
					</CardHeader>

					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-8">
							<div className="space-y-4">
								<h3 className="text-lg font-semibold text-white flex items-center gap-2">
									<Shield className="h-5 w-5 text-purple-400" />
									Agent Wallet
								</h3>
								<div className="space-y-2">
									<Label htmlFor="agentWallet" className="text-slate-300">
										Agent Wallet Address
									</Label>
									<Input
										id="agentWallet"
										placeholder="0x..."
										value={formData.agentWallet}
										onChange={(e) => setFormData({ ...formData, agentWallet: e.target.value })}
										className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
									/>
									<p className="text-xs text-slate-500">
										The OKX Agentic Wallet address that will receive these permissions
									</p>
								</div>
							</div>

							<div className="space-y-4">
								<h3 className="text-lg font-semibold text-white flex items-center gap-2">
									<AlertTriangle className="h-5 w-5 text-yellow-400" />
									Spending Limits
								</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="space-y-2">
										<Label htmlFor="dailySpendCap" className="text-slate-300">
											Daily Spend Cap (USDC)
										</Label>
										<Input
											id="dailySpendCap"
											type="number"
											placeholder="500"
											value={formData.dailySpendCap}
											onChange={(e) => setFormData({ ...formData, dailySpendCap: e.target.value })}
											className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="maxAmountPerTx" className="text-slate-300">
											Max Per Transaction (USDC)
										</Label>
										<Input
											id="maxAmountPerTx"
											type="number"
											placeholder="200"
											value={formData.maxAmountPerTx}
											onChange={(e) => setFormData({ ...formData, maxAmountPerTx: e.target.value })}
											className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
										/>
									</div>
								</div>
							</div>

							<div className="space-y-4">
								<h3 className="text-lg font-semibold text-white">Token Allowlist</h3>
								<div className="space-y-2">
									{tokenAllowlist.map((token, index) => (
										<div key={index} className="flex gap-2">
											<Input
												placeholder="Token address (e.g., 0x...)"
												value={token}
												onChange={(e) => updateToken(index, e.target.value)}
												className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
											/>
											{tokenAllowlist.length > 1 && (
												<Button
													type="button"
													variant="ghost"
													size="icon"
													onClick={() => removeTokenField(index)}
													className="text-slate-400 hover:text-red-400"
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											)}
										</div>
									))}
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={addTokenField}
										className="border-slate-600 text-slate-300 hover:bg-slate-800"
									>
										<Plus className="mr-2 h-4 w-4" />
										Add Token
									</Button>
								</div>
							</div>

							<div className="space-y-4">
								<h3 className="text-lg font-semibold text-white">Protocol Allowlist</h3>
								<div className="space-y-2">
									{protocolAllowlist.map((protocol, index) => (
										<div key={index} className="flex gap-2">
											<Input
												placeholder="Protocol address (e.g., Uniswap Router)"
												value={protocol}
												onChange={(e) => updateProtocol(index, e.target.value)}
												className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
											/>
											{protocolAllowlist.length > 1 && (
												<Button
													type="button"
													variant="ghost"
													size="icon"
													onClick={() => removeProtocolField(index)}
													className="text-slate-400 hover:text-red-400"
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											)}
										</div>
									))}
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={addProtocolField}
										className="border-slate-600 text-slate-300 hover:bg-slate-800"
									>
										<Plus className="mr-2 h-4 w-4" />
										Add Protocol
									</Button>
								</div>
							</div>

							<div className="space-y-4">
								<h3 className="text-lg font-semibold text-white">Time & Access</h3>
								<div className="space-y-2">
									<Label htmlFor="validUntil" className="text-slate-300">
										Valid Until (Unix Timestamp)
									</Label>
									<Input
										id="validUntil"
										type="number"
										placeholder="1767225600"
										value={formData.validUntil}
										onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
										className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
									/>
								</div>
								<div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
									<div className="space-y-1">
										<Label htmlFor="subDelegation" className="text-white">
											Allow Sub-Delegation
										</Label>
										<p className="text-sm text-slate-400">
											Allow this agent to delegate a subset of permissions to another agent
										</p>
									</div>
									<Switch
										id="subDelegation"
										checked={formData.subDelegationAllowed}
										onCheckedChange={(checked) =>
											setFormData({ ...formData, subDelegationAllowed: checked })
										}
									/>
								</div>
							</div>

							{txHash && (
								<Alert className="bg-slate-800 border-slate-600">
									<AlertTitle className="text-white">
										{isConfirming ? "Confirming..." : isSuccess ? "Policy Created!" : "Transaction Sent"}
									</AlertTitle>
									<AlertDescription className="text-slate-300">
										{isConfirming && "Waiting for confirmation..."}
										{isSuccess && "Your policy has been created onchain."}
										{!isConfirming && !isSuccess && (
											<code className="text-sm">{txHash}</code>
										)}
									</AlertDescription>
								</Alert>
							)}

							<div className="flex gap-4 pt-4">
								<Link href="/" className="flex-1">
									<Button variant="outline" type="button" className="w-full border-slate-600 text-slate-300">
										Cancel
									</Button>
								</Link>
								<Button
									type="submit"
									disabled={isPending || isConfirming}
									className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
								>
									{isPending || isConfirming ? "Creating..." : "Create Policy"}
								</Button>
							</div>
						</form>
					</CardContent>
				</Card>
			</main>
		</div>
	);
}
