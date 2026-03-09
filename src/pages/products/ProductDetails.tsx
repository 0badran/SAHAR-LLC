import ArrowIcon from "@/components/icons/ArrowIcon";
import CartIcon from "@/components/icons/CartIcon";
import PriceIcon from "@/components/icons/PriceIcon";
import WaterDrop from "@/components/icons/WaterDrop";
import HelpCard from "@/components/shared/cards/HelpCard";
import ProductCard from "@/components/shared/cards/ProductCard";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import ImageFallback from "@/components/shared/ImageFallback";
import SectionHeader from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	type CarouselApi,
} from "@/components/ui/carousel";
import fetchHelper from "@/helpers/fetch-helper";
import useBuyNow from "@/hooks/use-buy-now";
import useCart from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import type { Product, Seo } from "@/types";
import { useQuery } from "@tanstack/react-query";
import Autoplay from "embla-carousel-autoplay";
import {
	ChevronLeft,
	ChevronRight,
	MinusIcon,
	PlusIcon,
	ShoppingBagIcon,
	ShoppingBasketIcon,
	StarIcon,
	Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import Loading from "../Loading";
import { formatSizeLabel } from "@/helpers";
import Navbar from "@/components/shared/Navbar";
export interface Brand {
	id: number;
	name: string;
	logo: string;
}

export interface ProductSize {
	id: number;
	size: string;
	price: number;
	offer_price: number | null;
}

interface ProductDetailsResponse {
	product: {
		id: number;
		name: string;
		description: string;
		price: number;
		offer_price: number;
		discount_percentage: number;
		points_value: number;
		is_most_sold: 0 | 1;
		size_id: number;
		size: string;
		brand: Brand;
		images: string[];
		sizes: ProductSize[];
		seo: Seo;
	};
	related_products: Product[];
}

export default function ProductDetails() {
	const { t } = useTranslation();
	const { buyNow, buyNowPending } = useBuyNow();
	const [imageApi, setImageApi] = useState<CarouselApi>();
	const [currentSlide, setCurrentSlide] = useState(0);
	const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
	const [quantity, setQuantity] = useState(1);
	const { id } = useParams<"id">();
	const {
		addToCart,
		addToCartPending,
		cart,
		updateCart,
		updateCartPending,
		cartCount,
	} = useCart();

	const { data, isLoading } = useQuery({
		queryKey: [`/products/${id}`],
		queryFn: () =>
			fetchHelper<ProductDetailsResponse>({ route: `/products/${id}` }),
	});
	const product = data?.data.product;
	const relatedProducts = data?.data.related_products ?? [];
	const productImages = product?.images || [];
	const pointsValue = Number(product?.points_value ?? 0);
	const hasPoints = pointsValue > 0;
	const isMostSold = Boolean(product?.is_most_sold);
	const initialSize = {
		id: product?.size_id,
		size: product?.size,
		price: product?.price,
		offer_price: product?.offer_price,
	};
	const sizeOptions = product?.sizes || [];
	const activeSize = selectedSize ?? initialSize ?? null;
	const cartItem = cart?.items?.find(
		(item) => item?.product?.id === product?.id,
	);
	const displayedQuantity = quantity;
	const canRemoveFromCart = Boolean(cartItem) && displayedQuantity === 1;
	const unitPrice = activeSize?.offer_price ?? product?.offer_price ?? 0;
	const unitOriginalPrice = activeSize?.price ?? product?.price ?? null;
	const totalPrice = unitPrice * displayedQuantity;
	const totalOriginalPrice = unitOriginalPrice
		? unitOriginalPrice * displayedQuantity
		: null;

	useEffect(() => {
		if (!imageApi) return;
		setCurrentSlide(imageApi.selectedScrollSnap());
		const onSelect = () => setCurrentSlide(imageApi.selectedScrollSnap());
		imageApi.on("select", onSelect);

		return () => {
			imageApi.off("select", onSelect);
		};
	}, [imageApi]);

	useEffect(() => {
		if (cartItem) {
			setQuantity(cartItem.quantity);
			return;
		}

		setQuantity(1);
	}, [cartItem]);

	if (isLoading) return <Loading />;

	return (
		<main className="space-y-16">
			<Helmet>
				<title>{product?.seo?.meta_title || product?.name || ""}</title>
				<meta
					name="description"
					content={product?.seo?.meta_description || product?.description || ""}
				/>
				{product?.seo?.meta_keywords && (
					<meta name="keywords" content={product.seo.meta_keywords} />
				)}
			</Helmet>
			<Header>
				<Navbar />
			</Header>

			<section className="container grid lg:grid-cols-[0.8fr_1.2fr] gap-10 items-start">
				<div className="bg-accent/10 rounded-4xl p-6 space-y-4">
					<Carousel setApi={setImageApi} opts={{ align: "start" }}>
						<CarouselContent>
							{productImages.map((image, index) => (
								<CarouselItem key={`${image}-${index}`}>
									<div className="h-96 flex items-center justify-center">
										<ImageFallback
											src={image}
											alt={t("productDetails.title")}
											width={268}
											height={394}
											className=""
										/>
									</div>
								</CarouselItem>
							))}
						</CarouselContent>
						<CarouselNext
							Icon={<ChevronRight />}
							className="rounded-full border-none text-white bg-black/25 -translate-x-14 hover:bg-black/35 size-9"
						/>
						<CarouselPrevious
							Icon={<ChevronLeft />}
							className="rounded-full border-none text-white bg-black/25 translate-x-14 hover:bg-black/35 size-9"
						/>
					</Carousel>
					<div className="flex items-center gap-2 justify-center">
						{productImages.map((_, index) => (
							<button
								key={`dot-${index}`}
								className={`rounded-full transition-all duration-300 ${
									index === currentSlide
										? "bg-accent h-2 w-8"
										: "bg-gray/30 size-2"
								}`}
								onClick={() => imageApi?.scrollTo(index)}
								aria-label={`Go to slide ${index + 1}`}
							/>
						))}
					</div>
				</div>
				<div className="space-y-7">
					<div className="space-y-3">
						<div className="flex items-center justify-between gap-3">
							<div className="flex items-center font-medium gap-2 text-gray text-xs">
								<WaterDrop size={16} className="stroke-2" />
								<span>{formatSizeLabel(activeSize?.size || "")}</span>
							</div>
							{(hasPoints || isMostSold) && (
								<div className="flex items-center gap-1.5">
									{hasPoints && (
										<span className="rounded-md bg-accent flex gap-px items-center px-2 py-1 text-xs font-extrabold leading-none text-white">
											<StarIcon size={9} className="fill-white" />
											{pointsValue}+
										</span>
									)}
									{isMostSold && (
										<span className="rounded-md bg-orange-500 px-2 py-1 text-[10px] font-bold leading-none text-white">
											{t("productCard.mostSoldBadge")}
										</span>
									)}
								</div>
							)}
						</div>
						<div className="flex justify-between gap-2 items-center">
							<h1 className="text-primary text-2xl lg:text-3xl font-bold">
								{product?.name}
							</h1>
							<div className="font-extrabold text-xl flex items-center gap-2">
								<span className="text-accent flex items-center gap-1">
									{totalPrice}
									<PriceIcon />
								</span>
								{totalOriginalPrice && (
									<span className="line-through text-gray-light font-bold text-base flex items-center gap-1">
										{totalOriginalPrice}
										<PriceIcon />
									</span>
								)}
							</div>
						</div>
					</div>

					<div className="space-y-4">
						<label className="text-gray font-bold text-sm inline-block">
							<CartIcon className="inline me-2" />
							{t("productDetails.descriptionLabel")}
						</label>
						<p className={cn("font-light text-gray text-sm")}>
							{product?.description}
						</p>
					</div>

					<div className="space-y-4">
						<p className="text-sm font-bold text-gray">
							{t("productDetails.sizeLabel")}
						</p>
						<div className="flex gap-3 w-full">
							{sizeOptions.map((option) => {
								const isSelected = option.id === selectedSize?.id;
								return (
									<Button
										key={option.size}
										variant={isSelected ? "accent" : "outline"}
										className={cn(
											"rounded-xl cursor-pointer flex-col gap-0 flex-1 font-extrabold h-12 px-6 border-none",
											!isSelected && "text-gray",
										)}
										onClick={() =>
											setSelectedSize((current) =>
												current?.id === option.id ? null : option,
											)
										}
									>
										{formatSizeLabel(option.size)}
										<span className="font-light text-xs">
											{t("productDetails.packageLabel")}
										</span>
									</Button>
								);
							})}
						</div>
					</div>

					<div className="space-y-4">
						<label className="text-gray font-bold text-sm inline-block">
							<CartIcon className="inline me-2" />
							{t("productDetails.quantityLabel")}
						</label>

						<div className="flex items-center justify-between rounded-full py-2 px-5 bg-background-cu gap-3">
							<Button
								size="icon"
								className="rounded-full w-33"
								disabled={addToCartPending || updateCartPending}
								onClick={() => {
									setQuantity((prev) => prev + 1);
								}}
							>
								<PlusIcon size={16} />
							</Button>
							<span className="font-bold text-xs">
								{String(displayedQuantity).padStart(2, "0")}
							</span>
							<Button
								size="icon"
								className="rounded-full w-33 text-primary bg-white hover:bg-white/80"
								disabled={
									addToCartPending ||
									updateCartPending ||
									(displayedQuantity === 1 && !cartItem)
								}
								onClick={() => {
									if (canRemoveFromCart && cartItem) {
										updateCart({ cartItem, type: "remove" });
										return;
									}

									setQuantity(Math.max(1, displayedQuantity - 1));
								}}
							>
								{canRemoveFromCart ? (
									<Trash2 className="text-destructive stroke-1" size={16} />
								) : (
									<MinusIcon size={16} />
								)}
							</Button>
						</div>
					</div>

					<div className="flex gap-3">
						<Button
							type="button"
							variant="secondary"
							className="rounded-full flex-1"
							disabled={addToCartPending || updateCartPending || !product?.id}
							onClick={() => {
								if (!product?.id) return;

								if (cartItem) {
									if (displayedQuantity !== cartItem.quantity) {
										updateCart({
											cartItem,
											quantity: displayedQuantity,
										});
									}
									return;
								}

								addToCart({
									product_id: product.id,
									quantity: displayedQuantity,
									size_id: activeSize?.id,
								});
							}}
						>
							{cartCount > 0 && (
								<span className="size-5 flex justify-center items-center bg-[#FF0084] text-[8px] text-white rounded-full">
									{cartCount}
								</span>
							)}
							{t("productCard.addToCart")}
							<ShoppingBagIcon size={16} />
							{(addToCartPending || updateCartPending) && "..."}
						</Button>
						<Button
							type="button"
							className="rounded-full flex-1"
							disabled={
								buyNowPending ||
								addToCartPending ||
								updateCartPending ||
								!product?.id
							}
							onClick={() =>
								buyNow({
									productId: product?.id,
									sizeId: activeSize?.id,
									quantity: displayedQuantity,
									cartItem,
								})
							}
						>
							{t("productDetails.buyNow")}
							<ArrowIcon className="rtl:rotate-180" />
							{buyNowPending && "..."}
						</Button>
					</div>
				</div>
			</section>

			{relatedProducts.length > 0 && (
				<section className="container space-y-6">
					<SectionHeader
						label={t("common.ourProducts")}
						title={t("productDetails.similarTitle")}
						labelIcon={<ShoppingBagIcon size={15} />}
						titleIcon={<ShoppingBasketIcon size={30} />}
					/>
					<Carousel
						plugins={[Autoplay({ delay: 2500 })]}
						opts={{ align: "start", loop: true }}
					>
						<CarouselContent className="py-2">
							{relatedProducts.map((relatedProduct) => (
								<CarouselItem
									key={relatedProduct.id}
									className="basis-full min-[460px]:basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/6"
								>
									<ProductCard item={relatedProduct} />
								</CarouselItem>
							))}
						</CarouselContent>
					</Carousel>
				</section>
			)}
			<HelpCard />
			<Footer />
		</main>
	);
}
