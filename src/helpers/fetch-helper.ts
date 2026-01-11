import type { RequestAppInit, ResponseResult } from "@/types";

async function fetchHelper<T = unknown>({
	route,
	isFormData = false,
	isDownload = false,
	isToken = false,
	...props
}: RequestAppInit) {
	const URI = import.meta.env.VITE_API_URI + route;
	const headersInit: HeadersInit = {};

	if (!isFormData) {
		headersInit["Accept"] = "application/json";
		headersInit["Content-Type"] = "application/json";
	}

	if (isToken) {
		if (!window) throw new Error("Client side Error: No Window Found");
		// const token = getToken();
		// headersInit["Authorization"] = `Bearer ${token}`;
	}

	const res = await fetch(URI, {
		headers: {
			...headersInit,
			...props.headers,
		},
		...props,
	});

	if (!res.ok) {
		const errorData = await res.json();
		throw errorData;
	}

	// Handle file download
	if (isDownload) {
		const blob = await res.blob();
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = blob.type;
		document.body.appendChild(a);
		a.click();

		a.remove();
		window.URL.revokeObjectURL(url);
		return blob;
	}

	const data: ResponseResult<T> = await res.json();
	return data;
}

export default fetchHelper;
