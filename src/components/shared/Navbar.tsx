import { cn } from "@/lib/utils";
import useAuth from "@/hooks/use-auth";
import useCart from "@/hooks/use-cart";
import { useIsMobile } from "@/hooks/use-mobile";
import {
	ArchiveIcon,
	BookTextIcon,
	CircleStarIcon,
	MenuIcon,
	MessageCircleQuestionMarkIcon,
	NewspaperIcon,
	ShoppingBagIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router";
import AccountDropdown from "../auth/AccountDropdown";
import LoginDropdown from "../auth/LoginDropdown";
import CartIcon from "../icons/CartIcon";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import AuthActionWrapper from "./AuthActionWrapper";
import Logo from "./Logo";

const navLinks = [
	{ path: "/", label: "nav.home", Icon: ArchiveIcon },
	{ path: "/products", label: "nav.products", Icon: ShoppingBagIcon },
	{ path: "/about", label: "nav.about", Icon: BookTextIcon },
	{ path: "/faq", label: "nav.faq", Icon: MessageCircleQuestionMarkIcon },
	{ path: "/blogs", label: "nav.blog", Icon: NewspaperIcon },
	{ path: "/contact", label: "nav.contact", Icon: CircleStarIcon },
];

export default function Navbar() {
	const { t } = useTranslation();
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isTransitioning, setIsTransitioning] = useState(false);
	const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);
	const { cartCount } = useCart();
	const { isAuthenticated } = useAuth();
	const isMobile = useIsMobile();

	useEffect(() => {
		const handleScroll = () => {
			const shouldStick = window.scrollY > 20;

			setIsScrolled((prev) => {
				if (prev === shouldStick) return prev;

				if (shouldStick) {
					setIsTransitioning(false);
					if (transitionTimeoutRef.current) {
						clearTimeout(transitionTimeoutRef.current);
					}
					transitionTimeoutRef.current = setTimeout(() => {
						setIsTransitioning(true);
					}, 120);
				} else {
					if (transitionTimeoutRef.current) {
						clearTimeout(transitionTimeoutRef.current);
						transitionTimeoutRef.current = null;
					}
					setIsTransitioning(false);
				}

				return shouldStick;
			});
		};

		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", handleScroll);
			if (transitionTimeoutRef.current) {
				clearTimeout(transitionTimeoutRef.current);
			}
		};
	}, []);

	return (
		<nav
			className={cn(
				"border-b transition-all duration-600 py-4 ease-out",
				isScrolled &&
					"bg-background/95 opacity-0 -translate-y-30 fixed inset-x-0 top-0 z-50 backdrop-blur-md shadow-sm",
				isTransitioning && "opacity-100 translate-y-0",
			)}
		>
			<div className="w-full flex justify-between items-center container">
				<Logo />
				<ul
					className={cn(
						"hidden lg:flex transition-all duration-1000 items-center gap-2 text-nowrap",
					)}
				>
					{navLinks.map((item) => (
						<li key={item.path}>
							<NavLink
								to={item.path}
								className={({ isActive }) =>
									`flex items-center gap-2 py-2 px-3 rounded-full text-xs 2xl:text-sm ${isActive ? "bg-primary text-white font-bold" : "text-gray font-medium"}`
								}
							>
								<item.Icon size={18} />
								<span>{t(item.label)}</span>
							</NavLink>
						</li>
					))}
				</ul>
				<div className="flex gap-3 items-center">
					<AuthActionWrapper>
						<Button
							size={"icon-lg"}
							asChild
							className="rounded-full relative size-12 flex place-content-center bg-accent hover:bg-accent/90 text-accent-foreground"
						>
							<Link to="/cart">
								{cartCount > 0 && (
									<span className="absolute size-5 border border-white top-0 -right-2 flex justify-center items-center bg-[#FF0084] text-[8px] text-white rounded-full">
										{cartCount}
									</span>
								)}
								<CartIcon />
							</Link>
						</Button>
					</AuthActionWrapper>

					{isAuthenticated ? (
						!isMobile && <AccountDropdown />
					) : (
						<LoginDropdown />
					)}

					<div className="block lg:hidden">
						<Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
							<SheetTrigger asChild>
								<Button
									size={"icon-lg"}
									variant="secondary"
									className="rounded-full size-12 flex place-content-center"
								>
									<MenuIcon />
								</Button>
							</SheetTrigger>
							<SheetContent side="right" className="w-72 sm:w-80">
								<div className="flex flex-col gap-6 p-2 mt-10">
									<div className="text-sm font-bold text-gray">
										{t("common.menu")}
									</div>
									<div className="flex flex-col gap-2">
										{navLinks.map((item) => (
											<NavLink
												key={item.path}
												to={item.path}
												onClick={() => setIsSheetOpen(false)}
												className={({ isActive }) =>
													`flex items-center gap-2 rounded-full px-3 py-2 text-sm ${isActive ? "bg-primary text-white font-bold" : "text-gray font-medium"}`
												}
											>
												<item.Icon size={18} />
												<span>{t(item.label)}</span>
											</NavLink>
										))}
									</div>
									<div className="border-t pt-4" />
									{isAuthenticated && isMobile && <AccountDropdown />}
								</div>
							</SheetContent>
						</Sheet>
					</div>
				</div>
			</div>
		</nav>
	);
}
