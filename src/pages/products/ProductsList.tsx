import HelpCard from "@/components/shared/cards/HelpCard";
import ProductCard from "@/components/shared/cards/ProductCard";
import AppPagination from "@/components/shared/AppPagination";
import EmptyCard from "@/components/shared/EmptyCard";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import SearchDialog from "@/components/shared/SearchDialog";
import SectionHeader from "@/components/shared/SectionHeader";
import ProductCardSkeleton from "@/components/shared/skeletons/ProductCardSkeleton";
import fetchHelper from "@/helpers/fetch-helper";
import type { Product } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBagIcon, ShoppingBasketIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

type ProductSection = "most-sold" | "rathath" | "bard" | "accessories";

const sectionConfig: Record<
	ProductSection,
	{ endpoint: string; titleKey: string }
> = {
	"most-sold": {
		endpoint: "/products/most-sold",
		titleKey: "products.mostSold",
	},
	accessories: {
		endpoint: "/products-accessories",
		titleKey: "mostSeller.title",
	},
	rathath: {
		endpoint: "/brands/rathath/products",
		titleKey: "products.sections.rathath",
	},
	bard: {
		endpoint: "/brands/bard/products",
		titleKey: "products.sections.bard",
	},
};

const isValidSection = (value: string | null): value is ProductSection =>
	value === "most-sold" ||
	value === "rathath" ||
	value === "bard" ||
	value === "accessories";

type ProductsResponse = Product[] | { products: Product[] };

type ProductsListResult = {
	products: Product[];
	totalPages: number;
};

export default function ProductsList() {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const sectionParam = searchParams.get("section");
	const sizeId = searchParams.get("size_id");
	const page = useMemo(() => {
		const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
		return Number.isNaN(rawPage) ? 1 : Math.max(1, rawPage);
	}, [searchParams]);

	const section: ProductSection = isValidSection(sectionParam)
		? sectionParam
		: "most-sold";

	const resolvedSection = sectionConfig[section];

	const productsApi = useQuery({
		queryKey: ["/products-list", section, page, sizeId ?? ""],
		queryFn: async () => {
			const params = new URLSearchParams();
			params.set("page", String(page));
			if (sizeId && (section === "bard" || section === "rathath")) {
				params.set("size_id", sizeId);
			}

			const response = await fetchHelper<ProductsResponse>({
				route: `${resolvedSection.endpoint}?${params.toString()}`,
			});

			const normalizedProducts = Array.isArray(response.data)
				? response.data
				: (response.data?.products ?? []);
			const pagination = (response as { pagination?: { total_pages?: number } })
				.pagination;
			const totalPages = pagination?.total_pages ?? 1;

			return {
				products: normalizedProducts,
				totalPages,
			} as ProductsListResult;
		},
	});

	const products = useMemo(
		() => productsApi.data?.products ?? [],
		[productsApi.data],
	);
	const totalPages = useMemo(
		() => productsApi.data?.totalPages ?? 1,
		[productsApi.data],
	);

	return (
		<main className="space-y-16">
			<Header>
				<Navbar />
			</Header>
			<section className="container space-y-10">
				<div className="flex flex-wrap items-end justify-between gap-6">
					<SectionHeader
						label={t("common.ourProducts")}
						title={t(resolvedSection.titleKey)}
						labelIcon={<ShoppingBagIcon size={15} />}
						titleIcon={<ShoppingBasketIcon size={30} />}
					/>
					<div className="w-full sm:w-80">
						<SearchDialog />
					</div>
				</div>

				<div className="grid min-[460px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
					{productsApi.isLoading ? (
						Array.from({ length: 12 }).map((_, index) => (
							<ProductCardSkeleton key={index} />
						))
					) : products.length === 0 ? (
						<EmptyCard
							title={t("productsPage.empty.title")}
							description={t("productsPage.empty.description")}
						/>
					) : (
						products.map((product) => (
							<ProductCard key={product.id} item={product} />
						))
					)}
				</div>

				<AppPagination totalPages={totalPages} />
			</section>
			<HelpCard withContainer />
			<Footer />
		</main>
	);
}
