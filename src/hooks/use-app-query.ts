import fetchHelper from "@/helpers/fetch-helper";
import type { RequestAppInit, ResponseResult } from "@/types";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

export default function useAppFetch<T = unknown>({
	appOptions,
	queryOptions,
}: {
	appOptions: RequestAppInit;
	queryOptions: Partial<UseQueryOptions>;
}) {
	const query = useQuery({
		...queryOptions,
		queryKey: queryOptions.queryKey ?? [appOptions.route],
		queryFn: () => fetchHelper<T>(appOptions),
	});

	const data = query.data as ResponseResult<T>;

	return { ...query, data };
}
