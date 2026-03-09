import i18n from "@/i18n";
import type { RequestAppInit, ResponseResult } from "@/types";

export default async function fetchHelper<T = unknown>({
	route,
	isFormData = false,
	// isDownload = false,
	tokenRequire = false,
	...props
}: RequestAppInit) {
	const URI = import.meta.env.VITE_API_URI + route;
	const headersInit: HeadersInit = {
		"Accept-Language": i18n.resolvedLanguage ?? i18n.language,
	};

	if (!isFormData) {
		headersInit["Accept"] = "application/json";
		headersInit["Content-Type"] = "application/json";
	}

	if (tokenRequire) {
		if (!window) throw new Error("Client side Error: No Window Found");
		const token = localStorage.getItem("token");
		headersInit["Authorization"] = `Bearer ${token}`;
	}

	const res = await fetch(URI, {
		headers: {
			...headersInit,
			...props.headers,
		},
		...props,
	});

	if (!res.ok) {
		const errorData: ResponseResult<T> = await res.json();
		errorData.code = res.status;
		throw errorData;
	}

	// // Handle file download
	// if (isDownload) {
	// 	const blob = await res.blob();
	// 	const url = window.URL.createObjectURL(blob);
	// 	const a = document.createElement("a");
	// 	a.href = url;
	// 	a.download = blob.type;
	// 	document.body.appendChild(a);
	// 	a.click();

	// 	a.remove();
	// 	window.URL.revokeObjectURL(url);
	// 	return blob;
	// }

	const data: ResponseResult<T> = await res.json();
	data.code = res.status;
	return data;
}
