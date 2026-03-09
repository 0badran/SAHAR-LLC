import fetchHelper from "@/helpers/fetch-helper";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
	ChevronLeftIcon,
	MessageCircleQuestionMarkIcon,
	MinusCircleIcon,
	PlusCircleIcon,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ShowMore from "../shared/buttons/ShowMore";
import SectionLabel from "../shared/SectionLabel";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "../ui/accordion";
import { Skeleton } from "../ui/skeleton";

type FaqItem = {
	value: string;
	trigger: string;
	content: string;
};

type ApiFaqItem = {
	id: number;
	question: string;
	answer: string;
	order?: number;
};

type FaqMode = "section" | "page";

type FAQProps = {
	className?: string;
	mode?: FaqMode;
};

export default function FAQ({ className, mode = "page" }: FAQProps) {
	const { t } = useTranslation();
	const [itemSelected, setItemSelected] = useState<string>("");
	const isSectionMode = mode === "section";

	const faqsApi = useQuery({
		queryKey: ["/faqs"],
		queryFn: () =>
			fetchHelper<ApiFaqItem[]>({
				route: "/faqs",
			}),
	});

	const items: FaqItem[] =
		faqsApi.data?.data?.map((item) => ({
			value: String(item.id),
			trigger: item.question,
			content: item.answer,
		})) ?? [];
	const visibleItems = isSectionMode ? items.slice(0, 5) : items;
	const shouldShowMore = isSectionMode && items.length > 5;
	const Wrapper = isSectionMode ? "section" : "div";

	return (
		<Wrapper
			className={cn("space-y-10 ", isSectionMode && "container", className)}
		>
			<div className="space-y-6 text-center">
				<SectionLabel
					text={t("faq.label")}
					Icon={<MessageCircleQuestionMarkIcon size={15} />}
					center
				/>

				<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
					{t("faq.title.line1")}{" "}
					<b className="font-extrabold">{t("faq.title.emphasis")}</b>
				</h2>

				<p className="font-light text-black text-lg/10">
					{t("common.businessSolutions")}
				</p>
			</div>

			{faqsApi.isLoading ? (
				<div className="max-w-2xl mx-auto space-y-4">
					{Array.from({ length: 5 }).map((_, idx) => (
						<div
							className="border-0 px-3 py-5 bg-background-cu rounded-4xl flex items-center justify-between gap-4"
							key={idx}
						>
							<div className="flex items-center gap-2 flex-1">
								<Skeleton className="size-6 rounded-full" />
								<Skeleton className="h-5 w-full max-w-96" />
							</div>
							<Skeleton className="size-12 rounded-full" />
						</div>
					))}
				</div>
			) : (
				<div className="space-y-6">
					<Accordion
						type="single"
						collapsible
						className="max-w-2xl mx-auto space-y-4"
						onValueChange={setItemSelected}
						value={itemSelected}
					>
						{visibleItems.map((item) => (
							<AccordionItem
								className={cn(
									"border-0 px-3 bg-background-cu rounded-4xl",
									itemSelected === item.value && "bg-accent/10",
								)}
								key={item.value}
								value={item.value}
							>
								<AccordionTrigger
									withIcon={false}
									className="hover:no-underline hover:cursor-pointer items-center data-[state=open]:text-secondary data-[state=open]:font-extrabold data-[state=open]:text-lg"
								>
									<div className="flex items-center gap-2">
										{itemSelected === item.value ? (
											<MinusCircleIcon className="fill-secondary text-white" />
										) : (
											<PlusCircleIcon className="fill-gray text-background-cu" />
										)}
										{item.trigger}
									</div>
									<div
										className={cn(
											"bg-white size-12 flex justify-center items-center rounded-full",
											itemSelected === item.value && "bg-transparent",
										)}
									>
										<ChevronLeftIcon
											size={13}
											className={cn(
												"transition-transform duration-300",
												itemSelected === item.value && "-rotate-90",
											)}
										/>
									</div>
								</AccordionTrigger>
								<AccordionContent className="ms-7 text-gray leading-8">
									{item.content}
								</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>

					{shouldShowMore && (
						<div className="max-w-2xl mx-auto flex justify-center">
							<ShowMore to="/faq" />
						</div>
					)}
				</div>
			)}
		</Wrapper>
	);
}
