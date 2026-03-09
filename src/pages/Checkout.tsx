import AppDialog from "@/components/dialogs/AppDialog";
import ArrowIcon from "@/components/icons/ArrowIcon";
import LocationPinIcon from "@/components/icons/LocationPinIcon";
import PriceIcon from "@/components/icons/PriceIcon";
import CartCard from "@/components/shared/cards/CartCard";
import CopyrightSection from "@/components/shared/CopyrightSection";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import useCart from "@/hooks/use-cart";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router";
import Loading from "./Loading";

type AddressItem = {
	id: number;
	lat: string;
	long: string;
	location: string;
	address_label: string | null;
	address_details: string | null;
	neighbourhood: string | null;
	apartment_number: string | null;
	detailed_address: string | null;
	notes: string | null;
	is_default: number;
};

interface CheckoutResponse {
	order_id: number;
	order_total: number;
	status: string;
	delivery_status: string;
	payment_url: string | null;
}

type CheckoutLocationState = {
	reorderNotes?: string;
} | null;

const resolveAddressTitle = (address: AddressItem) =>
	address.address_label || address.detailed_address || address.location || "-";

const resolveAddressDetails = (address: AddressItem) =>
	address.address_details ||
	address.neighbourhood ||
	address.notes ||
	address.apartment_number ||
	address.location ||
	"-";

