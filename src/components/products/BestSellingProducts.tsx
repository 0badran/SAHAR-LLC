import fetchHelper from "@/helpers/fetch-helper";
import type { Product } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import ProductsCarouselSection from "./ProductsCarouselSection";

type ProductsResponse = Product[] | { products: Product[] };

export default function BestSellingProducts({
	showMoreTo = "/products-list?section=most-sold",
}: {
	showMoreTo?: string;
}) {
	const { t } = useTranslation();

	const mostSoldProductsApi = useQuery({
		queryKey: ["/products/most-sold"],
		queryFn: () =>
			fetchHelper<ProductsResponse>({
				route: "/products/most-sold",
			}),
	});

	const products = useMemo<Product[]>(() => {
		const data = mostSoldProductsApi.data?.data;
		return Array.isArray(data) ? data : (data?.products ?? []);
	}, [mostSoldProductsApi.data?.data]);

	return (
		<ProductsCarouselSection
			label={t("common.ourProducts")}
			title={t("products.mostSold")}
			filters={[]}
			selectedFilter="all"
			onFilterChange={() => {}}
			products={products}
			isLoading={mostSoldProductsApi.isLoading}
			showMoreTo={showMoreTo}
		/>
	);
}
