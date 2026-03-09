import useSetting from "@/hooks/use-setting";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import AppStore from "../icons/AppStore";
import GoogleStore from "../icons/GoogleStore";
import { Button } from "../ui/button";
import Logo from "./Logo";

export default function Footer() {
	const { t } = useTranslation();
	const year = new Date().getFullYear();
	const { socialMediaLinks, setting, isLoading } = useSetting();

	const links = [
		{
			title: t("footer.titles.quickLinks"),
			items: [
				{ label: t("nav.home"), link: "/" },
				{ label: t("nav.products"), link: "/products" },
				{ label: t("nav.about"), link: "/about" },
				{ label: t("nav.blog"), link: "/blogs" },
			],
		},
		{
			title: t("footer.titles.help"),
			items: [
				{ label: t("nav.faq"), link: "/faq" },
				{ label: t("nav.contact"), link: "/contact" },
			],
		},
		{
			title: t("footer.titles.contact"),
			items: [
				{ label: setting?.email, link: `mailto:${setting?.email}` },
				{
					label: setting?.whatsapp,
					link: `https://wa.me/${setting?.whatsapp}`,
				},
			],
		},
	];

	if (isLoading) return null;

	return (
		<footer className="container">
			<div className="grid grid-cols-1 gap-10 border-t border-b py-10 md:grid-cols-12 md:justify-items-center">
				<div className="space-y-3 min-w-0 md:col-span-3">
					<Logo />

					<p className="font-light text-xl text-gray md:text-lg lg:text-xl wrap-break-word">
						{setting?.footer_text}
					</p>

					<b className="block font-extrabold text-lg md:text-base lg:text-lg">
						{t("footer.followUs")}
					</b>

					<div className="flex flex-wrap items-center gap-2">
						{socialMediaLinks.map(
							(item) =>
								item.url && (
									<Link
										key={item.id}
										to={item.url}
										className="flex text-white *:size-5 hover:scale-110 transition-transform duration-300 items-center justify-center size-10 rounded-full bg-accent"
									>
										<item.Icon />
									</Link>
								),
						)}
					</div>
				</div>
				{links.map((link, i) => (
					<div key={i} className="space-y-5 min-w-0 md:col-span-2">
						<div>
							<p className="font-medium text-xl md:text-lg lg:text-xl">
								{link.title}
							</p>
							<p className="bg-primary h-1 w-10 rounded-xl mt-2" />
						</div>

						<div className="gap-y-4 flex flex-col">
							{link.items.map((item, i) => (
								<Link
									key={i}
									to={item.link}
									className="text-gray font-light md:text-sm lg:text-base wrap-break-word"
								>
									{item.label}
								</Link>
							))}
						</div>
					</div>
				))}
				<div className="flex flex-col items-center gap-5 min-w-0 md:col-span-3 md:items-end">
					<div>
						<p className="font-medium text-xl md:text-lg lg:text-xl">
							{t("footer.downloadNow")}
						</p>
						<p className="bg-primary h-1 w-10 rounded-xl mt-2" />
					</div>

					<p className="text-gray-500 text-sm text-right font-bold md:text-left md:text-xs lg:text-sm">
						{t("footer.storeLine")}
					</p>

					<div className="gap-y-5 flex flex-col">
						<Button
							variant={"secondary"}
							className="flex gap-2 w-full items-center rounded-[24px]"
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
						<Button
							asChild
							className="flex w-full lg:w-46 gap-2 bg-black hover:bg-black/90 items-center rounded-[24px]"
						>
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
			</div>

			<div className="my-12 flex flex-col gap-4 text-center font-bold text-sm text-gray md:flex-row md:items-center md:justify-between md:text-left md:text-xs lg:text-sm">
				<span>{t("footer.copyright", { year })}</span>
				<span className="flex items-center justify-center gap-2 md:justify-end">
					<Link to="/terms">{t("common.links.terms")}</Link>
					<span aria-hidden>·</span>
					<Link to="/privacy">{t("common.links.privacy")}</Link>
				</span>
			</div>
		</footer>
	);
}
