import TargetIcon from "@/components/icons/TargetIcon";
import WaterDrop from "@/components/icons/WaterDrop";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import ImageFallback from "../ImageFallback";
import { OrderStatus, type Order } from "@/pages/account/orders/types";

interface OrderCardProps {
	order: Order;
	status?: OrderStatus;
	onReorder?: (orderId: number) => void;
	isReordering?: boolean;
}

export default function OrderCard({
	order,
	status = OrderStatus.in_progress,
	onReorder,
	isReordering = false,
}: OrderCardProps) {
	const { t } = useTranslation();

	return (
		<Card>
			<div className="flex items-center gap-2 px-2.75 py-3 sm:px-3.75 sm:py-5.75">
				<div className="flex justify-center items-center bg-background-cu shrink-0 size-19 sm:size-25 rounded-4xl">
					<ImageFallback
						src={order.image}
						alt="Product Image"
						width={100}
						height={100}
						className="w-9.5 h-14"
					/>
				</div>
				<div className="flex-1 flex flex-col gap-4">
					{/* Product Details */}
					<div className="flex items-center justify-between text-gray gap-2">
						<div className="space-y-1.25">
							<WaterDrop className="inline-block me-1" />
							<span className="text-xs font-medium">{order.total}</span>
							<h2 className="text-primary font-bold text-sm">
								{order.items_summary}
							</h2>
						</div>
						<div className="text-end space-y-1">
							<p className="text-xs font-semibold">#{order.id}</p>
							<p className="text-[10px] font-light">{order.created_at}</p>
						</div>
					</div>

					{/* Actions */}
					<div
						className={cn(
							"grid sm:grid-cols-2 gap-2 *:rounded-full sm:items-center",
							status === OrderStatus.canceled && "sm:grid-cols-1",
						)}
					>
						{status === OrderStatus.in_progress ? (
							<Button variant="default" asChild>
								<Link to={`/account/orders/${order.id}`}>
									<TargetIcon /> {t("account.orders.card.trackOrder")}
								</Link>
							</Button>
						) : status === OrderStatus.delivered ? (
							<Button
								variant="default"
								disabled={isReordering}
								onClick={() => onReorder?.(order.id)}
							>
								{t("account.orders.card.reorder")} {isReordering && "..."}
							</Button>
						) : (
							<Button
								variant="destructive"
								className="w-full bg-destructive/10 text-destructive hover:bg-destructive/20"
								disabled
							>
								{order.order_status_value}
							</Button>
						)}
						{status !== OrderStatus.canceled && (
							<Button
								className={cn(
									"bg-accent/10 text-secondary hover:bg-accent/20",
									status === OrderStatus.delivered &&
										"bg-[#008B001A] text-[#008B00] hover:bg-[#008B0020]",
								)}
							>
								{order.order_status_value}
							</Button>
						)}
					</div>
				</div>
			</div>
		</Card>
	);
}
