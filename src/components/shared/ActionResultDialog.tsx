import { BadgeCheckIcon, XCircleIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type ActionResultStatus = "success" | "error";

type ActionResultDialogProps = {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	trigger?: React.ReactNode;
	title?: string;
	message?: string;
	icon?: React.ReactNode;
	action?: React.ReactNode;
	status?: ActionResultStatus;
	showCloseButton?: boolean;
	className?: string;
};

const defaultMessages = {
	success: {
		title: "مبروك، تم الطلب بنجاح!",
		message: "سيتم التوصيل خلال 48 ساعة، شكرًا",
	},
	error: {
		title: "عذرًا، لم تكتمل العملية!",
		message: "برجاء المحاولة مرة أخرى لاحقًا",
	},
};

export default function ActionResultDialog({
	open,
	onOpenChange,
	trigger,
	title,
	message,
	icon,
	action,
	status = "success",
	showCloseButton = false,
	className,
}: ActionResultDialogProps) {
	const isSuccess = status === "success";
	const resolvedTitle = title ?? defaultMessages[status].title;
	const resolvedMessage = message ?? defaultMessages[status].message;
	const resolvedIcon =
		icon ??
		(isSuccess ? (
			<BadgeCheckIcon className="size-7 fill-white" />
		) : (
			<XCircleIcon className="size-7 fill-white" />
		));

	const resolvedAction =
		action ??
		(isSuccess ? (
			<Button variant="secondary" className="min-w-48 rounded-full">تتبع طلبك الان</Button>
		) : (
			<Button variant="destructive" className="min-w-48 rounded-full">
				اعادة المحاولة
			</Button>
		));

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			{trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
			<DialogContent
				showCloseButton={showCloseButton}
				className={cn(
					"w-full max-w-xl rounded-[32px] border-0 px-6 py-8 text-center shadow-lg sm:px-10 sm:py-10",
					className,
				)}
			>
				<DialogHeader className="items-center text-center">
					<div
						className={cn(
							"mb-4 flex size-14 items-center justify-center rounded-full",
							isSuccess
								? "bg-secondary text-secondary"
								: "bg-destructive text-destructive",
						)}
					>
						{resolvedIcon}
					</div>
					<DialogTitle
						className={cn(
							"text-2xl font-semibold",
							isSuccess ? "text-secondary" : "text-destructive",
						)}
					>
						{resolvedTitle}
					</DialogTitle>
					{resolvedMessage ? (
						<DialogDescription className="text-base text-gray-500">
							{resolvedMessage}
						</DialogDescription>
					) : null}
				</DialogHeader>
				<div className="mt-4 flex justify-center">{resolvedAction}</div>
			</DialogContent>
		</Dialog>
	);
}
