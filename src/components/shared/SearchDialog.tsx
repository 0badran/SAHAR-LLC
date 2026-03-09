import AppDialog from "../dialogs/AppDialog";
import AppInput from "../forms/AppInput";
import PriceIcon from "../icons/PriceIcon";
import ImageFallback from "./ImageFallback";
import { useDeferredValue, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import SearchIcon from "../icons/SearchIcon";
import fetchHelper from "@/helpers/fetch-helper";
import { Link } from "react-router";
import { formatSizeLabel } from "@/helpers";

type SearchProduct = {
	id: number;
	name: string;
	image: string;
	price: number;
	offer_price: number | null;
	points_value: number;
	is_accessory: boolean;
	size: string;
};

type SearchResponse = {
	products: SearchProduct[];
};

export default function SearchDialog() {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const [keyword, setKeyword] = useState("");
	const deferredKeyword = useDeferredValue(keyword.trim());

	const searchApi = useQuery({
		queryKey: ["/search", deferredKeyword],
		enabled: open && deferredKeyword.length > 0,
		queryFn: () =>
			fetchHelper<SearchResponse>({
				route: `/search?keyword=${encodeURIComponent(deferredKeyword)}`,
			}),
	});

	const products = searchApi.data?.data.products ?? [];
	const isTyping = keyword.trim() !== deferredKeyword;
	const isSearching = searchApi.isFetching || isTyping;

	const handleOpen = () => setOpen(true);

	const handleTriggerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			handleOpen();
		}
	};

	return (
		<>
			<div
				role="button"
				tabIndex={0}
				onClick={handleOpen}
				onKeyDown={handleTriggerKeyDown}
				className="mx-auto flex w-full max-w-2xl items-center gap-2"
			>
				<div className="flex-1">
					<AppInput
						bgWhite
						readOnly
						placeholder={t("productsPage.searchPlaceholder")}
						Icon={<SearchIcon />}
					/>
				</div>
				<div
					aria-hidden
					className="flex cursor-pointer size-10 sm:size-13 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
				>
					<SearchIcon />
				</div>
			</div>

			<AppDialog
				open={open}
				onOpenChange={setOpen}
				heading={t("productsPage.searchDialog.title")}
				className="sm:max-w-lg p-6 rounded-3xl"
			>
				<div className="space-y-4">
					<AppInput
						autoFocus
						placeholder={t("productsPage.searchPlaceholder")}
						value={keyword}
						onValueChange={setKeyword}
						Icon={<SearchIcon />}
					/>

					<div className="max-h-95 overflow-y-auto pe-1">
						{keyword.trim().length === 0 ? (
							<p className="py-4 text-center text-xs text-gray">
								{t("productsPage.searchDialog.startTyping")}
							</p>
						) : isSearching ? (
							<p className="py-4 text-center text-xs text-gray">
								{t("productsPage.searchDialog.loading")}
							</p>
						) : products.length === 0 ? (
							<p className="py-4 text-center text-xs text-gray">
								{t("productsPage.searchDialog.noResults")}
							</p>
						) : (
							<div className="space-y-2">
								<p className="px-1 text-xs font-bold text-primary">
									{t("productsPage.searchDialog.results")}
								</p>
								{products.map((product) => (
									<Link
										key={product.id}
										to={`/products/${product.id}`}
										onClick={() => setOpen(false)}
										className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-background-cu p-3 transition-colors hover:bg-background-cu/70"
									>
										<div className="flex min-w-0 items-center gap-3">
											<ImageFallback
												src={product.image}
												alt={product.name}
												className="size-12 rounded-xl object-cover"
											/>
											<div className="min-w-0 space-y-1">
												<p className="truncate text-sm font-bold text-primary">
													{product.name}
												</p>
												<p className="text-xs text-gray">{formatSizeLabel(product.size)}</p>
											</div>
										</div>

										<div className="text-end text-xs font-bold text-accent">
											{product.offer_price ? (
												<div className="space-y-1">
													<p className="flex items-center gap-1">
														{product.offer_price}
														<PriceIcon />
													</p>
													<p className="flex items-center justify-end gap-1 text-[11px] text-gray line-through">
														{product.price}
														<PriceIcon />
													</p>
												</div>
											) : (
												<p className="flex items-center gap-1">
													{product.price}
													<PriceIcon />
												</p>
											)}
										</div>
									</Link>
								))}
							</div>
						)}
					</div>
				</div>
			</AppDialog>
		</>
	);
}
