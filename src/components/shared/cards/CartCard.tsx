import ImageFallback from "@/components/shared/ImageFallback";
import useCart from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types";
import { MinusIcon, PlusIcon, Trash2, XIcon } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "../../ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type CartCardProps = {
	item: CartItem;
};

const PendingIcon = () => (
	<Skeleton className="size-3.5 bg-black/10 rounded-full" />
);
export default function CartCard({ item }: CartCardProps) {
	const { updateCart, updateCartPending } = useCart();
	const [type, setType] = useState<"increase" | "decrease" | "remove" | null>(
		null,
	);
	const product = item.product;
	const buttonClass =
		"inline-flex cursor-pointer items-center justify-center bg-background-cu hover:bg-background-cu/80 p-0 shrink-0 size-8 rounded-full";

	return (
		<Card className="border border-black/5 rounded-4xl p-5 flex flex-col sm:flex-row gap-6 items-center justify-between">
			<CardContent className="flex items-center gap-4 w-full px-2">
				<div className="size-35 lg:size-50 rounded-3xl bg-background-cu flex items-center justify-center">
					<ImageFallback
						src={product.image}
						alt={product.name}
						width={80}
						height={80}
						className="object-contain"
					/>
				</div>
				<div className="space-y-2">
					<p className="text-gray text-xs">{""}</p>
					<h3 className="text-lg font-bold text-primary">{product.name}</h3>
					<div className="flex items-center gap-2 text-sm font-bold">
						<span className="text-accent">{item.price}</span>
					</div>
				</div>
			</CardContent>

			<div className="space-y-5">
				<button className="ms-auto block" disabled={updateCartPending}>
					<XIcon
						size={16}
						onClick={() => {
							setType("remove");
							updateCart({ cartItem: item, type: "remove" });
						}}
						className={cn(
							"text-destructive transition-all duration-300 hover:scale-115 stroke-2 hover:opacity-70 cursor-pointer",
							updateCartPending && type === "remove" && "animate-spin",
						)}
					/>
				</button>

				<div className="flex items-center gap-2">
					<button
						onClick={() => {
							setType("increase");
							updateCart({ cartItem: item, type: "increase" });
						}}
						disabled={updateCartPending}
						className={
							buttonClass +
							" text-accent transition-all duration-300 hover:scale-115"
						}
					>
						{updateCartPending && type === "increase" ? (
							<PendingIcon />
						) : (
							<PlusIcon size={14} />
						)}
					</button>
					<span className="text-xs font-medium">
						{String(item.quantity).padStart(2, "0")}
					</span>
					<button
						onClick={() => {
							setType("decrease");
							updateCart({ cartItem: item, type: "decrease" });
						}}
						disabled={updateCartPending}
						className={
							buttonClass +
							" text-gray transition-all duration-300 hover:scale-115"
						}
					>
						{updateCartPending && type === "decrease" ? (
							<PendingIcon />
						) : item.quantity === 1 ? (
							<Trash2 className="text-destructive stroke-1" size={14} />
						) : (
							<MinusIcon size={14} />
						)}
					</button>
				</div>
			</div>
		</Card>
	);
}
