import ArrowIcon from "@/components/icons/ArrowIcon";
import DiscountIcon from "@/components/icons/DiscountIcon";
import ShippingIcon from "@/components/icons/ShippingIcon";
import PriceIcon from "@/components/icons/PriceIcon";
import AppDialog from "@/components/dialogs/AppDialog";
import AppInput from "@/components/forms/AppInput";
import CartCard from "@/components/shared/cards/CartCard";
import CopyrightSection from "@/components/shared/CopyrightSection";
import EmptyCard from "@/components/shared/EmptyCard";
import Header from "@/components/shared/Header";
import { Button } from "@/components/ui/button";
import useCart from "@/hooks/use-cart";
import { inputErrorStyles, toastError } from "@/helpers";
import { ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import Loading from "./Loading";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/shared/Navbar";

interface CouponInputs {
	code: string;
}

export default function Cart() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const [isApplyCouponDialogOpen, setIsApplyCouponDialogOpen] = useState(false);
	const { cart, isLoading, applyCoupon, applyCouponPending } = useCart();
	const {
		handleSubmit,
		register,
		reset,
		formState: { errors },
	} = useForm<CouponInputs>({
		defaultValues: {
			code: "",
		},
	});

	const onSubmit = async (data: CouponInputs) => {
		const code = data.code?.trim();

		if (!code) {
			toastError(t("form.errors.requiredField"));
			return;
		}

		const isApplied = await applyCoupon(code);
		if (isApplied) {
			setIsApplyCouponDialogOpen(false);
			reset();
		}
	};

	const isCartEmpty = (cart?.items?.length ?? 0) === 0;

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
					<h1>{t("cart.title")}</h1>
				</Button>

				<div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6 items-start">
					<div className="space-y-5">
						{isCartEmpty ? (
							<div className="bg-background-cu border border-black/5 rounded-4xl p-8 space-y-5">
								<EmptyCard
									title={t("cart.empty.title")}
									description={t("cart.empty.description")}
								/>
								<div className="flex justify-center">
									<Button asChild className="w-fit rounded-full">
										<Link to="/">{t("cart.empty.cta")}</Link>
									</Button>
								</div>
							</div>
						) : (
							cart?.items?.map((item) => <CartCard key={item.id} item={item} />)
						)}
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
								<span>{t("cart.summary.tax")}</span>
								<span className="text-accent flex items-center gap-2">
									{cart?.tax?.toFixed(2)}
									<PriceIcon />
								</span>
							</div>
							{(cart?.coupon_discount ?? 0) > 0 && (
								<div className="flex items-center justify-between text-secondary">
									<span>
										{t("cart.summary.discount")}
										{cart?.applied_coupon?.code
											? ` (${cart.applied_coupon.code})`
											: ""}
									</span>
									<span className="text-secondary flex items-center gap-2">
										-{cart?.coupon_discount?.toFixed(2)}
										<PriceIcon />
									</span>
								</div>
							)}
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
							variant="outline"
							className="w-full bg-white rounded-full group"
							type="button"
							onClick={() => setIsApplyCouponDialogOpen(true)}
						>
							<DiscountIcon
								size={16}
								className="fill-black-cu text-white group-hover:fill-white group-hover:text-accent"
							/>
							{t("cart.summary.promo")}
						</Button>
						<Button
							variant="secondary"
							className="w-full rounded-full"
							disabled={isCartEmpty}
							onClick={() => navigate("/checkout")}
						>
							{t("cart.summary.checkout")}
							<ArrowIcon className="rtl:-rotate-180" />
						</Button>
						<div className="grid sm:grid-cols-2 divide-x gap-3">
							<div className="flex items-center gap-2 max-sm:bg-gray/10 max-sm:p-3 max-sm:rounded-lg">
								<div className="size-13 bg-secondary/10 rounded-full flex items-center justify-center">
									<ShippingIcon />
								</div>

								<div className="flex flex-col justify-between gap-2">
									<span className="font-bold text-sm">
										{t("cart.features.fast.title")}
									</span>
									<span className="text-gray font-light text-xs">
										{t("cart.features.fast.label")}
									</span>
								</div>
							</div>
							<div className="flex items-center gap-2 max-sm:bg-gray/10 max-sm:p-3 max-sm:rounded-lg">
								<div className="size-13 bg-secondary/10 rounded-full flex items-center justify-center">
									<ShieldCheckIcon />
								</div>

								<div className="flex flex-col justify-between gap-2">
									<span className="font-bold text-sm">
										{t("cart.features.secure.title")}
									</span>
									<span className="text-gray font-light text-xs">
										{t("cart.features.secure.label")}
									</span>
								</div>
							</div>
						</div>
					</aside>
				</div>
			</section>

			<AppDialog
				open={isApplyCouponDialogOpen}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) reset();
					setIsApplyCouponDialogOpen(nextOpen);
				}}
				heading={t("cart.coupon.title")}
				className="lg:px-20 lg:py-15 lg:rounded-[40px]"
			>
				<h2 className="text-primary font-bold text-xl">
					{t("cart.coupon.question")}
				</h2>
				<p className="text-sm text-gray mt-2 text-start mb-6">
					{t("cart.coupon.description")}
				</p>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
					<div className="">
						<Label htmlFor="coupon-code" className="mb-2">
							{t("cart.coupon.label")}{" "}
							<span className="text-destructive">*</span>
						</Label>
						<AppInput
							id="coupon-code"
							placeholder="X X X X"
							{...register("code", {
								required: t("form.errors.requiredField"),
							})}
							Icon={<DiscountIcon className="fill-black-cu text-white" />}
						/>
						<p className={inputErrorStyles}>{errors.code?.message}</p>
					</div>

					<Button
						type="submit"
						disabled={applyCouponPending}
						className="w-full rounded-full mt-3"
					>
						{t("cart.coupon.apply")}
						{applyCouponPending && "..."}
					</Button>
				</form>
			</AppDialog>

			<CopyrightSection />
		</main>
	);
}
