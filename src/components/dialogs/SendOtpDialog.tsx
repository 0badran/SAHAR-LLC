import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import AppMobileInput from "../forms/AppMobileInput";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";

interface DataSent {
	otp: string;
	mobile: string;
}

export default function SendOtpDialog({
	open,
	onOpenChange,
	onOtpSent,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onOtpSent?: (data: DataSent) => void;
}) {
	const { t } = useTranslation();
	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<{ mobile: string }>({
		defaultValues: { mobile: "" },
	});

	const sendOtpMutation = useMutation({
		mutationFn: (data: { mobile: string }) =>
			fetchHelper<DataSent>({
				route: "/resend-otp",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res, variables) => {
			toastSuccess(res.message);
			onOpenChange(false);
			res.data.mobile = variables.mobile;
			onOtpSent?.(res.data);
			reset();
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit = (data: { mobile: string }) => {
		const mobile = data.mobile || "";

		if (!mobile.trim()) {
			toastError(t("form.errors.requiredFields"));
			return;
		}

		sendOtpMutation.mutate({ mobile });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={false}
				className="lg:px-20 lg:py-15 lg:rounded-[40px]"
			>
				<DialogHeader className="mb-6">
					<div className="flex items-center justify-between">
						<DialogTitle className="text-start text-xl font-bold text-primary">
							{t("authDialog.sendOtp.title")}
						</DialogTitle>

						<DialogClose asChild>
							<XIcon
								size={18}
								className="transition-all duration-500 cursor-pointer hover:rotate-360 hover:text-destructive"
							/>
						</DialogClose>
					</div>
					<DialogDescription className="text-sm text-gray mt-2 text-start">
						{t("authDialog.sendOtp.description")}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)}>
					<div>
						<AppMobileInput
							{...register("mobile", {
								required: t("form.errors.requiredFields"),
								minLength: {
									value: 6,
									message: t("form.errors.tooShort", { count: 6 }),
								},
								pattern: {
									value: /^\d+$/,
									message: t("form.errors.mustBeNumeric"),
								},
							})}
						/>
						{errors.mobile && (
							<p className="text-destructive text-sm mt-1">
								{errors.mobile.message as string}
							</p>
						)}
					</div>

					<Button
						type="submit"
						disabled={sendOtpMutation.isPending}
						className="h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90 mt-6"
					>
						{t("authDialog.sendOtp.submit")}
						{sendOtpMutation.isPending && "..."}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
