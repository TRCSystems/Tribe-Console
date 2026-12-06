/**
 * Original Author: Marcellas
 * src/routes/sections/dashboard/frontend.tsx - Frontend Dashboard Routes Configuration
 */
import type { RouteObject } from "react-router";
import { Navigate } from "react-router";
import { Component } from "./utils";

/**
 * Original Author: Marcellas
 * Get frontend dashboard routes
 */
export function getFrontendDashboardRoutes(): RouteObject[] {
	const frontendDashboardRoutes: RouteObject[] = [
		{ path: "welcome", element: Component("/pages/welcome") },
		//	{ path: "workbench", element: Component("/pages/dashboard/workbench") },
		//	{ path: "analysis", element: Component("/pages/dashboard/analysis") },
		{
			path: "pos",
			children: [{ index: true, element: Component("/pages/inventory/pos") }],
		},
		{ path: "order-payment", element: Component("/pages/inventory/order-payment") },
		{ path: "orders", element: Component("/pages/orders") },
		{ path: "sokoreply", element: Component("/pages/sokoreply") },
		{
			path: "crm",
			children: [
				{ index: true, element: Component("/pages/crm/dashboard") },
				{ path: "shops", element: Component("/pages/crm/shops") },
				{ path: "shops/:shopId", element: Component("/pages/crm/shop") },
				{ path: "reps", element: Component("/pages/crm/reps") },
			],
		},

		{
			path: "management",
			children: [
				{ index: true, element: <Navigate to="user" replace /> },
				/*	{
					path: "user",
					children: [
						{ index: true, element: <Navigate to="profile" replace /> },
						{ path: "profile", element: Component("/pages/management/user/profile") },
						{ path: "account", element: Component("/pages/management/user/account") },
					],
				}, */
				/*	{
					path: "campaign",
					children: [
						{ index: true, element: <Navigate to="list" replace /> },
						{ path: "list", element: Component("/pages/management/campaign/list") },
						{ path: "create", element: Component("/pages/management/campaign/create") },
						{ path: "edit/:id", element: Component("/pages/management/campaign/edit") },
						{ path: "templates", element: Component("/pages/management/campaign/templates") },
					],
				},*/
				{
					path: "merchant",
					children: [
						{ index: true, element: <Navigate to="list" replace /> },
						{ path: "list", element: Component("/pages/management/merchant/list") },
						{ path: "create", element: Component("/pages/management/merchant/create") },
						{ path: "edit/:id", element: Component("/pages/management/merchant/edit") },
					],
				},
				/*	{
					path: "system-users",
					children: [
						{ index: true, element: <Navigate to="list" replace /> },
						{ path: "list", element: Component("/pages/management/system-users/list") },
						{ path: "create", element: Component("/pages/management/system-users/create") },
					],
				},*/
			],
		},

		{
			path: "inventory",
			children: [
				{ index: true, element: <Navigate to="stock" replace /> },
				{ path: "stock", element: Component("/pages/inventory/stock") },
				{ path: "stock-count", element: Component("/pages/inventory/stock-count") },
				{ path: "prices", element: Component("/pages/inventory/prices") },
				{ path: "rollback", element: Component("/pages/inventory/rollback") },
				{ path: "expenses", element: Component("/pages/inventory/expenses") },
				{ path: "import", element: Component("/pages/inventory/import") },
				{ path: "close-day", element: Component("/pages/inventory/close-day") },
			],
		},
		{
			path: "analytics",
			children: [
				{ index: true, element: <Navigate to="daily-sales" replace /> },
				{ path: "daily-sales", element: Component("/pages/analytics/daily-sales") },
				{ path: "weekly", element: Component("/pages/analytics/weekly") },
				{ path: "sold-items", element: Component("/pages/analytics/sold-items") },
				{ path: "reconciliation", element: Component("/pages/analytics/reconciliation") },
				{ path: "stock-discrepancies", element: Component("/pages/analytics/stock-discrepancies") },
				{ path: "stock-levels", element: Component("/pages/analytics/stock-levels") },
				{ path: "stock-audit", element: Component("/pages/analytics/stock-audit") },
			],
		},
		//	{ path: "marketing", element: Component("/pages/marketing/social/index") },
		{ path: "finance", element: Component("/pages/finance/overview/index") },
		{ path: "features", element: Component("/pages/features/index") },
	];
	return frontendDashboardRoutes;
}
