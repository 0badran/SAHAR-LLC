import { toast } from "sonner";

export const toastSuccess = (message: string) => toast.success(message);
export const toastError = (message: string) =>
	toast.error(message, {
		style: {
			backgroundColor: "#f00",
			color: "#fff",
		},
	});

export function objectToFormData(obj: Record<string, any>): FormData {
	const formData = new FormData();
	Object.entries(obj).forEach(([key, value]) => {
		if (value === null || value === undefined) return;

		// Files are always arrays
		if (
			Array.isArray(value) &&
			value.every((v) => v instanceof File || v instanceof Blob)
		) {
			value.forEach((file) => {
				formData.append(key, file);
			});
			return;
		}

		// Normal arrays (numbers, strings)
		if (Array.isArray(value)) {
			value.forEach((item, index) => {
				formData.append(`${key}[${index}]`, String(item));
			});
			return;
		}

		// Nested object
		if (typeof value === "object") {
			Object.entries(value).forEach(([subKey, subValue]) => {
				if (subValue !== null && subValue !== undefined) {
					formData.append(`${key}[${subKey}]`, String(subValue));
				}
			});
			return;
		}

		// Primitive values
		formData.append(key, String(value));
	});

	return formData;
}