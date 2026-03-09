import { SparklesIcon, StarIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import ImageFallback from "../shared/ImageFallback";
import SectionLabel from "../shared/SectionLabel";
import { Card, CardContent } from "../ui/card";
import { Carousel, CarouselContent, CarouselItem } from "../ui/carousel";

export default function Reviews() {
	const { t } = useTranslation();

	return (
		<section className="bg-accent/20 py-10">
			<div className="container space-y-10">
				<div className="flex items-center justify-between">
					<div className="space-y-6">
						<SectionLabel
							text={t("reviews.label")}
							Icon={<SparklesIcon size={15} />}
							white
						/>
						<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
							{t("reviews.title.line1")}{" "}
							<span className="text-secondary">
								{t("reviews.title.emphasis")}
							</span>{" "}
							{t("reviews.title.line2")}
						</h2>
						<p className="text-black text-lg/10 text-justify mt-auto">
							{t("reviews.description")}
						</p>
					</div>

					{/* Carousel buttons */}
					{/* ... */}
				</div>

				<Carousel>
					<CarouselContent>
						{Array.from({ length: 4 }).map((_, i) => (
							<CarouselItem key={i} className="md:basis-1/2 lg:basis-1/4">
								<Card>
									<CardContent className="flex flex-col gap-6">
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-1">
												<StarIcon
													size={13}
													className="text-yellow-500 fill-yellow-500"
												/>
												<span>5.0</span>
											</div>
											<span className="text-accent text-4xl italic">"</span>
										</div>

										<p className="text-lg/8 font-light text-justify">
											{t("reviews.sample")}
										</p>

										<ImageFallback
											src="/images/placeholder/person.jpg"
											alt={t("reviews.reviewerAlt")}
											width={30}
											height={30}
											className="size-8 rounded-full"
										/>
									</CardContent>
								</Card>
							</CarouselItem>
						))}
					</CarouselContent>
				</Carousel>
			</div>
		</section>
	);
}
