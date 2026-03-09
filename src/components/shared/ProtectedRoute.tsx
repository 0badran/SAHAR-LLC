import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "@/hooks/use-auth";
import Loading from "@/pages/Loading";

export default function ProtectedRoute({
	children,
	redirectTo = "/",
}: {
	children?: React.ReactNode;
	redirectTo?: string;
}) {
	const { isAuthenticated, isLoading } = useAuth();
	const location = useLocation();

	if (isLoading) return <Loading />;

	if (!isAuthenticated) {
		return <Navigate to={redirectTo} state={{ from: location }} replace />;
	}

	// Render children or outlet for nested routes
	return children ? children : <Outlet />;
}
