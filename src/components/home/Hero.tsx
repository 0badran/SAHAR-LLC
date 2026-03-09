import useSetting from "@/hooks/use-setting";
import { cn } from "@/lib/utils";
import type { HomeResponse } from "@/pages/home/types";
import {
	ArrowUpLeftIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	CircleCheckBigIcon,
	CircleDotIcon,
	ShieldCheckIcon,
	ShoppingBasketIcon,
	TruckIcon,
} from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import AppStore from "../icons/AppStore";
import GoogleStore from "../icons/GoogleStore";
import WaterDrop from "../icons/WaterDrop";
import Whatsapp from "../icons/Whatsapp";
import ImageFallback from "../shared/ImageFallback";
import Overlay from "../shared/Overlay";
import { Button } from "../ui/button";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	type CarouselApi,
} from "../ui/carousel";

export default function Hero({
	sliders,
}: {
	sliders?: HomeResponse["sliders"];
}) {
	const { t } = useTranslation();
	const [api, setApi] = useState<CarouselApi>();
	const [currentSlide, setCurrentSlide] = useState<number>(0);
	const [slides, setSlides] = useState<number>(0);
	const { setting } = useSetting();

	const shoppingSteps = [
		{
			title: t("hero.steps.fast.title"),
			label: t("hero.steps.fast.label"),
			Icon: TruckIcon,
		},
		{
			title: t("hero.steps.quality.title"),
			label: t("hero.steps.quality.label"),
			Icon: ShieldCheckIcon,
		},
		{
			title: t("hero.steps.trust.title"),
			label: t("hero.steps.trust.label"),
			Icon: CircleCheckBigIcon,
		},
	];

	const actionSafe = useEffectEvent(() => {
		if (!api) return;

		setSlides(api.scrollSnapList().length - 1);
		setCurrentSlide(api.selectedScrollSnap());
		api.on("select", () => {
			setCurrentSlide(api.selectedScrollSnap());
		});
	});

	useEffect(() => actionSafe(), [api]);
	if (!sliders || sliders.length === 0) return null;

	return (
		<section className="grid lg:grid-cols-2 gap-10 container">
			{/* Label */}
			<div className="space-y-10">
				<div className="bg-accent/10 max-w-xs font-bold text-xs text-accent p-2.5 rounded-4xl flex gap-1 justify-between items-center">
					<CircleDotIcon className="text-white fill-accent" />

					<span className="text-nowrap">{t("hero.label")}</span>

					<WaterDrop className="text-accent" />
				</div>

				{/* Titles */}
				<h1 className="text-xl sm:text-2xl lg:text-5xl font-medium">
					{t("hero.title.line1")}
				</h1>
				<h1 className="text-xl sm:text-2xl lg:text-5xl">
					<span className="text-secondary font-extrabold">
						{t("hero.title.emphasis")}
					</span>{" "}
					{t("hero.title.line2")}
				</h1>
				{/* Desc */}
				<p className="font-light text-black text-lg/10">
					{t("hero.description")}
				</p>
				{/* Actions */}
				<Button
					asChild
					className="justify-between items-center w-full rounded-[24px]"
				>
					<Link to="/products">
						<div className="flex items-center gap-2">
							<ShoppingBasketIcon />
							<span>{t("hero.actions.shop")}</span>
						</div>
						<ArrowUpLeftIcon className="ltr:rotate-90" />
					</Link>
				</Button>

				{/* Shopping Steps */}
				<div className="grid sm:grid-cols-3 divide-x gap-3">
					{shoppingSteps.map((item, i) => (
						<div
							key={i}
							className="flex items-center gap-2 max-sm:bg-gray/10 max-sm:p-3 max-sm:rounded-lg"
						>
							<div className="size-13 bg-secondary/10 rounded-full flex items-center justify-center">
								<item.Icon size={24} />
							</div>

							<div className="flex flex-col justify-between gap-2">
								<span className="font-bold text-sm">{item.title}</span>
								<span className="text-gray font-light text-xs">
									{item.label}
								</span>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Carousel */}
			<div className="flex flex-col sm:flex-row gap-2">
				<Carousel
					setApi={setApi}
					className="h-full max-h-179.25 flex-1 overflow-hidden rounded-4xl relative"
				>
					<CarouselContent className="h-full">
						{sliders.map((slider) => (
							<CarouselItem key={slider.id}>
								<Overlay>
									<ImageFallback
										src={slider.image}
										alt={slider.title}
										className="h-full"
									/>
								</Overlay>
							</CarouselItem>
						))}
					</CarouselContent>
					<div className="absolute inset-x-10 items-center flex justify-between bottom-5">
						<div className="*:size-10 sm:*:size-13 *:rtl:rotate-180 *:rounded-full flex items-center gap-3 *:text-white *:static *:bg-white/35 *:hover:bg-white/30">
							<Button
								disabled={currentSlide <= 0}
								data-slot="btn prev"
								onClick={() => api?.scrollPrev()}
							>
								<ChevronLeftIcon />
							</Button>
							<Button
								disabled={currentSlide >= slides}
								data-slot="btn next"
								onClick={() => api?.scrollNext()}
							>
								<ChevronRightIcon />
							</Button>
						</div>
						<div className="flex items-center gap-2 sm:gap-4">
							{api?.scrollSnapList().map((_, i) => (
								<div
									key={i}
									onClick={() => api?.scrollTo(i)}
									className={cn(
										"rounded w-8 sm:w-13 h-2",
										i === currentSlide ? "bg-white" : "bg-gray/50",
									)}
								/>
							))}
						</div>
					</div>
				</Carousel>
				<div className="self-start *:size-12 transition-transform *:hover:scale-110 flex sm:flex-col gap-3">
					<Button
						asChild
						className="rounded-full border bg-background-cu hover:bg-background-cu"
						size={"icon-lg"}
					>
						<Link to={setting?.apple_store_link ?? "#"}>
							<AppStore className="text-black" />
						</Link>
					</Button>
					<Button
						size={"icon-lg"}
						asChild
						className="rounded-full border bg-background-cu hover:bg-background-cu"
					>
						<Link to={setting?.google_play_link ?? "#"}>
							<GoogleStore />
						</Link>
					</Button>
					<Button
						size={"icon-lg"}
						asChild
						className="rounded-full border text-green-500 border-green-500 bg-green-100 hover:bg-green-100"
					>
						<Link
							to={setting?.whatsapp ? `https://wa.me/${setting.whatsapp}` : "#"}
						>
							<Whatsapp />
						</Link>
					</Button>
				</div>
			</div>
		</section>
	);
}
