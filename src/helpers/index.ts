import { toast } from "sonner";
import i18n from "@/i18n";

export const inputErrorStyles = "text-destructive text-xs mt-1";
export const OMAN_DEFAULT_MAP_QUERY = "23.5880,58.3829";

type GoogleMapEmbedOptions = {
	query?: string | null;
	language?: string;
	zoom?: number;
	fallbackQuery?: string;
};

export const buildGoogleMapEmbedUrl = ({
	query,
	language = "ar",
	zoom = 13,
	fallbackQuery = OMAN_DEFAULT_MAP_QUERY,
}: GoogleMapEmbedOptions): string => {
	const normalizedQuery = query?.trim();
	const effectiveQuery = normalizedQuery || fallbackQuery;

	return `https://www.google.com/maps?q=${encodeURIComponent(effectiveQuery)}&hl=${language}&z=${zoom}&output=embed`;
};

export function objectToFormData(obj: Record<string, any>): FormData {
	const formData = new FormData();
	Object.entries(obj).forEach(([key, value]) => {
		if (value === null || value === undefined) return;

		formData.append(key, value);
	});

	return formData;
}

export const parseSizeToMl = (value: string): number | null => {
	const normalized = value.trim().toLowerCase().replace(",", ".");
	const numericMatch = normalized.match(/(\d+(\.\d+)?)/);
	if (!numericMatch) return null;

	const amount = Number(numericMatch[1]);
	if (Number.isNaN(amount)) return null;

	if (normalized.includes("l") && !normalized.includes("ml")) {
		return Math.round(amount * 1000);
	}

	return Math.round(amount);
};

export const normalizeSizeValue = (value: string): string => {
	const mlValue = parseSizeToMl(value);
	if (mlValue === null) {
		return value.trim().toLowerCase();
	}

	return String(mlValue);
};

export const formatSizeLabel = (value: string): string => {
	const mlValue = parseSizeToMl(value);
	if (mlValue === null) {
		return value;
	}

	const literUnit = i18n.t("common.units.liter");
	const milliliterUnit = i18n.t("common.units.milliliter");

	if (mlValue >= 1000) {
		const litersValue = mlValue / 1000;
		const formattedLiters = Number.isInteger(litersValue)
			? String(litersValue)
			: litersValue.toFixed(2).replace(/\.0+$|0+$/, "");

		return `${formattedLiters} ${literUnit}`;
	}

	return `${mlValue} ${milliliterUnit}`;
};

export const toastSuccess = (message: string) =>
	toast.success(message, {
		style: {
			backgroundColor: "#56AEBF",
			color: "#fff",
			border: "none",
		},
	});

export const toastError = (message: string) =>
	toast.error(message, {
		style: {
			backgroundColor: "#FF3C3F",
			color: "#fff",
			border: "none",
		},
	});

export const stripHtmlTags = (html: string) =>
	html
		.replace(/<[^>]*>/g, " ")
		.replace(/&(?:[a-zA-Z][a-zA-Z0-9]+|#\d+|#x[0-9a-fA-F]+);/g, " ")
		.replace(/\s+/g, " ")
		.trim();
