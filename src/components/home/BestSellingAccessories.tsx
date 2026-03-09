import { ShoppingBagIcon, ShoppingBasketIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import SectionLabel from "../shared/SectionLabel";
import ShowMore from "../shared/buttons/ShowMore";
import fetchHelper from "@/helpers/fetch-helper";
import type { Product } from "@/types";
import ProductCard from "../shared/cards/ProductCard";
import ProductCardSkeleton from "../shared/skeletons/ProductCardSkeleton";
import { useQuery } from "@tanstack/react-query";

export default function BestSellingAccessories({
	showMoreTo = "/products-list?section=accessories",
}: {
	showMoreTo?: string;
}) {
	const { t } = useTranslation();
	const accessoriesApi = useQuery({
		queryKey: ["/products-accessories"],
		queryFn: () =>
			fetchHelper<Product[]>({
				route: "/products-accessories",
			}),
	});

	const data = accessoriesApi.data?.data ?? [];
	const isLoading = accessoriesApi.isLoading;
	if (!isLoading && data.length === 0) return null;

	return (
		<section className="bg-accent/20 py-10">
			<div className="container space-y-10">
				<div className="space-y-6 text-center">
					<SectionLabel
						text={t("common.ourProducts")}
						Icon={<ShoppingBagIcon size={15} />}
						center
						white
					/>
					<div className="flex items-center justify-center text-center gap-2">
						<ShoppingBasketIcon size={30} />
						<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
							{t("mostSeller.title")}
						</h2>
					</div>
				</div>
				<div className="grid min-[460px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
					{isLoading
						? Array.from({ length: 6 }).map((_, index) => (
								<ProductCardSkeleton key={`accessory-skeleton-${index}`} />
							))
						: data.map((product) => (
								<ProductCard key={product.id} item={product} />
							))}
				</div>

				<div className="flex justify-center">
					{!isLoading && data.length > 6 && <ShowMore to={showMoreTo} />}
				</div>
			</div>
		</section>
	);
}
