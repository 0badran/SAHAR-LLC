import i18n from "@/i18n";
import ImageFallback from "./ImageFallback";
import { Link } from "react-router";
import useSetting from "@/hooks/use-setting";
import { Skeleton } from "../ui/skeleton";

export default function Logo() {
	const { setting, isLoading } = useSetting();

	if (isLoading)
		return <Skeleton className="w-30 h-25 rounded-md bg-gray/30" />;

	return (
		<Link to="/">
			<ImageFallback
				src={setting?.app_logo}
				width={120}
				height={100}
				alt={i18n.t("seo.logo")}
				className="max-w-30 shrink-0 max-h-25"
			/>
		</Link>
	);
}
