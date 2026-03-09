import AppPagination from "@/components/shared/AppPagination";
import OrderCard from "@/components/shared/cards/OrderCard";
import EmptyCard from "@/components/shared/EmptyCard";
import AppDialog from "@/components/dialogs/AppDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toastError } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import useCart from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { OrderStatus, type Order } from "./types";
import type { Pagination } from "@/types";

const status = [
	OrderStatus.in_progress,
	OrderStatus.delivered,
	OrderStatus.canceled,
];

type OrdersResponse = {
	orders: Order[];
};

type OrderDetailsResponse = {
	status: OrderStatus;
	notes: string | null;
	items: {
		product_id: number;
		quantity: number;
	}[];
	address: {
		id: number;
	} | null;
};

function OrderCardSkeleton() {
	return (
		<div className="border rounded-xl p-4 space-y-3">
			<div className="flex items-center gap-3">
				<Skeleton className="size-18 rounded-2xl" />
				<div className="space-y-2 w-full">
					<Skeleton className="h-4 w-44" />
					<Skeleton className="h-3 w-32" />
					<Skeleton className="h-3 w-24" />
				</div>
			</div>
			<Skeleton className="h-10 w-full rounded-full" />
		</div>
	);
}

export default function AccountOrder() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [searchParams, setSearchParams] = useSearchParams();
	const { cart } = useCart();
	const [reorderDialogOrderId, setReorderDialogOrderId] = useState<
		number | null
	>(null);

	const activeTab = useMemo<OrderStatus>(() => {
		const tabParam = searchParams.get("status");
		const isValid = Object.values(OrderStatus).includes(
			tabParam as OrderStatus,
		);
		return isValid ? (tabParam as OrderStatus) : OrderStatus.in_progress;
	}, [searchParams]);

	const page = useMemo(() => {
		const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
		return Number.isNaN(rawPage) ? 1 : Math.max(1, rawPage);
	}, [searchParams]);

	const ordersApi = useQuery({
		queryKey: ["/orders/my-orders", activeTab, page],
		queryFn: async () => {
			const params = new URLSearchParams({
				status: activeTab,
				page: String(page),
			});

			const response = await fetchHelper<OrdersResponse>({
				route: `/orders/my-orders?${params.toString()}`,
				tokenRequire: true,
			});

			return {
				orders: response.data?.orders ?? [],
				pagination: (response as { pagination?: Pagination }).pagination,
			};
		},
	});

	const orders = ordersApi.data?.orders ?? [];
	const totalPages = ordersApi.data?.pagination?.total_pages ?? 1;

	const reorderApi = useMutation({
		mutationFn: async (orderId: number) => {
			const orderRes = await fetchHelper<OrderDetailsResponse>({
				route: `/orders/${orderId}`,
				tokenRequire: true,
			});

			const order = orderRes.data;
			if (!order || order.status !== "delivered") {
				throw new Error(t("account.orders.errors.reorderInvalid"));
			}

			const currentCartItems = cart?.items ?? [];

			await Promise.all(
				currentCartItems.map((item) =>
					fetchHelper({
						route: "/cart/update",
						method: "POST",
						body: JSON.stringify({
							cart_item_id: item.id,
							quantity: 0,
							_method: "PUT",
						}),
						tokenRequire: true,
					}),
				),
			);

			for (const item of order.items) {
				await fetchHelper({
					route: "/cart/add",
					method: "POST",
					body: JSON.stringify({
						product_id: item.product_id,
						quantity: item.quantity,
					}),
					tokenRequire: true,
				});
			}

			return {
				notes: order.notes ?? "",
			};
		},
		onSuccess: async (data) => {
			await queryClient.invalidateQueries({ queryKey: ["/cart"] });
			navigate("/checkout", {
				state: {
					reorderNotes: data.notes,
				},
			});
		},
		onError: (error) => {
			const message = (error as { message?: string })?.message;
			toastError(message || t("errors.lang"));
		},
	});

	const hasCartItems = (cart?.items?.length ?? 0) > 0;

	const handleReorderClick = (orderId: number) => {
		if (!hasCartItems) {
			reorderApi.mutate(orderId);
			return;
		}

		setReorderDialogOrderId(orderId);
	};

	const handleConfirmReorder = () => {
		if (reorderDialogOrderId === null || reorderApi.isPending) return;

		reorderApi.mutate(reorderDialogOrderId, {
			onSettled: () => {
				setReorderDialogOrderId(null);
			},
		});
	};

	return (
		<div className="space-y-9">
			<h2 className="text-gray font-bold">{t("account.links.orders")}</h2>

			<div className="grid grid-cols-3 items-center gap-2.5">
				{status.map((status) => (
					<Button
						key={status}
						className={cn("rounded-full", activeTab !== status && "bg-white")}
						variant={activeTab === status ? "accent" : "ghost"}
						onClick={() => {
							setSearchParams((previous) => {
								const next = new URLSearchParams(previous);
								next.set("status", status);
								next.set("page", "1");
								return next;
							});
						}}
					>
						{t(`account.orders.tabs.${status}`)}
					</Button>
				))}
			</div>

			<div className="min-h-96 mt-6 space-y-2">
				{ordersApi.isLoading ? (
					Array.from({ length: 2 }).map((_, i) => <OrderCardSkeleton key={i} />)
				) : orders.length === 0 ? (
					<EmptyCard
						title={t("account.orders.emptyTitle")}
						description={t("account.orders.emptyDescription")}
					/>
				) : (
					orders.map((order) => (
						<OrderCard
							key={order.id}
							order={order}
							status={activeTab}
							onReorder={handleReorderClick}
							isReordering={
								reorderApi.isPending && reorderApi.variables === order.id
							}
						/>
					))
				)}
			</div>

			<AppDialog
				open={reorderDialogOrderId !== null}
				onOpenChange={(open) => {
					if (!open && !reorderApi.isPending) {
						setReorderDialogOrderId(null);
					}
				}}
				heading={t("account.orders.reorderDialog.heading")}
				className="sm:max-w-md p-6 rounded-3xl"
			>
				<div className="space-y-5">
					<p className="text-sm text-gray">
						{t("account.orders.reorderDialog.description")}
					</p>
					<div className="flex items-center justify-center gap-2">
						<Button
							variant="secondary"
							disabled={reorderApi.isPending}
							onClick={() => setReorderDialogOrderId(null)}
						>
							{t("account.orders.reorderDialog.cancel")}
						</Button>
						<Button
							onClick={handleConfirmReorder}
							disabled={reorderApi.isPending}
						>
							{reorderApi.isPending
								? t("account.orders.reorderDialog.confirmPending")
								: t("account.orders.reorderDialog.confirm")}
						</Button>
					</div>
				</div>
			</AppDialog>

			<AppPagination totalPages={totalPages} />
		</div>
	);
}
