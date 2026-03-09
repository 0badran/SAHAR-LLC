import { TabletSmartphoneIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import AppStore from "../icons/AppStore";
import GoogleStore from "../icons/GoogleStore";
import ImageFallback from "../shared/ImageFallback";
import SectionLabel from "../shared/SectionLabel";
import { Button } from "../ui/button";
import { Link } from "react-router";
import useSetting from "@/hooks/use-setting";

export default function Mobile() {
	const { t } = useTranslation();
	const { setting } = useSetting();

	return (
		<section className="grid lg:grid-cols-2 gap-10 container">
			<div className="space-y-10">
				<SectionLabel
					text={t("mobile.label")}
					Icon={<TabletSmartphoneIcon size={15} />}
				/>
				{/* Titles */}
				<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
					<span>{t("mobile.title.line1")}</span>
					<b className="text-secondary block font-extrabold mt-4">
						{t("mobile.title.emphasis")}
					</b>
				</h2>
				{/* Desc */}
				<p className="font-light text-black text-lg/10">
					{t("mobile.description")}
				</p>

				{/* Actions */}
				<div className="flex sm:flex-row flex-col justify-center items-center gap-2">
					<Button
						variant={"secondary"}
						className="flex gap-2 w-40 sm:w-46 items-center h-14 rounded-[24px]"
						asChild
					>
						<Link to={setting?.google_play_link ?? "#"}>
							<div>
								<p className="text-[8px]">{t("common.downloadOn")}</p>
								<b className="text-sm md:text-xs lg:text-sm">
									{t("common.stores.google")}
								</b>
							</div>
							<GoogleStore />
						</Link>
					</Button>
					<Button asChild className="flex w-40 sm:w-46 gap-2 bg-black hover:bg-black/90 items-center h-14 rounded-[24px]">
						<Link to={setting?.apple_store_link ?? "#"}>
							<div>
								<p className="text-[8px]">{t("common.downloadOn")}</p>
								<b className="text-sm md:text-xs lg:text-sm">
									{t("common.stores.apple")}
								</b>
							</div>
							<AppStore className="text-white" />
						</Link>
					</Button>
				</div>
			</div>

			{/* Image */}
			<ImageFallback
				src="/images/mobile.webp"
				alt={t("mobile.imageAlt")}
				width={1040}
				height={665}
			/>
		</section>
	);
}
