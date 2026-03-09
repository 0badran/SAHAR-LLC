import { RouterProvider } from "react-router";
import "./App.css";
import AccountLayout from "@/components/layouts/AccountLayout";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import About from "@/pages/About";
import AccountAddressesList from "@/pages/account/AccountAddressesList";
import AccountForm from "@/pages/account/AccountForm";
import AccountAddAddress from "@/pages/account/AccountAddAddress";
import AccountOrder from "@/pages/account/orders/AccountOrder";
import AccountOrderDetails from "@/pages/account/orders/AccountOrderDetails";
import BusinessPartnerships from "@/pages/BusinessPartnerships";
import Cart from "@/pages/Cart";
import Contact from "@/pages/Contact";
import Faq from "@/pages/Faq";
import HomePage from "@/pages/home/HomePage";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import ErrorPage from "@/pages/ErrorPage";
import NotFound from "@/pages/NotFound";
import ProductDetails from "@/pages/products/ProductDetails";
import ProductsList from "@/pages/products/ProductsList";
import TermsConditions from "@/pages/TermsConditions";
import Blogs from "@/pages/blogs/Blogs";
import BlogDetails from "@/pages/blogs/BlogDetails";
import { createBrowserRouter } from "react-router";
import RootLayout from "@/components/layouts/RootLayout";
import Products from "@/pages/products/Products";
import Checkout from "./pages/Checkout";

const router = createBrowserRouter([
	{
		errorElement: <ErrorPage />,
		element: <RootLayout />,
		children: [
			{
				index: true,
				element: <HomePage />,
			},
			{
				path: "products",
				element: <Products />,
			},
			{
				path: "products-list",
				element: <ProductsList />,
			},
			{
				path: "products/:id",
				element: <ProductDetails />,
			},
			{
				path: "cart",
				element: (
					<ProtectedRoute>
						<Cart />
					</ProtectedRoute>
				),
			},
			{
				path: "checkout",
				element: (
					<ProtectedRoute>
						<Checkout />
					</ProtectedRoute>
				),
			},
			{
				path: "about",
				element: <About />,
			},
			{
				path: "faq",
				element: <Faq />,
			},
			{
				path: "blogs",
				element: <Blogs />,
			},
			{
				path: "blogs/:slug",
				element: <BlogDetails />,
			},
			{
				path: "contact",
				element: <Contact />,
			},
			{
				path: "business-partnerships",
				element: <BusinessPartnerships />,
			},
			{
				path: "privacy",
				element: <PrivacyPolicy />,
			},
			{
				path: "terms",
				element: <TermsConditions />,
			},
			{
				path: "account",
				element: (
					<ProtectedRoute>
						<AccountLayout />
					</ProtectedRoute>
				),
				children: [
					{
						path: "details",
						element: <AccountForm />,
					},
					{
						path: "orders",
						element: <AccountOrder />,
					},
					{
						path: "orders/:id",
						element: <AccountOrderDetails />,
					},
					{
						path: "addresses",
						element: <AccountAddressesList />,
					},
					{
						path: "addresses/new",
						element: <AccountAddAddress />,
					},
					{
						path: "addresses/:id",
						element: <AccountAddAddress />,
					},
				],
			},
			{
				path: "*",
				element: <NotFound />,
			},
		],
	},
]);

function App() {
	return <RouterProvider router={router} />;
}

export default App;
