import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

export default function ShowMore({ to }: { to?: string }) {
	const { t } = useTranslation();

	return (
		<Button asChild className="bg-gray h-13 rounded-xl">
			<Link to={to ?? "#"} className="flex items-center gap-3">
				<div className="bg-white text-gray rounded-lg p-2">
					<Eye size={10} />
				</div>
				{t("common.showMore")}
				<ArrowLeft />
			</Link>
		</Button>
	);
}
