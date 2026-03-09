import { cn } from "@/lib/utils";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "../ui/input-group";

export default function AppInput({
	Icon,
	bgWhite = false,
	className,
	value,
	onValueChange,
	...props
}: React.ComponentProps<"input"> & {
	Icon?: React.ReactNode;
	bgWhite?: boolean;
	value?: string;
	onValueChange?: (value: string) => void;
}) {
	return (
		<InputGroup
			className={`sm:h-13 rounded-full border-none overflow-hidden ${bgWhite ? "bg-white" : "bg-background-cu"}`}
		>
			<InputGroupInput
				className={cn("placeholder:text-xs size-full", className)}
				value={value}
				onChange={(e) => onValueChange?.(e.target.value)}
				{...props}
			/>
			{Icon && (
				<InputGroupAddon>
					{Icon}
					<span className="text-black/10">|</span>
				</InputGroupAddon>
			)}
		</InputGroup>
	);
}
