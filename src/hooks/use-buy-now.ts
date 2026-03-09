import { toastError } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import type { CartItem } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import useAuth from "./use-auth";

type BuyNowPayload = {
	productId?: number;
	sizeId?: number;
	quantity: number;
	cartItem?: CartItem;
};

export default function useBuyNow() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { isAuthenticated } = useAuth();

	const buyNowApi = useMutation({
		mutationFn: async ({
			productId,
			sizeId,
			quantity,
			cartItem,
		}: BuyNowPayload) => {
			if (!isAuthenticated) {
				throw new Error(t("cart.errors.loginRequired"));
			}

			if (!productId) {
				throw new Error(t("generalErrorPage.title"));
			}

			if (cartItem) {
				if (quantity !== cartItem.quantity) {
					await fetchHelper({
						route: "/cart/update",
						method: "POST",
						body: JSON.stringify({
							cart_item_id: cartItem.id,
							quantity,
							_method: "PUT",
						}),
						tokenRequire: true,
					});
				}
			} else {
				await fetchHelper({
					route: "/cart/add",
					method: "POST",
					body: JSON.stringify({
						product_id: productId,
						quantity,
						size_id: sizeId,
					}),
					tokenRequire: true,
				});
			}
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["/cart"] });
			navigate("/checkout");
		},
		onError: (error) => {
			const message = (error as { message?: string })?.message;
			toastError(message ?? t("generalErrorPage.title"));
		},
	});

	return {
		buyNow: buyNowApi.mutate,
		buyNowPending: buyNowApi.isPending,
	};
}