export default function Checkout() {
	const qc = useQueryClient();
	const navigate = useNavigate();
	const location = useLocation();
	const { t, i18n } = useTranslation();
	const { cart, isLoading } = useCart();
	const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
	const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
		null,
	);
	const checkoutLocationState = location.state as CheckoutLocationState;
	const [deliveryNotes, setDeliveryNotes] = useState(
		() => checkoutLocationState?.reorderNotes ?? "",
	);

	const addressesApi = useQuery({
		queryKey: ["addresses", "checkout"],
		queryFn: () =>
			fetchHelper<AddressItem[]>({
				route: "/addresses",
				tokenRequire: true,
			}),
	});

	const addresses = useMemo(
		() => addressesApi.data?.data ?? [],
		[addressesApi.data],
	);

	useEffect(() => {
		if (addresses.length === 0) {
			// eslint-disable-next-line
			setSelectedAddressId(null);
			return;
		}

		if (
			selectedAddressId &&
			addresses.some((address) => address.id === selectedAddressId)
		) {
			return;
		}

		const cartAddress =
			cart?.address_id != null
				? addresses.find((address) => address.id === cart.address_id)
				: undefined;
		const defaultAddress = addresses.find(
			(address) => Number(address.is_default) === 1,
		);

		setSelectedAddressId(
			cartAddress?.id ?? defaultAddress?.id ?? addresses[0].id,
		);
	}, [addresses, cart?.address_id, selectedAddressId]);

	const selectedAddress = useMemo(
		() =>
			selectedAddressId
				? (addresses.find((address) => address.id === selectedAddressId) ??
					null)
				: null,
		[addresses, selectedAddressId],
	);

	const checkoutApi = useMutation({
		mutationFn: async () => {
			if (!selectedAddressId) {
				throw new Error(t("checkout.errors.addressRequired"));
			}

			await fetchHelper({
				route: "/cart/set-address",
				method: "POST",
				body: JSON.stringify({ address_id: selectedAddressId }),
				tokenRequire: true,
			});

			return fetchHelper<CheckoutResponse>({
				route: "/orders/checkout",
				method: "POST",
				body: JSON.stringify({
					address_id: selectedAddressId,
					payment_method: "online",
					notes: deliveryNotes.trim() || undefined,
				}),
				tokenRequire: true,
			});
		},
		onSuccess: (res) => {
			toastSuccess(res.message);
			qc.invalidateQueries({ queryKey: ["/cart"] });

			const paymentUrl = res.data?.payment_url;
			if (paymentUrl) {
				try {
					const locale = (i18n.resolvedLanguage ?? i18n.language).startsWith(
						"ar",
					)
						? "ar"
						: "en";
					const checkoutUrl = new URL(paymentUrl);
					checkoutUrl.searchParams.set("lang", locale);
					window.location.assign(checkoutUrl.toString());
					return;
				} catch {
					toastError(t("checkout.errors.invalidPaymentUrl"));
				}
			}

			navigate("/account/orders");
		},
		onError: (error) => {
			const message = (error as { message?: string })?.message;
			toastError(message ?? t("errors.lang"));
		},
	});

	if (isLoading) return <Loading />;

	return (
		<main className="space-y-12">
			<Header>
				<Navbar />
			</Header>

			<section className="container space-y-8">
				<Button
					variant="link"
					className="text-gray cursor-pointer text-sm font-extrabold"
					onClick={() => navigate(-1)}
				>
					<ArrowIcon />
					<h1>{t("checkout.title")}</h1>
				</Button>

				<div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6 items-start">
					<div className="space-y-5">
						<section className="bg-background-cu border border-black/5 rounded-4xl p-6 space-y-4">
							<div className="flex items-center justify-between gap-3">
								<h2 className="text-lg font-bold text-primary">
									{t("checkout.sections.address.title")}
								</h2>
								<Button
									type="button"
									variant="outline"
									className="rounded-full"
									onClick={() => setIsAddressDialogOpen(true)}
								>
									{t("checkout.sections.address.change")}
								</Button>
							</div>

							{addressesApi.isLoading ? (
								<div className="border border-black/10 rounded-2xl p-4 space-y-3 bg-white">
									<Skeleton className="h-4 w-40" />
									<Skeleton className="h-3 w-60" />
								</div>
							) : selectedAddress ? (
								<div className="border border-black/10 rounded-2xl p-4 bg-white flex items-center justify-between gap-3">
									<div className="flex items-center gap-2.5 text-[#432DD7]">
										<LocationPinIcon />
										<div>
											<h3 className="text-sm font-bold text-primary">
												{resolveAddressTitle(selectedAddress)}
											</h3>
											<p className="text-gray text-xs font-light">
												{resolveAddressDetails(selectedAddress)}
											</p>
										</div>
									</div>
									<div className="size-5 shrink-0 text-white bg-accent flex items-center justify-center rounded-full">
										<CheckIcon size={14} />
									</div>
								</div>
							) : (
								<p className="text-sm text-gray">
									{t("checkout.sections.address.empty")}
								</p>
							)}
						</section>

						<section className="bg-background-cu border border-black/5 rounded-4xl p-6 space-y-4">
							<h2 className="text-lg font-bold text-primary">
								{t("checkout.sections.items.title")}
							</h2>

							{(cart?.items?.length ?? 0) > 0 ? (
								<div className="space-y-4">
									{cart?.items.map((item) => (
										<CartCard key={item.id} item={item} />
									))}
								</div>
							) : (
								<p className="text-sm text-gray">
									{t("checkout.sections.items.empty")}
								</p>
							)}
						</section>

						<section className="bg-background-cu border border-black/5 rounded-4xl p-6 space-y-4">
							<h2 className="text-lg font-bold text-primary">
								{t("checkout.sections.payment.title")}
							</h2>

							<div className="border border-black/10 rounded-xl p-3 bg-white">
								<div className="flex items-center justify-between gap-2">
									<div>
										<h3 className="text-sm font-bold text-primary">
											{t("checkout.sections.payment.methods.online.title")}
										</h3>
										<p className="text-gray text-xs font-light">
											{t(
												"checkout.sections.payment.methods.online.description",
											)}
										</p>
									</div>
									<div className="size-5 shrink-0 text-white bg-accent flex items-center justify-center rounded-full">
										<CheckIcon size={14} />
									</div>
								</div>
							</div>
						</section>

						<section className="bg-background-cu border border-black/5 rounded-4xl p-6 space-y-4">
							<h2 className="text-lg font-bold text-primary">
								{t("checkout.sections.notes.title")}
							</h2>
							<textarea
								value={deliveryNotes}
								onChange={(event) => setDeliveryNotes(event.target.value)}
								placeholder={t("checkout.sections.notes.placeholder")}
								className="w-full min-h-28 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-primary outline-none focus-visible:ring-2 focus-visible:ring-secondary"
							/>
							<p className="text-xs text-gray">
								{t("checkout.sections.notes.hint")}
							</p>
						</section>
					</div>

					<aside className="bg-background-cu border border-black/5 rounded-4xl p-6 space-y-6">
						<div className="space-y-2">
							<h2 className="text-lg font-bold text-primary">
								{t("cart.summary.title")}
							</h2>
							<p className="text-gray text-sm">{t("cart.summary.subtitle")}</p>
						</div>

						<div className="space-y-3 text-xs font-semibold text-gray">
							<div className="flex items-center justify-between">
								<span>{t("cart.summary.itemsTotal")}</span>
								<span className="text-accent flex items-center gap-2">
									{cart?.subtotal?.toFixed(2)}
									<PriceIcon />
								</span>
							</div>
							<div className="flex items-center justify-between">
								<span>{t("cart.summary.shipping")}</span>
								<span className="text-accent flex items-center gap-2">
									{cart?.delivery_price?.toFixed(2)}
									<PriceIcon />
								</span>
							</div>
						</div>

						<div className="border-t pt-4 flex items-center justify-between text-sm font-extrabold text-secondary">
							<span>{t("cart.summary.total")}</span>
							<span className="text-accent flex items-center gap-2">
								{cart?.total?.toFixed(2)}
								<PriceIcon />
							</span>
						</div>

						<Button
							variant="secondary"
							className="w-full rounded-full"
							disabled={!selectedAddressId || checkoutApi.isPending}
							onClick={() => checkoutApi.mutate()}
						>
							{checkoutApi.isPending
								? t("checkout.placeOrderPending")
								: t("checkout.placeOrder")}
							<ArrowIcon className="rtl:-rotate-180" />
						</Button>

						{!selectedAddressId ? (
							<p className="text-xs text-gray">
								{t("checkout.placeOrderHint")}
							</p>
						) : null}
					</aside>
				</div>
			</section>

			<AppDialog
				open={isAddressDialogOpen}
				onOpenChange={setIsAddressDialogOpen}
				heading={t("checkout.addressDialog.title")}
				className="sm:max-w-xl"
			>
				<div className="space-y-3">
					{addressesApi.isLoading ? (
						Array.from({ length: 3 }).map((_, idx) => (
							<div
								key={idx}
								className="border border-black/10 rounded-xl p-3 bg-white space-y-2"
							>
								<Skeleton className="h-4 w-36" />
								<Skeleton className="h-3 w-52" />
							</div>
						))
					) : addresses.length > 0 ? (
						addresses.map((address) => {
							const isSelected = selectedAddressId === address.id;
							return (
								<button
									key={address.id}
									type="button"
									onClick={() => {
										setSelectedAddressId(address.id);
										setIsAddressDialogOpen(false);
									}}
									className="w-full text-start border border-black/10 rounded-xl p-3 bg-white hover:bg-background-cu/80"
								>
									<div className="flex items-center justify-between gap-2">
										<div>
											<h3 className="text-sm font-bold text-primary">
												{resolveAddressTitle(address)}
											</h3>
											<p className="text-gray text-xs font-light">
												{resolveAddressDetails(address)}
											</p>
										</div>
										{isSelected ? (
											<div className="size-5 shrink-0 text-white bg-accent flex items-center justify-center rounded-full">
												<CheckIcon size={14} />
											</div>
										) : null}
									</div>
								</button>
							);
						})
					) : (
						<p className="text-sm text-gray">
							{t("checkout.addressDialog.empty")}
						</p>
					)}

					<Button asChild className="w-full rounded-full mt-3">
						<Link to="/account/addresses/new">
							{t("checkout.addressDialog.addNew")}
						</Link>
					</Button>
				</div>
			</AppDialog>

			<CopyrightSection />
		</main>
	);
}
