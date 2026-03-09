import { Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { toastError } from "@/helpers";
import { applyDir } from "@/i18n";

type LangToggleProps = {
	onLanguageChange?: (locale: string) => void;
};

export default function LangToggle({ onLanguageChange }: LangToggleProps) {
	const { i18n, t } = useTranslation();
	const [isPending, setIsPending] = useState(false);

	const toggleFn = async (locale: string) => {
		setIsPending(true);
		try {
			await i18n.changeLanguage(locale);
			applyDir(locale);
			localStorage.setItem("locale", locale);
			onLanguageChange?.(locale);
		} catch {
			toastError(t("errors.lang"));
		} finally {
			setIsPending(false);
		}
	};

	useEffect(
		() => applyDir(i18n.resolvedLanguage ?? i18n.language),
		// eslint-disable-next-line
		[],
	);

	return (
		<Select value={i18n.resolvedLanguage} onValueChange={toggleFn}>
			<SelectTrigger
				Icon={<Globe className="hover:text-accent-foreground h-4 w-4" />}
				disabled={isPending}
				className="bg-background hover:border-accent/30 hover:bg-accent hover:text-accent-foreground border border-black/30 shadow-xs"
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="en">English</SelectItem>
				<SelectItem value="ar">العربية</SelectItem>
			</SelectContent>
		</Select>
	);
}
