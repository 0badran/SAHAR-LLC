import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";

type AppPaginationProps = {
	totalPages: number;
	minimumPages?: number;
	className?: string;
};

const DEFAULT_MINIMUM_PAGES = 5;

function getPageItems(
	totalPages: number,
	currentPage: number,
	minimumPages: number,
) {
	if (totalPages <= 0)
		return [] as Array<number | "start-ellipsis" | "end-ellipsis">;

	if (totalPages <= minimumPages) {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}

	const windowSize = Math.max(3, minimumPages);
	const half = Math.floor(windowSize / 2);

	let start = Math.max(1, currentPage - half);
	const end = Math.min(totalPages, start + windowSize - 1);

	if (end - start + 1 < windowSize) {
		start = Math.max(1, end - windowSize + 1);
	}

	const pages: Array<number | "start-ellipsis" | "end-ellipsis"> = [];

	if (start > 1) {
		pages.push(1);
		if (start > 2) pages.push("start-ellipsis");
	}

	for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
		pages.push(pageNumber);
	}

	if (end < totalPages) {
		if (end < totalPages - 1) pages.push("end-ellipsis");
		pages.push(totalPages);
	}

	return pages;
}

export default function AppPagination({
	totalPages,
	minimumPages = DEFAULT_MINIMUM_PAGES,
	className,
}: AppPaginationProps) {
	const [searchParams, setSearchParams] = useSearchParams();
	const safeTotalPages = Math.max(1, Math.floor(totalPages));
	const safeMinimumPages = Math.max(3, Math.floor(minimumPages));

	const currentPage = useMemo(() => {
		const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
		if (Number.isNaN(rawPage)) return 1;
		return Math.min(Math.max(rawPage, 1), safeTotalPages);
	}, [searchParams, safeTotalPages]);

	useEffect(() => {
		if (searchParams.get("page") === String(currentPage) || currentPage === 1)
			return;

		setSearchParams(
			(previous) => {
				const next = new URLSearchParams(previous);
				next.set("page", String(currentPage));
				return next;
			},
			{ replace: true },
		);
	}, [currentPage, searchParams, setSearchParams]);

	const pageItems = useMemo(
		() => getPageItems(safeTotalPages, currentPage, safeMinimumPages),
		[currentPage, safeMinimumPages, safeTotalPages],
	);

	const createPageHref = (pageNumber: number) => {
		const next = new URLSearchParams(searchParams);
		next.set("page", String(pageNumber));
		return `?${next.toString()}`;
	};

	const goToPage = (pageNumber: number) => {
		const nextPage = Math.min(Math.max(pageNumber, 1), safeTotalPages);
		setSearchParams((previous) => {
			const next = new URLSearchParams(previous);
			next.set("page", String(nextPage));
			return next;
		});
	};

	if (safeTotalPages <= 1) return null;

	return (
		<Pagination className={className}>
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious
						href={createPageHref(currentPage - 1)}
						onClick={(event) => {
							event.preventDefault();
							if (currentPage > 1) goToPage(currentPage - 1);
						}}
						className={cn(
							"bg-background-cu me-4 shadow hover:bg-primary hover:text-white p-0 rounded-full size-11.5",
							currentPage === 1 && "pointer-events-none opacity-50 shadow-none",
						)}
						aria-disabled={currentPage === 1}
					/>
				</PaginationItem>

				{pageItems.map((item, index) => (
					<PaginationItem key={`${item}-${index}`}>
						{typeof item === "number" ? (
							<PaginationLink
								href={createPageHref(item)}
								isActive={item === currentPage}
								onClick={(event) => {
									event.preventDefault();
									goToPage(item);
								}}
								className={cn(
									"bg-background-cu shadow size-11.5 rounded-full p-0",
									item === currentPage && "bg-primary text-white",
								)}
							>
								{item}
							</PaginationLink>
						) : (
							<PaginationEllipsis />
						)}
					</PaginationItem>
				))}

				<PaginationItem>
					<PaginationNext
						href={createPageHref(currentPage + 1)}
						onClick={(event) => {
							event.preventDefault();
							if (currentPage < safeTotalPages) goToPage(currentPage + 1);
						}}
						className={cn(
							"bg-background-cu ms-4 shadow hover:bg-primary hover:text-white p-0 rounded-full size-11.5",
							currentPage === safeTotalPages &&
								"pointer-events-none opacity-50 shadow-none",
						)}
						aria-disabled={currentPage === safeTotalPages}
					/>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	);
}
