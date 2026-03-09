import { UserRoundIcon } from "lucide-react";
import LangToggle from "../shared/LangToggle";
import { Button } from "../ui/button";
import AppDialog from "../dialogs/AppDialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import useAuth from "@/hooks/use-auth";
import { Link } from "react-router";
import { useState } from "react";
import { accountLinks } from "@/data";

export default function AccountDropdown({
	open,
	onOpenChange,
}: {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}) {
	const [_open, _onOpenChange] = useState(open ?? false);
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const { t } = useTranslation();
	const { user, logout, isLoading } = useAuth();

	const handleOpenLogoutDialog = () => {
		_onOpenChange(false);
		onOpenChange?.(false);
		setShowLogoutDialog(true);
	};

	const handleConfirmLogout = async () => {
		await logout();
		setShowLogoutDialog(false);
		_onOpenChange(false);
		onOpenChange?.(false);
	};

	return (
		<>
			<DropdownMenu open={_open} onOpenChange={_onOpenChange}>
				<DropdownMenuTrigger asChild>
					<div className="rounded-full h-12 px-3 cursor-pointer flex bg-accent/10! gap-3 items-center text-nowrap min-w-40">
						<Button
							size="icon-lg"
							variant="link"
							className="rounded-full flex place-content-center"
							asChild
						>
							{user?.image ? (
								<img
									src={user.image}
									alt={user?.name}
									className="rounded-full"
								/>
							) : (
								<UserRoundIcon />
							)}
						</Button>
						<div>
							<h2 className="text-secondary font-bold line-clamp-1 text-xs">
								{user?.name}
							</h2>
							<span className="text-gray text-[10px]">
								{(user?.points ?? 0).toFixed(0)} {t("points.label")}
							</span>
						</div>
					</div>
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					{accountLinks.map((link) => (
						<DropdownMenuItem asChild key={link.to}>
							<Link to={link.to} className="w-full">
								{t(link.name)}
							</Link>
						</DropdownMenuItem>
					))}
					<DropdownMenuItem
						onSelect={(event) => {
							event.preventDefault();
							handleOpenLogoutDialog();
						}}
						variant="destructive"
					>
						{t("account.logoutDialog.trigger")}
					</DropdownMenuItem>
					<DropdownMenuItem
						asChild
						className="focus:bg-transparent focus:text-foreground data-highlighted:bg-transparent data-highlighted:text-foreground"
					>
						<div className="flex items-center justify-between gap-4">
							<span>{t("common.language")}</span>
							<LangToggle
								onLanguageChange={() => {
									_onOpenChange(false);
									onOpenChange?.(false);
								}}
							/>
						</div>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<AppDialog
				open={showLogoutDialog}
				onOpenChange={setShowLogoutDialog}
				heading={t("account.logoutDialog.heading")}
				className="sm:max-w-md p-6 rounded-3xl"
			>
				<div className="space-y-5">
					<p className="text-sm text-gray">
						{t("account.logoutDialog.description")}
					</p>
					<div className="flex items-center justify-center gap-2">
						<Button
							variant="secondary"
							onClick={() => setShowLogoutDialog(false)}
						>
							{t("account.logoutDialog.cancel")}
						</Button>
						<Button
							variant="destructive"
							onClick={handleConfirmLogout}
							disabled={isLoading}
						>
							{t("account.logoutDialog.confirm")} {isLoading && "..."}
						</Button>
					</div>
				</div>
			</AppDialog>
		</>
	);
}
