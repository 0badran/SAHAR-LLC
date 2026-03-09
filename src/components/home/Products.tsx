import { ShoppingBagIcon, ShoppingBasketIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import ShowMore from "../shared/buttons/ShowMore";
import SectionLabel from "../shared/SectionLabel";
import ProductCard from "../shared/cards/ProductCard";
import ProductCardSkeleton from "../shared/skeletons/ProductCardSkeleton";
import { useQuery } from "@tanstack/react-query";
import fetchHelper from "@/helpers/fetch-helper";
import type { Product } from "@/types";
import type { HomeResponse } from "@/pages/home/types";
import { useIsMobile } from "@/hooks/use-mobile";
import { Carousel, CarouselContent, CarouselItem } from "../ui/carousel";

export default function Products({
	mostSold,
}: {
	mostSold?: HomeResponse["most_sold_products"];
}) {
	const { t } = useTranslation();
	const isMobile = useIsMobile();

	const bardProductsApi = useQuery({
		queryKey: ["/brands/bard/products"],
		queryFn: () =>
			fetchHelper<Product[]>({
				route: "/brands/bard/products",
			}),
	});

	const rathathProductsApi = useQuery({
		queryKey: ["/brands/rathath/products"],
		queryFn: () =>
			fetchHelper<Product[]>({
				route: "/brands/rathath/products",
			}),
	});

	const bardProducts = bardProductsApi.data?.data ?? [];
	const rathathProducts = rathathProductsApi.data?.data ?? [];
	const data = [
		{
			id: 1,
			items: mostSold,
			title: t("products.mostSold"),
			isLoading: false,
			query: "most-sold",
		},
		{
			id: 2,
			items: bardProducts,
			title: t("products.sections.bard"),
			isLoading: bardProductsApi.isLoading,
			query: "bard",
		},
		{
			id: 3,
			items: rathathProducts,
			title: t("products.sections.rathath"),
			isLoading: rathathProductsApi.isLoading,
			query: "rathath",
		},
	];

	return (
		<section className="container space-y-20">
			{data.map(
				(section) =>
					section.items &&
					section.items.length > 0 && (
						<div key={section.id} className="space-y-10">
							<div className="flex items-center justify-between">
								{/* Title */}
								<div className="space-y-6">
									<SectionLabel
										text={t("common.ourProducts")}
										Icon={<ShoppingBagIcon size={15} />}
									/>
									<div className="flex items-center gap-2">
										<ShoppingBasketIcon size={30} />
										<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
											{section.title}
										</h2>
									</div>
								</div>
								{section.items.length > (isMobile ? 3 : 6) && (
									<ShowMore to={`/products-list?section=${section.query}`} />
								)}
							</div>
							<Carousel opts={{ align: "start" }}>
								<CarouselContent>
									{section.isLoading
										? Array.from({ length: isMobile ? 3 : 6 }).map((_, i) => (
												<CarouselItem
													key={i}
													className="basis-full min-[460px]:basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/6"
												>
													<ProductCardSkeleton />
												</CarouselItem>
											))
										: section.items?.map((product) => (
												<CarouselItem
													key={product.id}
													className="basis-full min-[460px]:basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/6"
												>
													<ProductCard item={product} />
												</CarouselItem>
											))}
								</CarouselContent>
							</Carousel>
						</div>
					),
			)}
		</section>
	);
}
