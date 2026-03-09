import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import ImageFallback from "@/components/shared/ImageFallback";
import Navbar from "@/components/shared/Navbar";
import { Skeleton } from "@/components/ui/skeleton";
import fetchHelper from "@/helpers/fetch-helper";
import useSetting from "@/hooks/use-setting";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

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

type BlogDetailsResponse = BlogItem | { blog: BlogItem };

export default function BlogDetails() {
	const { t, i18n } = useTranslation();
	const { socialMediaLinks } = useSetting();
	const { slug } = useParams<{ slug: string }>();

	const blogDetailsApi = useQuery({
		queryKey: ["/blogs/details", slug],
		enabled: Boolean(slug),
		queryFn: () =>
			fetchHelper<BlogDetailsResponse>({
				route: `/blogs/${encodeURIComponent(slug ?? "")}`,
			}),
	});

	const data = blogDetailsApi.data?.data;
	const blog: BlogItem | null = data
		? "blog" in data
			? data.blog
			: data
		: null;

	const createdAtLabel = (() => {
		if (!blog?.created_at) return t("blogDetails.createdAt");
		const createdDate = new Date(blog.created_at);
		if (Number.isNaN(createdDate.getTime())) return t("blogDetails.createdAt");

		const locale = i18n.language?.startsWith("ar") ? "ar" : "en";
		return new Intl.DateTimeFormat(locale, {
			year: "numeric",
			month: "long",
			day: "numeric",
		}).format(createdDate);
	})();

	const blogTitle = blog?.title ?? t("blogDetails.title");
	const blogDescription = blog?.description ?? "";
	const blogImage = blog?.image ?? "/images/blog-hero.webp";

	const seoDescription = blog?.subtitle || t("seo.blogDetails.description");

	return (
		<main className="space-y-20">
			<Helmet>
				<title>{blogTitle}</title>
				<meta name="description" content={seoDescription} />
			</Helmet>

			<Header>
				<Navbar />
			</Header>

			<section className="container space-y-8 pb-20 max-w-312.5">
				<div className="flex items-center gap-2 text-xs text-gray">
					<Link to="/" className="transition-colors hover:text-primary">
						{t("nav.home")}
					</Link>
					<span aria-hidden>/</span>
					<Link to="/blogs" className="transition-colors hover:text-primary">
						{t("nav.blog")}
					</Link>
					<span aria-hidden>/</span>
					<span className="text-primary">{blogTitle}</span>
				</div>

				<article className="space-y-8">
					<p className="text-sm font-semibold text-secondary text-center">
						{createdAtLabel}
					</p>

					<h1 className="max-w-3xl mx-auto text-center text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
						{blogTitle}
					</h1>

					<div className="overflow-hidden rounded-4xl">
						{blogDetailsApi.isLoading ? (
							<Skeleton className="h-55 w-full sm:h-100" />
						) : (
							<ImageFallback
								src={blogImage}
								alt={blogTitle}
								className="h-55 w-full sm:h-100"
							/>
						)}
					</div>

					<div className="pt-4">
						{blogDetailsApi.isLoading ? (
							<div className="space-y-4 animate-pulse">
								<Skeleton className="h-5 w-2/3" />
								<Skeleton className="h-4 w-full" />
								<Skeleton className="h-4 w-11/12" />
								<Skeleton className="h-4 w-10/12" />
							</div>
						) : (
							<div
								className="space-y-4 leading-7 text-black font-light [&_h2]:text-secondary [&_h2]:font-extrabold [&_h2]:text-2xl [&_h3]:text-secondary [&_h3]:font-extrabold [&_h3]:text-xl [&_p]:mb-4 [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5"
								dangerouslySetInnerHTML={{ __html: blogDescription }}
							/>
						)}
					</div>

					<div className="space-y-4 pt-6">
						<p className="text-xs font-bold text-secondary text-center">
							{t("blogDetails.shareLabel")}
						</p>
						<div className="flex flex-wrap items-center justify-center gap-5">
							{socialMediaLinks.map(
								(item) =>
									item.url && (
										<Link
											key={item.id}
											to={item.url}
											target="_blank"
											rel="noreferrer"
											aria-label={item.name}
											className="text-white bg-primary p-2 lg:p-3 rounded-full transition-all duration-300 hover:scale-110"
										>
											<item.Icon size={21} />
										</Link>
									),
							)}
						</div>
					</div>
				</article>
			</section>

			<Footer />
		</main>
	);
}
