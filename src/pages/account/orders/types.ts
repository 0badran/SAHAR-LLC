// @ts-expect-error - for t function
export enum OrderStatus {
	pending = "pending",
	in_the_way = "in_the_way",
	delivered = "delivered",
	canceled = "canceled",
	in_progress = "in_progress",
	on_request = "on_request",
}

export interface Order {
	id: number;
	status: OrderStatus;
	order_status_value: string;
	total: string;
	items_summary: string;
	image: string;
	created_at: string;
}
