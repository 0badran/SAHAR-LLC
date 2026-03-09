import BestSellingAccessories from "@/components/home/BestSellingAccessories";
import BestSellingProducts from "@/components/products/BestSellingProducts";
import ProductsCarouselSection, {
	type ProductFilterOption,
} from "@/components/products/ProductsCarouselSection";
import Banner from "@/components/shared/Banner";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import { formatSizeLabel, normalizeSizeValue } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import type { Product } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

type BrandSize = {
	id: number;
	size: string;
};

const getSizeIdsByFilter = (
	sizes: BrandSize[],
	filterValue: string,
): number[] => {
	if (filterValue === "all") return [];

	const ids = sizes
		.filter((item) => normalizeSizeValue(item.size) === filterValue)
		.map((item) => item.id);

	return Array.from(new Set(ids));
};

const buildProductsRoute = (baseRoute: string, sizeIds: number[]): string => {
	if (sizeIds.length === 0) return baseRoute;

	return `${baseRoute}?size_id=${sizeIds.join(",")}`;
};

const buildProductsListShowMoreRoute = (
	section: "bard" | "rathath",
	sizeIds: number[],
) => {
	const params = new URLSearchParams({ section });
	if (sizeIds.length > 0) {
		params.set("size_id", sizeIds.join(","));
	}

	return `/products-list?${params.toString()}`;
};

const buildFilterOptions = (
	sizes: BrandSize[],
	allLabel: string,
): ProductFilterOption[] => {
	const filters: ProductFilterOption[] = [{ value: "all", label: allLabel }];
	const seen = new Set<string>();

	sizes.forEach((item) => {
		const value = normalizeSizeValue(item.size);
		if (seen.has(value)) return;
		seen.add(value);
		filters.push({
			value,
			label: formatSizeLabel(item.size),
		});
	});

	return filters;
};

export default function Products() {
	const { t } = useTranslation();
	const [selectedBardFilter, setSelectedBardFilter] = useState<string>("all");
	const [selectedRathathFilter, setSelectedRathathFilter] =
		useState<string>("all");

	const bardSizesApi = useQuery({
		queryKey: ["/brands/bard/sizes"],
		queryFn: () =>
			fetchHelper<{ sizes: BrandSize[] }>({
				route: "/brands/bard/sizes",
			}),
	});

	const rathathSizesApi = useQuery({
		queryKey: ["/brands/rathath/sizes"],
		queryFn: () =>
			fetchHelper<{ sizes: BrandSize[] }>({
				route: "/brands/rathath/sizes",
			}),
	});

	const bardFilters = useMemo<ProductFilterOption[]>(
		() =>
			buildFilterOptions(
				bardSizesApi.data?.data.sizes ?? [],
				t("productsPage.filters.all"),
			),
		[bardSizesApi.data?.data.sizes, t],
	);

	const rathathFilters = useMemo<ProductFilterOption[]>(
		() =>
			buildFilterOptions(
				rathathSizesApi.data?.data.sizes ?? [],
				t("productsPage.filters.all"),
			),
		[rathathSizesApi.data?.data.sizes, t],
	);

	const resolvedBardFilter = bardFilters.some(
		(filter) => filter.value === selectedBardFilter,
	)
		? selectedBardFilter
		: "all";

	const resolvedRathathFilter = rathathFilters.some(
		(filter) => filter.value === selectedRathathFilter,
	)
		? selectedRathathFilter
		: "all";

	const bardSizeIds = useMemo<number[]>(
		() =>
			getSizeIdsByFilter(
				bardSizesApi.data?.data.sizes ?? [],
				resolvedBardFilter,
			),
		[bardSizesApi.data?.data.sizes, resolvedBardFilter],
	);

	const rathathSizeIds = useMemo<number[]>(
		() =>
			getSizeIdsByFilter(
				rathathSizesApi.data?.data.sizes ?? [],
				resolvedRathathFilter,
			),
		[rathathSizesApi.data?.data.sizes, resolvedRathathFilter],
	);

	const bardProductsApi = useQuery({
		queryKey: ["/brands/bard/products", bardSizeIds.join(",")],
		queryFn: () =>
			fetchHelper<Product[]>({
				route: buildProductsRoute("/brands/bard/products", bardSizeIds),
			}),
	});

	const rathathProductsApi = useQuery({
		queryKey: ["/brands/rathath/products", rathathSizeIds.join(",")],
		queryFn: () =>
			fetchHelper<Product[]>({
				route: buildProductsRoute("/brands/rathath/products", rathathSizeIds),
			}),
	});

	const bardProducts = useMemo<Product[]>(
		() => bardProductsApi.data?.data ?? [],
		[bardProductsApi.data?.data],
	);

	const rathadhProducts = useMemo<Product[]>(
		() => rathathProductsApi.data?.data ?? [],
		[rathathProductsApi.data?.data],
	);

	const bardIsLoading = bardProductsApi.isLoading;
	const rathathIsLoading = rathathProductsApi.isLoading;
	const bardFiltersLoading = bardSizesApi.isLoading;
	const rathathFiltersLoading = rathathSizesApi.isLoading;

	return (
		<main className="space-y-16">
			<Helmet>
				<title>{t("seo.products.title")}</title>
				<meta name="description" content={t("seo.products.description")} />
			</Helmet>

			<Header showSearch>
				<Navbar />
				<Banner
					title={t("productsPage.banner.title")}
					desc={t("productsPage.banner.description")}
					bannerUrl="/images/products-hero.webp"
				/>
			</Header>
			<div className="container space-y-16">
				<BestSellingProducts />
				<ProductsCarouselSection
					label={t("common.ourProducts")}
					title={t("products.sections.bard")}
					filters={bardFilters}
					selectedFilter={resolvedBardFilter}
					onFilterChange={setSelectedBardFilter}
					products={bardProducts}
					isLoading={bardIsLoading}
					isFiltersLoading={bardFiltersLoading}
					showMoreTo={buildProductsListShowMoreRoute("bard", bardSizeIds)}
				/>
				<ProductsCarouselSection
					label={t("common.ourProducts")}
					title={t("products.sections.rathath")}
					filters={rathathFilters}
					selectedFilter={resolvedRathathFilter}
					onFilterChange={setSelectedRathathFilter}
					products={rathadhProducts}
					isLoading={rathathIsLoading}
					isFiltersLoading={rathathFiltersLoading}
					showMoreTo={buildProductsListShowMoreRoute("rathath", rathathSizeIds)}
				/>
			</div>
			<BestSellingAccessories />
			<Footer />
		</main>
	);
}
