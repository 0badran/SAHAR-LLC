import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export default function Tiktok({ size = 16, ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 17 17"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<path
				d="M11.8557 0H9.04687V11.3526C9.04687 12.7053 7.96658 13.8164 6.62219 13.8164C5.27779 13.8164 4.19748 12.7053 4.19748 11.3526C4.19748 10.0242 5.25379 8.93718 6.55018 8.88889V6.03866C3.69334 6.08694 1.38867 8.42995 1.38867 11.3526C1.38867 14.2995 3.74135 16.6667 6.64621 16.6667C9.55101 16.6667 11.9037 14.2754 11.9037 11.3526V5.53139C12.96 6.30435 14.2564 6.76329 15.6248 6.78745V3.9372C13.5122 3.86474 11.8557 2.1256 11.8557 0Z"
				fill="currentColor"
			/>
		</svg>
	);
}
