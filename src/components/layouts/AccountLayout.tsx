import { accountLinks } from "@/data";
import useAuth from "@/hooks/use-auth";
import { ArrowLeft, PanelLeftIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet } from "react-router";
import AppStore from "../icons/AppStore";
import CrownIcon from "../icons/CrownIcon";
import DeviceIcon from "../icons/DeviceIcon";
import GoogleStore from "../icons/GoogleStore";
import Header from "../shared/Header";
import Navbar from "../shared/Navbar";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { Sidebar, SidebarProvider, useSidebar } from "../ui/sidebar";
import useSetting from "@/hooks/use-setting";

export default function AccountLayout() {
	const [open, setOpen] = useState(true);

	return (
		<>
			<Header>
				<Navbar />
			</Header>

			<SidebarProvider
				open={open}
				onOpenChange={setOpen}
				className="container mt-10 relative gap-5"
			>
				<SidebarContent />
			</SidebarProvider>
		</>
	);
}

function SidebarContent() {
	const { toggleSidebar } = useSidebar();
	const { t } = useTranslation();
	const { setOpenMobile } = useSidebar();
	const { user, isLoading } = useAuth();
	const { setting } = useSetting();

	return (
		<>
			<Sidebar className="absolute p-0 shadow-none border-none">
				<aside className="bg-background-cu p-7 2xl:p-9 rounded-[40px]! h-fit space-y-10">
					<div className="bg-white rounded-[40px] p-6">
						<h2 className="font-bold text-lg xl:text-xl text-primary mb-6">
							{t("accountSidebar.title")}
						</h2>
						<div className="flex flex-col gap-5">
							{accountLinks.map((item) => (
								<NavLink
									onClick={() => {
										setOpenMobile(false);
									}}
									key={item.to}
									to={item.to}
									className={({ isActive }) =>
										`flex text-sm lg:text-base justify-between items-center gap-2 hover:text-accent ${
											isActive ? "text-accent" : "text-primary"
										}`
									}
								>
									<div className="">
										<item.Icon size={20} className="inline-block me-2" />
										<span>{t(item.name)}</span>
									</div>
									<ArrowLeft size={20} className="ltr:-rotate-180" />
								</NavLink>
							))}
						</div>
					</div>

					<div className="bg-white rounded-[40px] p-6 space-y-8">
						<div className="flex gap-2 items-center">
							<CrownIcon size={20} />
							<h2 className="font-bold text-lg xl:text-xl text-primary">
								{t("accountSidebar.subscriptionSummary")}
							</h2>
						</div>
						<div className="rounded-md border p-4 space-y-2">
							{isLoading ? (
								<Skeleton className="h-7 w-28" />
							) : (
								<p className="font-bold text-xl text-accent">
									{(user?.points ?? 0).toFixed(0)} {t("points.label")}
								</p>
							)}
							<p className="text-sm text-gray leading-6">
								{t("accountSidebar.pointsUsageHint")}
							</p>
						</div>
						<div className="flex gap-2 items-center">
							<DeviceIcon size={20} />
							<h2 className="font-bold text-lg xl:text-xl text-primary">
								{t("accountSidebar.downloadApp")}
							</h2>
						</div>
						<div className="grid xl:grid-cols-2 lg:items-center gap-2">
							<Button
								variant={"secondary"}
								className="flex gap-2 w-full items-center h-14 rounded-[24px]"
								asChild
							>
								<Link to={setting?.google_play_link ?? "#"}>
									<div>
										<p className="text-[8px]">{t("common.downloadOn")}</p>
										<b className="text-sm md:text-xs lg:text-sm">
											{t("common.stores.google")}
										</b>
									</div>
									<GoogleStore />
								</Link>
							</Button>
							<Button
								asChild
								className="flex gap-2 w-full bg-black hover:bg-black/90 items-center h-14 rounded-[24px]"
							>
								<Link to={setting?.apple_store_link ?? "#"}>
									<div>
										<p className="text-[8px]">{t("common.downloadOn")}</p>
										<b className="text-sm md:text-xs lg:text-sm">
											{t("common.stores.apple")}
										</b>
									</div>
									<AppStore className="text-white" />
								</Link>
							</Button>
						</div>
					</div>
				</aside>
			</Sidebar>
			<section className="flex-1 h-fit w-full bg-background-cu p-7 2xl:p-9 rounded-[40px]">
				<button
					onClick={toggleSidebar}
					className="mb-5 text-primary hover:text-primary/80 cursor-pointer"
				>
					<PanelLeftIcon size={18} />
				</button>
				<Outlet />
			</section>
		</>
	);
}
