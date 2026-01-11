import { objectToFormData } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import type { RequestAppInit, ResponseResult } from "@/types";
import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

export default function useAppMutation<T = unknown>({
	appOptions,
	mutationOptions,
}: {
	appOptions: RequestAppInit;
	mutationOptions: UseMutationOptions;
}) {
	const mutation = useMutation({
		mutationFn: (body: any) =>
			fetchHelper({
				body: appOptions.isFormData
					? objectToFormData(body)
					: JSON.stringify(body),
				method: "POST",
				...appOptions,
			}),
		...mutationOptions,
	});

	const data = mutation.data as ResponseResult<T>;

	return { ...mutation, data };
}
