import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import ImageFallback from "@/components/shared/ImageFallback";
import Navbar from "@/components/shared/Navbar";
import useSetting from "@/hooks/use-setting";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export default function BlogDetails() {
	const { t } = useTranslation();
	const { socialMediaLinks } = useSetting();

	const tips = [
		{
			title: t("blogDetails.tips.first.title"),
			description: t("blogDetails.tips.first.description"),
		},
		{
			title: t("blogDetails.tips.second.title"),
			description: t("blogDetails.tips.second.description"),
		},
		{
			title: t("blogDetails.tips.third.title"),
			description: t("blogDetails.tips.third.description"),
		},
		{
			title: t("blogDetails.tips.fourth.title"),
			description: t("blogDetails.tips.fourth.description"),
		},
	];

	return (
		<main className="space-y-20">
			<Helmet>
				<title>{t("seo.blogDetails.title")}</title>
				<meta name="description" content={t("seo.blogDetails.description")} />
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
					<span className="text-primary">{t("blogDetails.breadcrumb")}</span>
				</div>

				<article className="space-y-8">
					<p className="text-sm font-semibold text-secondary text-center">
						{t("blogDetails.createdAt")}
					</p>

					<h1 className="max-w-3xl mx-auto text-center text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
						{t("blogDetails.title")}
					</h1>

					<div className="overflow-hidden rounded-4xl">
						<ImageFallback
							src="/images/blog-hero.webp"
							alt={t("blogDetails.title")}
							className="h-55 w-full object-cover sm:h-100"
						/>
					</div>

					<div className="space-y-12 pt-4">
						{tips.map((tip) => (
							<div key={tip.title} className="space-y-4">
								<h2 className="text-3xl font-extrabold text-primary sm:text-5xl">
									{tip.title}
								</h2>
								<p className="max-w-4xl text-sm leading-8 text-black-cu sm:text-base">
									{tip.description}
								</p>
							</div>
						))}
					</div>

					<div className="space-y-4 pt-6">
						<p className="text-lg font-bold text-secondary">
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
