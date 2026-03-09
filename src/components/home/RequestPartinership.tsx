import { ArrowUpLeft, Building2Icon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { Link } from "react-router";

export default function RequestPartinership() {
	const { t } = useTranslation();

	return (
		<section className="bg-[url(/images/request-partinership.webp)] relative min-h-100 bg-center bg-cover flex items-center">
			{/* Overlay */}
			<div className="absolute inset-0 bg-black/65 z-1" />

			<div className="container relative z-2 flex flex-col md:flex-row justify-between items-center text-white">
				<div className="space-y-5">
					<Building2Icon size={56} />
					{/* Titles */}
					<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
						{t("partnership.title.line1")}{" "}
						<b className="font-extrabold">{t("partnership.title.emphasis")}</b>{" "}
						{t("partnership.title.line2")}
					</h2>
					{/* Desc */}
					<p className="font-light text-lg/10">
						{t("partnership.description")}
					</p>
				</div>

				<Button asChild className="bg-accent/27 h-13 backdrop-blur-md min-w-3xs rounded-full border border-white/10 hover:bg-accent/20 transition-colors">
					<Link to='/business-partnerships'>
						{t("partnership.cta")}
						<ArrowUpLeft size={6} />
					</Link>
				</Button>
			</div>
		</section>
	);
}
