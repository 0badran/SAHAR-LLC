import { HandshakeIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import SectionLabel from "../shared/SectionLabel";
import { Card } from "../ui/card";
import ImageFallback from "../shared/ImageFallback";
const parteners = [
	{ image: "/rzaz.svg", color: "#52A1FF1A", title: "" },
	{ image: "/barad.svg", color: "#2C6C8D1A", title: "" },
];
// /images/placeholder
export default function Parteners() {
	const { t } = useTranslation();

	return (
		<section className="container grid lg:grid-cols-[1.2fr_0.8fr] gap-10">
			<div className="grid sm:grid-cols-2 gap-6">
				{parteners.map((item, index) => (
					<Card
						key={index}
						style={{ background: item.color, borderColor: item.color }}
						className="w-full rounded-[80px] border flex items-center justify-center"
					>
						<ImageFallback
							src={`/images/placeholder/${item.image}`}
							alt={item.title}
							width={260}
							height={260}
							className="size-60"
						/>
					</Card>
				))}
			</div>

			<div className="gap-6 flex flex-col">
				<SectionLabel
					text={t("partners.label")}
					Icon={<HandshakeIcon size={15} />}
				/>

				<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
					{t("partners.title.line1")}
					<b className="text-secondary block mt-3 font-extrabold">
						{t("partners.title.emphasis")}
					</b>
				</h2>

				<p className="text-black text-lg/10 text-justify mt-auto">
					{t("partners.description")}
				</p>
			</div>
		</section>
	);
}
