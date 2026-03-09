import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export default function MailIcon({ size = 16, ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={(size * 19) / 23}
			viewBox="0 0 23 19"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<path
				d="M8.43188 18.03H18.0319C19.0503 18.03 20.0271 17.6253 20.7472 16.9053C21.4673 16.1851 21.8719 15.2085 21.8719 14.19V4.59C21.8719 3.57157 21.4673 2.59479 20.7472 1.87465C20.0271 1.15452 19.0503 0.75 18.0319 0.75H6.51187C5.49344 0.75 4.51672 1.15452 3.79658 1.87465C3.07644 2.59479 2.67188 3.57157 2.67188 4.59V9.38999"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M0.75 15.15H10.35"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M0.75 12.27H4.59"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M21.1011 2.6987C15.7155 12.9131 8.80357 12.9035 3.41797 2.6987"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
