import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export default function CopyrightSection() {
	const { t } = useTranslation();
	const year = new Date().getFullYear();
	return (
		<div className="py-14 container border-t mt-6 flex font-bold items-center justify-between text-sm text-gray">
			<span>{t("footer.copyright", { year })}</span>
			<span className="flex items-center gap-2">
				<Link to="/terms">{t("common.links.terms")}</Link>
				<span aria-hidden>·</span>
				<Link to="/privacy">{t("common.links.privacy")}</Link>
			</span>
		</div>
	);
}
