// src/api/services/salesRollbackService.ts - Reverse a completed retail sale or B2B order fulfillment (owner only)
import { loyaltyApiClient } from "@/api/apiClient";

export interface StockRestored {
	merchantId: string;
	itemCode: string;
	quantityRestored: number;
	availableStockBefore: number;
	availableStockAfter: number;
}

export interface RollbackResult {
	reference: string;
	type: string;
	orderCode: string | null;
	lineItemsReversed: number;
	totalValueReversed: number;
	stockRestored: StockRestored[];
	warnings: string[];
}

interface Envelope<T> {
	status: string;
	message?: string;
	data: T;
}

const unwrap = <T>(res: unknown): T => {
	const body = res as Envelope<T>;
	if (!body || body.status === "FAILURE" || body.status === "ERROR")
		throw new Error(body?.message || "Something went wrong");
	return body.data;
};

const salesRollbackService = {
	/** Hard-reverses a retail sale (transactionRef) or B2B order fulfillment (transferCode). Irreversible. */
	async rollback(reference: string, reason: string): Promise<RollbackResult> {
		return unwrap(
			await loyaltyApiClient.post({
				url: "/sales/rollback",
				data: { reference: reference.trim(), reason: reason.trim() },
			}),
		);
	},
};

export default salesRollbackService;
