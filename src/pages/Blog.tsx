import ArticleCard from "@/components/blog/ArticleCard";
import ArticleCardSkeleton from "@/components/blog/ArticleCardSkeleton";
import WaterDrop from "@/components/icons/WaterDrop";
import AppPagination from "@/components/shared/AppPagination";
import HelpCard from "@/components/shared/cards/HelpCard";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import ImageFallback from "@/components/shared/ImageFallback";
import Navbar from "@/components/shared/Navbar";
import { stripHtmlTags, toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon, Loader2, MailIcon, SparklesIcon } from "lucide-react";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";

type Article = {
	id: number;
	title: string;
	meta: string;
	description: string;
	image: string;
	href: string;
};

type BlogItem = {
	id: number;
	title: string;
	subtitle: string;
	slug: string;
	image: string;
	description: string;
	is_active: boolean;
	viewers_count: number;
	created_at: string;
};

type BlogsResponse = {
	blogs: BlogItem[];
	pagination: {
		current_page: number;
		per_page: number;
		total: number;
		total_pages: number;
	};
};

export default function Blogs() {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const [newsletterEmail, setNewsletterEmail] = useState("");
	const page = useMemo(() => searchParams.get("page") ?? "1", [searchParams]);

	const blogsApi = useQuery({
		queryKey: ["/blogs", page],
		queryFn: () =>
			fetchHelper<BlogsResponse>({
				route: `/blogs?page=${page}`,
			}),
	});

	const subscribeMutation = useMutation({
		mutationFn: (email: string) =>
			fetchHelper({
				route: "/health-education/subscribe",
				method: "POST",
				body: JSON.stringify({ email }),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			setNewsletterEmail("");
		},
		onError: (error) => {
			toastError(error.message);
		},
	});

	const articles = useMemo<Article[]>(() => {
		const blogs = blogsApi.data?.data.blogs ?? [];
		return blogs.map((blog) => {
			const subtitle = blog.subtitle?.trim();
			return {
				id: blog.id,
				title: blog.title,
				meta: subtitle,
				description: stripHtmlTags(blog.description) || subtitle,
				image: blog.image,
				href: `/blogs/${encodeURIComponent(blog.slug)}`,
			};
		});
	}, [blogsApi.data?.data.blogs]);

	const featuredArticle = articles[0];
	const sideArticles = articles.slice(1, 3);
	const latestArticles = articles.length > 3 ? articles.slice(3) : articles;
	const isLoading = blogsApi.isLoading;
	const totalPages = blogsApi.data?.data.pagination.total_pages ?? 1;

	const featuredTitle = featuredArticle?.title;
	const featuredImage = featuredArticle?.image;

	const onNewsSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const email = newsletterEmail.trim();
		if (!email) return;
		subscribeMutation.mutate(email);
	};

	return (
		<main className="space-y-20">
			<Helmet>
				<title>{t("seo.blog.title")}</title>
				<meta name="description" content={t("seo.blog.description")} />
			</Helmet>

			<Header>
				<Navbar />
				<section className="relative h-120 overflow-hidden">
					<ImageFallback
						src={featuredImage}
						alt={featuredTitle}
						className="size-full"
					/>
					<div className="absolute inset-0 bg-black/60" />
					<div className="absolute inset-0 z-10 flex items-center p-6 sm:p-10">
						<div className="max-w-xl space-y-4 text-white">
							<WaterDrop size={45} className="stroke-2 mb-7" />
							<h1 className="text-3xl font-bold sm:text-5xl">
								{featuredTitle}
							</h1>
							<p className="inline-flex items-center gap-2 text-base text-white/90 sm:text-xl">
								<SparklesIcon className="size-4 text-[#FDD835]" />
								{t("blogPage.meta")}
							</p>

							<form
								onSubmit={onNewsSubmit}
								className="mt-4 flex max-w-95 items-center overflow-hidden rounded-xs bg-white py-1 pe-1"
							>
								<div className="relative flex-1">
									<MailIcon className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-primary/80" />
									<input
										type="email"
										value={newsletterEmail}
										onChange={(event) => setNewsletterEmail(event.target.value)}
										required
										placeholder={t("blogPage.news.placeholder")}
										className="h-10 w-full bg-transparent px-4 ps-10 text-xs text-primary outline-none placeholder:text-gray"
									/>
								</div>
								<button
									type="submit"
									disabled={subscribeMutation.isPending}
									className="flex h-10 w-14 text-white disabled:opacity-50 shrink-0 items-center justify-center bg-accent transition-all"
								>
									{subscribeMutation.isPending ? (
										<Loader2 className="size-4 animate-spin" />
									) : (
										<ArrowLeftIcon className="size-4" />
									)}
								</button>
							</form>
						</div>
					</div>
				</section>
			</Header>

			<section className="container mt-12 space-y-12">
				<div className="space-y-3 text-start">
					<h1 className="text-3xl font-extrabold text-primary sm:text-5xl">
						{t("blogPage.mostRead.title")}
					</h1>
					<p className="inline-flex items-center gap-2 text-sm font-medium text-gray">
						<SparklesIcon className="size-4 text-accent" />
						{t("blogPage.meta")}
					</p>
				</div>

				<div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
					{isLoading ? (
						<ArticleCardSkeleton variant="featured" />
					) : (
						featuredArticle && (
							<Link to={featuredArticle.href}>
								<article className="group relative overflow-hidden rounded-4xl">
									<ImageFallback
										src={featuredArticle.image}
										alt={featuredArticle.title}
										className="h-90 w-full sm:h-112.5"
									/>
									<div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-transparent" />
									<div className="absolute inset-x-0 bottom-0 z-10 space-y-3 p-5 text-white sm:p-8">
										<WaterDrop size={45} className="stroke-2 mb-5" />
										<h2 className="text-2xl font-extrabold sm:text-4xl">
											{featuredArticle.title}
										</h2>
										<p className="max-w-2xl text-sm leading-7 text-white/90 sm:text-base line-clamp-2">
											{featuredArticle.description}
										</p>
									</div>
								</article>
							</Link>
						)
					)}

					<div className="space-y-4">
						{isLoading
							? Array.from({ length: 2 }).map((_, index) => (
									<ArticleCardSkeleton
										key={`side-skeleton-${index}`}
										variant="horizontal"
									/>
								))
							: sideArticles.map((article) => (
									<ArticleCard
										key={article.id}
										variant="horizontal"
										title={article.title}
										description={article.description}
										image={article.image}
										meta={article.meta}
										readMoreLabel={t("common.readMore")}
										href={article.href}
									/>
								))}
					</div>
				</div>
			</section>

			<section className="container mb-20 space-y-10">
				<div className="space-y-3 text-start">
					<h2 className="text-3xl font-extrabold text-primary sm:text-5xl">
						{t("blogPage.latest.title")}
					</h2>
					<p className="inline-flex items-center gap-2 text-sm font-medium text-gray">
						<SparklesIcon className="size-4 text-accent" />
						{t("blogPage.meta")}
					</p>
				</div>

				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
					{isLoading
						? Array.from({ length: 4 }).map((_, index) => (
								<ArticleCardSkeleton
									key={`latest-skeleton-${index}`}
									variant="vertical"
								/>
							))
						: latestArticles.map((article) => (
								<ArticleCard
									key={article.id}
									title={article.title}
									description={article.description}
									image={article.image}
									meta={article.meta}
									readMoreLabel={t("common.readMore")}
									href={article.href}
								/>
							))}
				</div>

				<AppPagination totalPages={totalPages} />
			</section>
			<HelpCard />
			<Footer />
		</main>
	);
}
