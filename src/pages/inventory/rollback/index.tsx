// src/pages/inventory/rollback/index.tsx - Reverse a completed retail sale or B2B order fulfillment (owner only)
import { useMutation } from "@tanstack/react-query";
import { message } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import salesRollbackService, { type RollbackResult } from "@/api/services/salesRollbackService";
import { Icon } from "@/components/icon";
import { OwnerUnlock } from "@/components/stock/owner-unlock";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Textarea } from "@/ui/textarea";
import { useOwnerUnlock } from "@/utils/stock-visibility";

const kes = (v: number) => `KShs ${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export default function RollbackPage() {
	const navigate = useNavigate();
	const { unlocked, markUnlocked, relock } = useOwnerUnlock();

	const [reference, setReference] = useState("");
	const [reason, setReason] = useState("");
	const [confirmText, setConfirmText] = useState("");
	const [confirming, setConfirming] = useState(false);
	const [results, setResults] = useState<RollbackResult[]>([]);

	const rollback = useMutation({
		mutationFn: () => salesRollbackService.rollback(reference, reason),
		onSuccess: (result) => {
			message.success(`Reversed ${result.type.toLowerCase()} ${result.reference}`);
			setResults((prev) => [result, ...prev]);
			setReference("");
			setReason("");
			setConfirmText("");
			setConfirming(false);
		},
		onError: (err: Error) => {
			message.error(err.message);
			setConfirming(false);
			setConfirmText("");
		},
	});

	if (!unlocked) {
		return (
			<div className="p-4 md:p-8">
				<OwnerUnlock
					what="Reversals"
					reason="Reversing a sale hard-deletes the transaction and cash record and restores stock. Only the owner can open this."
					onUnlocked={markUnlocked}
					onCancel={() => navigate("/inventory/stock")}
					cancelLabel="Back to Stock"
				/>
			</div>
		);
	}

	const trimmedRef = reference.trim();
	const canSubmit = trimmedRef.length > 0 && !rollback.isPending;

	return (
		<div className="space-y-6 pb-12">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight text-foreground">Reversals</h1>
					<p className="text-sm text-muted-foreground">
						Undo a completed retail sale or B2B order fulfillment by its reference. Stock is put back, and the
						transaction and cash record are permanently deleted. This cannot be undone.
					</p>
				</div>
				<Button
					variant="outline"
					size="sm"
					onClick={() => {
						relock();
						navigate("/inventory/stock");
					}}
				>
					<Icon icon="lucide:lock" className="mr-2 h-4 w-4" />
					Lock
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Reverse a sale</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<label htmlFor="rollback-reference" className="text-sm font-medium">
							Transaction ref or transfer code
						</label>
						<Input
							id="rollback-reference"
							placeholder="e.g. ST-202612-2F41E890 or a retail transaction ref"
							value={reference}
							onChange={(e) => setReference(e.target.value)}
							className="max-w-md font-mono"
						/>
					</div>
					<div className="space-y-1.5">
						<label htmlFor="rollback-reason" className="text-sm font-medium">
							Reason (recorded in the audit trail)
						</label>
						<Textarea
							id="rollback-reason"
							placeholder="Why is this being reversed?"
							value={reason}
							onChange={(e) => setReason(e.target.value)}
							className="max-w-md"
							rows={2}
						/>
					</div>
					<div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
						This hard-deletes the sale/fulfillment and its cash record and restores stock. It cannot be undone from
						here. Any M-Pesa payment already received is not reversed automatically — handle that separately.
					</div>
					<Button variant="destructive" disabled={!canSubmit} onClick={() => setConfirming(true)}>
						Reverse this sale
					</Button>
				</CardContent>
			</Card>

			{results.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="text-base">Reversed this session</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						{results.map((r, i) => (
							<div key={`${r.reference}-${i}`} className="space-y-2">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div>
										<span className="font-mono font-medium">{r.reference}</span>
										<span className="ml-2 text-xs text-muted-foreground">
											{r.type}
											{r.orderCode ? ` · order ${r.orderCode}` : ""}
										</span>
									</div>
									<div className="text-sm">
										{r.lineItemsReversed} item{r.lineItemsReversed === 1 ? "" : "s"} · {kes(r.totalValueReversed)}{" "}
										reversed
									</div>
								</div>
								{r.warnings.length > 0 && (
									<div className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
										{r.warnings.map((w) => (
											<div key={w}>{w}</div>
										))}
									</div>
								)}
								<div className="overflow-x-auto">
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Item</TableHead>
												<TableHead className="text-right">Restored</TableHead>
												<TableHead className="text-right">Stock before</TableHead>
												<TableHead className="text-right">Stock after</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{r.stockRestored.map((s) => (
												<TableRow key={`${s.merchantId}-${s.itemCode}`}>
													<TableCell className="font-mono text-xs">{s.itemCode}</TableCell>
													<TableCell className="text-right tabular-nums">+{s.quantityRestored}</TableCell>
													<TableCell className="text-right tabular-nums">{s.availableStockBefore}</TableCell>
													<TableCell className="text-right tabular-nums">{s.availableStockAfter}</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			)}

			<Dialog
				open={confirming}
				onOpenChange={(o) => !o && !rollback.isPending && (setConfirming(false), setConfirmText(""))}
			>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Confirm reversal</DialogTitle>
						<DialogDescription>
							This permanently deletes the sale/fulfillment <span className="font-mono">{trimmedRef}</span> and its cash
							record, and restores stock. Type the reference below to confirm.
						</DialogDescription>
					</DialogHeader>
					<Input
						autoFocus
						value={confirmText}
						onChange={(e) => setConfirmText(e.target.value)}
						placeholder={trimmedRef}
						className="font-mono"
					/>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => (setConfirming(false), setConfirmText(""))}
							disabled={rollback.isPending}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							disabled={confirmText.trim() !== trimmedRef || rollback.isPending}
							onClick={() => rollback.mutate()}
						>
							{rollback.isPending ? "Reversing…" : "Reverse permanently"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
