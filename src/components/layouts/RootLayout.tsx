import { useEffect } from "react";
import { DirectionProvider } from "../ui/direction";
import { TooltipProvider } from "../ui/tooltip";
import { SettingProvider } from "@/contexts/SettingContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import ScrollToTop from "../shared/ScrollToTop";
import { Toaster } from "../ui/sonner";
import { Outlet } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import useSetting from "@/hooks/use-setting";
import { Helmet } from "react-helmet-async";

export default function RootLayout() {
	const { i18n } = useTranslation();
	const lang = i18n.resolvedLanguage || i18n.language;
	const qc = useQueryClient();

	useEffect(() => {
		if (!lang) return;
		qc.invalidateQueries();
	}, [qc, lang]);

	return (
		<DirectionProvider dir={i18n.dir()}>
			<TooltipProvider>
				<SettingProvider>
					<AuthProvider>
						<CartProvider>
							<AppTitle />
							<Outlet key={lang} />
						</CartProvider>
					</AuthProvider>
				</SettingProvider>
			</TooltipProvider>
			<Toaster richColors />
			<ScrollToTop />
		</DirectionProvider>
	);
}

function AppTitle() {
	const { setting } = useSetting();
	return (
		<Helmet>
			<title>{setting?.app_title}</title>
		</Helmet>
	);
}
