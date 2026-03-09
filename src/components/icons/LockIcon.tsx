import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export default function LockIcon({ size = 16, ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<path
				d="M11.75 4.75C11.75 2.54086 9.9591 0.75 7.75 0.75C5.54086 0.75 3.75 2.54086 3.75 4.75V8.1798M3.75 8.1798C1.52744 8.8452 0.75 10.3604 0.75 13.25C0.75 17.4559 2.39706 18.75 7.75 18.75C13.1029 18.75 14.75 17.4559 14.75 13.25C14.75 10.3604 13.9726 8.8452 11.75 8.1798C10.7376 7.8768 9.4253 7.75 7.75 7.75C6.0747 7.75 4.76243 7.8768 3.75 8.1798Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
