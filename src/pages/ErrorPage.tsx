import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link, useRouteError } from "react-router";

export default function ErrorPage() {
	const { t } = useTranslation();
	const error = useRouteError();

	useEffect(() => {
		console.error("Route error:", error);
	}, [error]);

	return (
		<main className="min-h-screen flex items-center">
			<Helmet>
				<title>{t("seo.error.title")}</title>
				<meta name="description" content={t("seo.error.description")} />
			</Helmet>

			<section className="container py-12">
				<div className="mx-auto max-w-3xl rounded-4xl bg-background-cu px-6 py-12 text-center sm:px-10 sm:py-16">
					<h1 className="mt-4 text-3xl font-extrabold text-destructive sm:text-5xl">
						{t("generalErrorPage.title")}
					</h1>
					<p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray sm:text-base">
						{t("generalErrorPage.description")}
					</p>
					<div className="mt-8 flex items-center justify-center gap-3">
						<Button asChild className="rounded-full px-8">
							<Link to="/">{t("generalErrorPage.backHome")}</Link>
						</Button>
						<Button
							variant="outline"
							className="rounded-full px-8"
							onClick={() => window.location.reload()}
						>
							{t("generalErrorPage.reload")}
						</Button>
					</div>
				</div>
			</section>
		</main>
	);
}
