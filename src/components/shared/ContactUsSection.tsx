import { ArrowUpLeftIcon, MessageCircleMoreIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Button } from "../ui/button";
import SectionLabel from "./SectionLabel";

export default function ContactUsSection() {
	const { t } = useTranslation();

	return (
		<section>
			<div className="rounded-4xl bg-accent/10 px-6 py-12 text-center sm:px-10 sm:py-14">
				<SectionLabel
					text={t("contactSection.label")}
					Icon={<MessageCircleMoreIcon size={16} />}
					center
					white
				/>
				<h2 className="mt-6 text-2xl font-extrabold text-primary sm:text-4xl">
					{t("contactSection.title")}
				</h2>
				<p className="mx-auto mt-4 max-w-2xl text-sm text-black sm:text-base">
					{t("contactSection.description")}
				</p>
				<Button asChild className="mt-8 h-12 min-w-56 rounded-full">
					<Link
						to="/contact"
						className="flex items-center justify-center gap-2"
					>
						<MessageCircleMoreIcon size={20} />
						{t("contactSection.cta")}
						<ArrowUpLeftIcon className="ltr:rotate-180" size={18} />
					</Link>
				</Button>
			</div>
		</section>
	);
}
