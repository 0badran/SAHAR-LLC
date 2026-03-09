import Facebook from "@/components/icons/Facebook";
import Instagram from "@/components/icons/Instagram";
import Snapchat from "@/components/icons/Snapchat";
import Tiktok from "@/components/icons/Tiktok";
import Whatsapp from "@/components/icons/Whatsapp";
import X from "@/components/icons/X";
import fetchHelper from "@/helpers/fetch-helper";
import { useQuery } from "@tanstack/react-query";
import { createContext, useState } from "react";

interface SettingContextType {
	setting: SettingResponse | null;
	isLoading: boolean;
	socialMediaLinks: {
		id: number;
		name: string;
		url: string | undefined;
		Icon: React.ComponentType<{ size?: number }>;
	}[];
}
interface SettingResponse {
	app_title: string;
	app_logo: string;
	footer_text: string;
	about_us_title: string;
	about_us_description: string;
	about_us_first_image: string;
	email: string;
	whatsapp: string;
	tiktok: string;
	snapchat: string;
	instagram: string;
	facebook: string;
	x: string;
	meta_title: string | null;
	meta_description: string | null;
  address: string;
  apple_store_link: string | null;
  google_play_link: string | null;
}
const SettingContext = createContext<SettingContextType | null>(null);

export function SettingProvider({ children }: { children: React.ReactNode }) {
	const [setting, setSetting] = useState<SettingResponse | null>(null);
	const { isLoading } = useQuery({
		queryKey: ["/settings"],
		queryFn: async () => {
			try {
				const res = await fetchHelper<SettingResponse>({
					route: "/settings",
				});
				setSetting(res.data ?? null);
				return res;
			} catch (error) {
				console.error("Error fetching setting:", error);
				return error;
			}
		},
	});

	const socialMediaLinks = [
		{ id: 1, name: "facebook", url: setting?.facebook, Icon: Facebook },
		{ id: 2, name: "instagram", url: setting?.instagram, Icon: Instagram },
		{ id: 3, name: "tiktok", url: setting?.tiktok, Icon: Tiktok },
		{ id: 4, name: "x", url: setting?.x, Icon: X },
		{ id: 5, name: "whatsapp", url: setting?.whatsapp, Icon: Whatsapp },
		{ id: 6, name: "snapchat", url: setting?.snapchat, Icon: Snapchat },
	];

	return (
		<SettingContext.Provider value={{ setting, isLoading, socialMediaLinks }}>
			{children}
		</SettingContext.Provider>
	);
}

export default SettingContext;
