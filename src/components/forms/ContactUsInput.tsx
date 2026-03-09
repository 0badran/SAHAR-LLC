import { cn } from "@/lib/utils";

export default function ContactUsInput({
	Icon,
	...props
}: React.ComponentProps<"input"> & { Icon?: React.ReactNode }) {
	return (
		<div className="relative w-full">
			<input
				className={cn(
					"border-b pb-3 rounded-none shadow-none w-full outline-none focus:border-primary",
					props.className,
				)}
				{...props}
			/>

			{Icon && (
				<div className="absolute end-1 top-1/2 transform -translate-y-1/2">
					{Icon}
				</div>
			)}
		</div>
	);
}
