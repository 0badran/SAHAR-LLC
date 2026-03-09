import { countries } from "@/data";
import { ChevronDownIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { useState } from "react";

export default function AppMobileInput({
	value,
	onValueChange,
	withoutLabel = false,
	onCountryChange,
	...props
}: React.ComponentProps<"input"> & {
	value?: string;
	onValueChange?: (value: string) => void;
	withoutLabel?: boolean;
	onCountryChange?: (code: string) => void;
}) {
	const [_values] = useState({ mobile: "", code: "OM" });
	const { i18n, t } = useTranslation();
	const country = countries.find((c) => c.code === _values.code);
	const countryName = country?.name[i18n.language as "ar" | "en"];

	return (
		<div className="space-y-3">
			{!withoutLabel && (
				<Label htmlFor="mobile">
					{t("form.labels.mobile")}
					<span className="text-destructive">*</span>
				</Label>
			)}
			<div className="relative">
				<div className="absolute inset-y-0 flex items-center">
					<Select
						value={_values.code}
						onValueChange={(v) => {
							onCountryChange?.(v);
						}}
					>
						<SelectTrigger
							disabled
							title={t("form.hints.onlyOmanNumbers")}
							Icon={<ChevronDownIcon className="size-4 text-primary" />}
							className="w-fit border-none bg-transparent focus-visible:ring-0 shadow-none disabled:cursor-default"
						>
							<SelectValue className="flex items-center active:ring-0">
								<img
									src={`https://country-code-au6g.vercel.app/${country?.image}`}
									alt={countryName}
									loading="lazy"
									width={18}
									height={18}
									className="size-6"
								/>
								<span className="text-primary font-extrabold">
									{country?.dial_code}
								</span>
							</SelectValue>
						</SelectTrigger>
						<SelectContent>
							{countries.map((country) => (
								<SelectItem key={country.code} value={country.code}>
									{country.name[i18n.language as "ar" | "en"]} (
									{country.dial_code})
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<span className="text-black/10">|</span>
				</div>
				<Input
					dir={i18n.dir()}
					id="mobile"
					inputMode="tel"
					className="sm:h-13 rounded-full border-none placeholder:text-xs bg-background-cu ps-32"
					placeholder="5x xxx xx xx"
					type="tel"
					value={value}
					onChange={(e) => onValueChange?.(e.target.value)}
					{...props}
				/>
			</div>
		</div>
	);
}
