import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export default function Facebook({ size = 16, ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 17 17"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<g clipPath="url(#clip0_559_114)">
				<path
					d="M8.33333 0C3.731 0 0 3.731 0 8.33333C0 12.2413 2.69067 15.5207 6.32033 16.4213V10.88H4.602V8.33333H6.32033V7.236C6.32033 4.39967 7.604 3.085 10.3887 3.085C10.9167 3.085 11.8277 3.18867 12.2003 3.292V5.60033C12.0037 5.57967 11.662 5.56933 11.2377 5.56933C9.87133 5.56933 9.34333 6.087 9.34333 7.43267V8.33333H12.0653L11.5977 10.88H9.34333V16.6057C13.4697 16.1073 16.667 12.594 16.667 8.33333C16.6667 3.731 12.9357 0 8.33333 0Z"
					fill="currentColor"
				/>
			</g>
			<defs>
				<clipPath id="clip0_559_114">
					<rect width="16.6667" height="16.6667" fill="currentColor" />
				</clipPath>
			</defs>
		</svg>
	);
}
