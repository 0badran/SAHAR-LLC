import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import useAuth from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import type { CartItem } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useState } from "react";

interface CartContextType {
	cart: CartResponse | null;
	cartCount: number;
	addToCart: (item: DataSent) => void;
	applyCoupon: (code: string) => Promise<boolean>;
	updateCart: (params: {
		cartItem: CartItem;
		type?: "remove" | "increase" | "decrease";
		quantity?: number;
	}) => void;
	isLoading: boolean;
	addToCartPending: boolean;
	updateCartPending: boolean;
	applyCouponPending: boolean;
}

interface DataSent {
	product_id: number;
	quantity?: number;
	size_id?: number;
}

interface AppliedCoupon {
	id: number;
	code: string;
	type: "fixed" | "percent";
	discount: string;
}

interface CartResponse {
	address_id: number | null;
	items: CartItem[];
	applied_coupon: AppliedCoupon | null;
	subtotal: number;
	tax: number;
	coupon_discount: number;
	delivery_price: number;
	total: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
	const [cart, setCart] = useState<CartResponse | null>(null);
	const qc = useQueryClient();
	const { t } = useTranslation();
	const invalidateCart = () => qc.invalidateQueries({ queryKey: ["/cart"] });
	const { isAuthenticated } = useAuth();
	const cartCount =
		cart?.items.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

	const { isLoading } = useQuery({
		queryKey: ["/cart"],
		queryFn: async () => {
			if (!isAuthenticated) return null;

			try {
				const res = await fetchHelper<CartResponse>({
					route: "/cart",
					tokenRequire: true,
				});

				const data = res.data ?? null;
				setCart(data);
				return data;
			} catch (error) {
				console.error("Error fetching cart items:", error);
				return null;
			}
		},
		enabled: isAuthenticated,
	});

	const addToCartApi = useMutation({
		mutationFn: (item: DataSent) =>
			fetchHelper({
				route: "/cart/add",
				method: "POST",
				body: JSON.stringify(item),
				tokenRequire: true,
			}),
		onSuccess: (data) => {
			toastSuccess(data.message);
			invalidateCart();
		},
		onError: (error) => toastError(error.message),
	});
	const updateCartApi = useMutation({
		mutationFn: ({
			cart_item_id,
			quantity,
		}: {
			cart_item_id: number;
			quantity: number;
		}) =>
			fetchHelper({
				route: "/cart/update",
				method: "POST",
				body: JSON.stringify({ cart_item_id, quantity, _method: "PUT" }),
				tokenRequire: true,
			}),
		onSuccess: (data) => {
			toastSuccess(data.message);
			invalidateCart();
		},
		onError: (error) => toastError(error.message),
	});
	const applyCouponApi = useMutation({
		mutationFn: ({ code }: { code: string }) =>
			fetchHelper({
				route: "/cart/apply-coupon",
				method: "POST",
				body: JSON.stringify({ code }),
				tokenRequire: true,
			}),
	});

	// Functions
	const addToCart = ({ quantity = 1, ...item }: DataSent) => {
		if (!isAuthenticated) return toastError(t("cart.errors.loginRequired"));
		addToCartApi.mutate({ ...item, quantity });
	};

	const updateCart = ({
		cartItem,
		type,
		quantity,
	}: {
		cartItem: CartItem;
		type?: "remove" | "increase" | "decrease";
		quantity?: number;
	}) => {
		let resolvedQuantity: number;

		if (typeof quantity === "number") {
			resolvedQuantity = quantity;
		} else {
			switch (type) {
				case "remove":
					resolvedQuantity = 0;
					break;
				case "decrease":
					resolvedQuantity = cartItem.quantity - 1;
					break;
				case "increase":
				default:
					resolvedQuantity = cartItem.quantity + 1;
			}
		}

		updateCartApi.mutate({
			cart_item_id: cartItem.id,
			quantity: Math.max(0, resolvedQuantity),
		});
	};

	const applyCoupon = async (code: string) => {
		if (!isAuthenticated) {
			toastError(t("cart.errors.loginRequired"));
			return false;
		}

		try {
			const data = await applyCouponApi.mutateAsync({ code });
			toastSuccess(data.message);
			invalidateCart();
			return true;
		} catch (error) {
			toastError((error as { message?: string })?.message ?? t("errors.lang"));
			return false;
		}
	};

	return (
		<CartContext.Provider
			value={{
				cart,
				cartCount,
				addToCart,
				applyCoupon,
				updateCart,
				isLoading,
				addToCartPending: addToCartApi.isPending,
				updateCartPending: updateCartApi.isPending,
				applyCouponPending: applyCouponApi.isPending,
			}}
		>
			{children}
		</CartContext.Provider>
	);
}

export default CartContext;
