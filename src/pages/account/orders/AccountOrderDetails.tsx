import AppDialog from "@/components/dialogs/AppDialog";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { buildGoogleMapEmbedUrl, toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2Icon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import styles from "./order.module.css";

type OrderDetailsItem = {
	product_id: number;
	product_name: string;
	product_category: string | null;
	product_image: string;
	quantity: number;
	price: string;
	offer_price: string | null;
	discount_percentage: number | null;
	total: string;
};

type OrderDetailsResponse = {
	id: number;
	user_id: number;
	status: string;
	status_label: string;
	delivery_status: string;
	delivery_status_value: string;
	subtotal: string;
	tax: string;
	coupon_discount: string;
	delivery_price: string;
	total: string;
	notes: string | null;
	created_at: string;
	delivered_at: string | null;
	cancelled_at: string | null;
	cancel_reason: string | null;
	items: OrderDetailsItem[];
	address_label: string;
	address_details: string;
	address: {
		id: number;
		city: string | null;
		details: string | null;
	};
};

export default function AccountOrderDetails() {
	const { i18n, t } = useTranslation();
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const { id } = useParams();

	const orderApi = useQuery({
		queryKey: ["/orders", id],
		enabled: Boolean(id),
		queryFn: () =>
			fetchHelper<OrderDetailsResponse>({
				route: `/orders/${id}`,
				tokenRequire: true,
			}),
	});

	const order = orderApi.data?.data;
	const productsNames =
		order?.items?.map((item) => item.product_name).join(", ");
	const canCancel = Boolean(order) && !order?.cancelled_at;
	const orderMapQuery = [
		order?.address_label,
		order?.address_details,
		order?.address?.city,
	]
		.filter(Boolean)
		.join(", ");
	const mapSrc = buildGoogleMapEmbedUrl({
		query: orderMapQuery,
		language: i18n.language,
		zoom: 11,
	});

	const cancelOrderApi = useMutation({
		mutationFn: async () => {
			if (!id) {
				throw new Error(t("account.orders.details.errors.orderNotFound"));
			}

			return fetchHelper({
				route: `/orders/${id}/cancel`,
				method: "POST",
				tokenRequire: true,
			});
		},
		onSuccess: async (res) => {
			toastSuccess(
				res.message || t("account.orders.details.messages.cancelSuccess"),
			);
			await queryClient.invalidateQueries({ queryKey: ["/orders/my-orders"] });
			await queryClient.invalidateQueries({ queryKey: ["/orders", id] });
			navigate("/account/orders?tab=cancelled&page=1");
		},
		onError: (error) => {
			const message = (error as { message?: string })?.message;
			toastError(message || t("account.orders.details.messages.cancelFailed"));
		},
	});

	if (orderApi.isLoading) {
		return (
			<div className="min-h-40 flex items-center justify-center">
				<Loader2Icon className="size-5 animate-spin text-primary" />
			</div>
		);
	}

	if (orderApi.isError || !order) {
		return (
			<div className="min-h-40 flex items-center justify-center text-sm text-gray">
				{t("account.orders.details.errors.orderNotFound")}
			</div>
		);
	}

	return (
		<div className="space-y-9">
			<h2 className="text-gray font-bold">
				{t("account.orders.details.title")}
			</h2>

			<div className="relative space-y-10">
				<iframe
					src={mapSrc}
					width="100%"
					height="610"
					style={{ border: 0 }}
					allowFullScreen
					loading="lazy"
					referrerPolicy="no-referrer-when-downgrade"
					className="rounded-[40px] w-full h-152.5"
					title={t("account.orders.details.mapTitle")}
				/>
				<div className="absolute max-[400px]:static min-w-3xs sm:min-w-sm bottom-4 sm:bottom-9 end-4 sm:end-9 bg-white rounded-[40px] p-6">
					<div className="flex items-center justify-between gap-3 text-gray mb-7.5">
						<h2 className="font-bold text-sm">#{order.id}</h2>
						<span className="text-xs">{order.created_at}</span>
					</div>
					<div className="flex gap-3">
						<div className="flex flex-col items-center gap-3 mt-2">
							<div className="size-2 rounded-full bg-background-cu" />
							<div className="flex flex-col gap-1">
								{Array.from({ length: 8 }).map((_, i) => (
									<div
										className="size-0.75 rounded-full"
										key={i}
										style={{
											animation: `${styles["order-dot-shift"]} 0.8s linear infinite`,
											animationDelay: `${i * 0.15}s`,
										}}
									/>
								))}
							</div>
							<div className="size-2 rounded-full bg-accent" />
						</div>
						<div className="flex flex-col justify-between gap-3">
							<div className="text-gray">
								<span className="font-light text-xs">
									{t("account.orders.details.inProgress")}
								</span>
								<p className="font-bold text-xs text-secondary">
									{order.delivery_status}
								</p>
							</div>
							{/* <div className="space-y-1 text-gray">
								<span className="font-light text-xs">
									{t("account.orders.details.orderStatus")}
								</span>
								<p className="font-bold text-xs">{order.status_label}</p>
							</div> */}

							<div className="space-y-1 text-gray">
								<span className="font-light text-xs">
									{t("account.orders.details.products")}
								</span>
								<p className="font-bold text-xs line-clamp-2">{productsNames}</p>
							</div>
						</div>
					</div>

					{canCancel ? (
						<AppDialog
							className="sm:max-w-sm"
							trigger={
								<Button
									variant={"destructive"}
									className="w-full mt-7.5 rounded-full bg-destructive/15 text-destructive hover:bg-destructive/10 cursor-pointer text-xs font-medium"
								>
									{t("account.orders.details.cancel.button")}
									<AlertCircle className="size-5" />
								</Button>
							}
							heading={t("account.orders.details.cancel.dialog.heading")}
							Icon={<AlertCircle className="size-16 text-destructive" />}
							title={
								<>
									{t("account.orders.details.cancel.dialog.titlePrefix")}{" "}
									<span className="text-destructive">
										{t("account.orders.details.cancel.dialog.titleHighlight")}
									</span>{" "}
									{t("account.orders.details.cancel.dialog.titleSuffix")}
								</>
							}
							description={t(
								"account.orders.details.cancel.dialog.description",
							)}
							actions={
								<>
									<Button
										variant={"destructive"}
										className="w-full rounded-full cursor-pointer text-xs font-medium mb-2"
										disabled={cancelOrderApi.isPending}
										onClick={() => cancelOrderApi.mutate()}
									>
										{cancelOrderApi.isPending
											? t("account.orders.details.cancel.dialog.confirmPending")
											: t("account.orders.details.cancel.dialog.confirm")}
									</Button>

									<DialogClose asChild>
										<Button
											variant={"ghost"}
											className="w-full rounded-full text-gray cursor-pointer text-xs font-medium bg-background-cu"
										>
											{t("account.orders.details.cancel.dialog.close")}
										</Button>
									</DialogClose>
								</>
							}
						/>
					) : null}
				</div>
			</div>
		</div>
	);
}
