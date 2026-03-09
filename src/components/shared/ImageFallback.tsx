import { useState, type ImgHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";

export default function ImageFallback({
	...props
}: ImgHTMLAttributes<HTMLImageElement>) {
	const { t } = useTranslation();
	const [url, setUrl] = useState(props.src ?? "/images/logo.svg");

	return (
		<img
			{...props}
			loading="lazy"
			src={url}
			alt={props.alt ?? t("common.fallbackImageAlt")}
			onError={() => setUrl("/images/logo.svg")}
		/>
	);
}
