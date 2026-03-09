import Header from "@/components/shared/Header";
import CopyrightSection from "@/components/shared/CopyrightSection";
import fetchHelper from "@/helpers/fetch-helper";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileTextIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { Skeleton } from "@/components/ui/skeleton";

type CmsPageResponse = {
	description: string;
};

export default function TermsConditions() {
	const navigate = useNavigate();
	const { t } = useTranslation();
	const termsApi = useQuery({
		queryKey: ["/pages", "terms", 2],
		queryFn: () =>
			fetchHelper<CmsPageResponse>({
				route: "/pages?page_id=2",
			}),
	});

	const termsDescription = termsApi.data?.data.description;

	return (
		<main className="space-y-16">
			<Header>{null}</Header>

			<section className="container space-y-6">
				<div className="gap-2 flex items-center mb-10">
					<ArrowRight
						className="hover:scale-110 ltr:rotate-180 cursor-pointer stroke-1"
						onClick={() => navigate(-1)}
					/>
					<span>{t("termsPage.title")}</span>
				</div>
				<div className="flex flex-col items-center gap-4 text-center">
					<div className="flex size-12 items-center justify-center rounded-full bg-accent/15 text-accent">
						<FileTextIcon className="size-5" />
					</div>
					<h1 className="text-2xl font-semibold text-secondary sm:text-4xl">
						{t("termsPage.title")}
					</h1>
					<p className="max-w-2xl text-sm text-gray sm:text-base">
						{t("termsPage.description")}
					</p>
				</div>

				<div className="rounded-3xl bg-background-cu p-6 text-sm text-gray-700 shadow-sm sm:p-10">
					{termsApi.isLoading ? (
						<div className="space-y-4 animate-pulse">
							<Skeleton className="h-4 w-full rounded bg-gray/30" />
							<Skeleton className="h-4 w-10/12 rounded bg-gray/30" />
							<Skeleton className="h-4 w-11/12 rounded bg-gray/30" />
							<Skeleton className="h-4 w-9/12 rounded bg-gray/30" />
						</div>
					) : (
						<div
							className="space-y-4 leading-7 text-black font-light [&_h2]:text-secondary [&_h2]:font-extrabold [&_h2]:text-2xl [&_h3]:text-secondary [&_h3]:font-extrabold [&_h3]:text-xl [&_p]:mb-4 [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5"
							dangerouslySetInnerHTML={{ __html: termsDescription ?? "" }}
						/>
					)}
				</div>
			</section>

			<CopyrightSection />
		</main>
	);
}
