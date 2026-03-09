import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export default function X({ size = 16, ...props }: IconProps) {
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
				d="M12.7265 1.32227H15.0692L9.95108 7.17191L15.9721 15.132H11.2577L7.56519 10.3042L3.34013 15.132H0.996025L6.47033 8.87511L0.694336 1.32227H5.52844L8.86614 5.735L12.7265 1.32227ZM11.9043 13.7298H13.2024L4.82308 2.65083H3.43007L11.9043 13.7298Z"
				fill="currentColor"
			/>
		</svg>
	);
}
