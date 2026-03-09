import { UserRoundIcon } from "lucide-react";
import { Button } from "../ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import AuthDialog from "../dialogs/AuthDialog";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import LangToggle from "../shared/LangToggle";

export default function LoginDropdown({
	open,
	onOpenChange,
}: {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}) {
	const [authMode, setAuthMode] = useState<"login" | "signup">("login");
	const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
	const { t } = useTranslation();
	return (
		<>
			<DropdownMenu open={open} onOpenChange={onOpenChange}>
				<DropdownMenuTrigger asChild>
					<Button
						size={"icon-lg"}
						variant="secondary"
						className="rounded-full size-12 flex place-content-center"
					>
						<UserRoundIcon />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuItem asChild>
						<button
							onClick={() => {
								setAuthMode("login");
								setIsAuthDialogOpen(true);
							}}
							type="button"
							className="w-full"
						>
							{t("auth.login")}
						</button>
					</DropdownMenuItem>
					<DropdownMenuItem asChild>
						<button
							onClick={() => {
								setAuthMode("signup");
								setIsAuthDialogOpen(true);
							}}
							type="button"
							className="w-full"
						>
							{t("auth.signup")}
						</button>
					</DropdownMenuItem>
					<DropdownMenuItem
						asChild
						className="focus:bg-transparent focus:text-foreground data-highlighted:bg-transparent data-highlighted:text-foreground"
					>
						<div className="flex items-center justify-between gap-4">
							<span>{t("common.language")}</span>
							<LangToggle onLanguageChange={() => onOpenChange?.(false)} />
						</div>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<AuthDialog
				open={isAuthDialogOpen}
				onOpenChange={setIsAuthDialogOpen}
				mode={authMode}
			/>
		</>
	);
}
