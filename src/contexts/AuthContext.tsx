import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import type { Profile } from "@/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

interface LoginData {
	mobile: string;
	password: string;
}
interface SignupData {
	name: string;
	email: string;
	mobile: string;
	password: string;
	password_confirmation: string;
}

interface AuthContextType {
	user: Profile | null;
	setUser: (user: Profile | null) => void;
	isLoading: boolean;
	isDeletingAccount: boolean;
	token: string | null;
	setToken: (token: string | null) => void;
	login: (data: LoginData) => Promise<void>;
	signup: (data: SignupData) => Promise<void>;
	deleteAccount: () => Promise<void>;
	logout: () => Promise<void>;
	isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<Profile | null>(null);
	const { t } = useTranslation();
	const [token, setToken] = useState<string | null>(
		localStorage.getItem("token"),
	);
	const navigate = useNavigate();
	const [isLogoutLoading, setIsLogoutLoading] = useState(false);

	const profileApi = useQuery({
		queryKey: ["/get-profile"],
		queryFn: async () => {
			try {
				const [profileRes, pointsRes] = await Promise.all([
					fetchHelper<Profile>({
						route: "/get-profile",
						tokenRequire: true,
					}),
					fetchHelper<{
						user_points: number;
						cart_total_points: number;
						eligible: boolean;
					}>({
						route: "/check-points-eligibility",
						tokenRequire: true,
					}),
				]);

				const nextUser: Profile | null = profileRes.data
					? {
							...profileRes.data,
							points: pointsRes.data?.user_points ?? 0,
						}
					: null;

				setUser(nextUser);
				return nextUser;
			} catch (error: any) {
				if (error.code === 401) {
					toastError(t("auth.errors.sessionExpired"));
					logout();
					return error;
				}

				console.error("Failed to fetch user profile.", error);
				setUser(null);
				return error;
			}
		},
		enabled: !!token,
	});

	const loginApi = useMutation({
		mutationFn: (data: LoginData) =>
			fetchHelper<{ token: string }>({
				route: "/login",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			localStorage.setItem("token", res.data.token);
			setToken(res.data.token);
			profileApi.refetch();
		},
		onError: (error) => toastError(error.message),
	});

	const signupApi = useMutation({
		mutationFn: (data: SignupData) =>
			fetchHelper({
				route: "/signup",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => toastSuccess(res.message),
		onError: (error) => toastError(error.message),
	});

	const deleteAccountApi = useMutation({
		mutationFn: () =>
			fetchHelper({
				route: "/delete-account",
				method: "POST",
				tokenRequire: true,
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			logout();
		},
		onError: (error) => toastError(error.message),
	});

	const login = async (data: LoginData) => {
		await loginApi.mutateAsync(data);
	};
	const signup = async (data: SignupData) => {
		await signupApi.mutateAsync(data);
	};

	const deleteAccount = async () => {
		await deleteAccountApi.mutateAsync();
	};

	const logout = async () => {
		setIsLogoutLoading(true);
		await new Promise((resolve) => setTimeout(resolve, 500));
		setIsLogoutLoading(false);
		localStorage.removeItem("token");
		setToken(null);
		setUser(null);
		navigate("/");
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				setUser,
				isLoading:
					profileApi.isLoading ||
					loginApi.isPending ||
					signupApi.isPending ||
					deleteAccountApi.isPending ||
					isLogoutLoading,
				isDeletingAccount: deleteAccountApi.isPending,
				token,
				setToken,
				login,
				signup,
				deleteAccount,
				logout,
				isAuthenticated: !!user,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

export default AuthContext;
