import { cn } from "@/lib/utils";
import { MessageCircleMoreIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";
import { Link } from "react-router";

export default function HelpCard({
	className,
	withContainer = true,
	contactPage = false,
}: {
	className?: string;
	withContainer?: boolean;
	contactPage?: boolean;
}) {
	const { t } = useTranslation();

	return (
		<div
			className={cn(
				"flex items-center justify-between",
				withContainer && "container",
				className,
			)}
		>
			<div className="space-y-3">
				<h3 className="text-xl sm:text-2xl font-extrabold">
					{t("faq.help.title")}
				</h3>
				<p className="font-light text-gray">{t("faq.help.description")}</p>
			</div>
			<Button
				asChild
				className="rounded-4xl min-w-50 text-white h-13 text-sm font-medium bg-black-cu hover:bg-black-cu/90"
			>
				<Link
					to={contactPage ? "/contact" : "#"}
					onClick={() => window.scrollTo(0, 0)}
				>
					<MessageCircleMoreIcon
						size={20}
						className="fill-white text-black-cu"
					/>
					{t("common.contactUs")}
				</Link>
			</Button>
		</div>
	);
}
