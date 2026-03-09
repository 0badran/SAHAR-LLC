import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import SearchDialog from "./SearchDialog";

export default function Header({
	children,
	text,
	showSearch = false,
}: {
	text?: string;
	children: ReactNode;
	showSearch?: boolean;
}) {
	const { t } = useTranslation();
	const content = text ?? t("header.notice");

	return (
		<header className="relative">
			<p className="w-full min-h-13 text-xs/13 text-center bg-accent text-white">
				{content}
			</p>
			{children}
			{showSearch && (
				<div className="absolute inset-x-2 bottom-8 z-20 sm:inset-x-auto sm:end-8 sm:w-full sm:max-w-sm">
					<SearchDialog />
				</div>
			)}
		</header>
	);
}
