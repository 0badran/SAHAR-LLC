import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import AppInput from "../forms/AppInput";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";

interface DataSent {
	temp_token: string;
}

const RequiredIcon = () => <span className="text-destructive">*</span>;

export default function VerifyOtpDialog({
	open,
	onOpenChange,
	mobile,
	onOtpVerified,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	mobile: string;
	onOtpVerified?: (data: DataSent) => void;
}) {
	const { t } = useTranslation();
	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<{ code: string }>({
		defaultValues: { code: "" },
	});
	const [resendCooldown, setResendCooldown] = useState(0);

	const apiMutation = useMutation({
		mutationFn: (data: { mobile: string; code: string }) =>
			fetchHelper<DataSent>({
				route: "/verify-otp",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			onOtpVerified?.(res.data);
			reset({ code: "" });
			onOpenChange(false);
		},
		onError: (error) => toastError(error.message),
	});

	const resendOtpMutation = useMutation({
		mutationFn: (data: { mobile: string }) =>
			fetchHelper({
				route: "/resend-otp",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			setResendCooldown(60);
		},
		onError: (error) => toastError(error.message),
	});

	useEffect(() => {
		if (!open || resendCooldown <= 0) {
			return;
		}

		const timer = setInterval(() => {
			setResendCooldown((prev) => {
				if (prev <= 1) {
					clearInterval(timer);
					return 0;
				}

				return prev - 1;
			});
		}, 1000);

		return () => {
			clearInterval(timer);
		};
	}, [open, resendCooldown]);

	const onSubmit: SubmitHandler<{ code: string }> = (values) => {
		if (!mobile.trim()) {
			toastError("Mobile number is missing.");
			return;
		}

		apiMutation.mutate({ mobile, code: values.code });
	};

	const onResendOtp = () => {
		if (resendCooldown > 0 || resendOtpMutation.isPending) {
			return;
		}

		if (!mobile.trim()) {
			toastError("Mobile number is missing.");
			return;
		}

		resendOtpMutation.mutate({ mobile });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={false}
				className="lg:px-20 lg:py-15 lg:rounded-[40px]"
			>
				<DialogHeader className="mb-6">
					<div className="flex items-center justify-between">
						<DialogTitle className="text-start text-xl font-bold text-primary flex items-center gap-2">
							{t("authDialog.otp.title")}
						</DialogTitle>

						<DialogClose asChild>
							<XIcon
								size={18}
								className="transition-all duration-500 cursor-pointer hover:rotate-360 hover:text-destructive"
							/>
						</DialogClose>
					</div>
					<DialogDescription className="text-sm text-gray mt-2 text-start">
						{t("authDialog.otp.description")}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="space-y-3">
						<Label htmlFor="otp-code">
							{t("form.labels.otpCode")}
							<RequiredIcon />
						</Label>
						<AppInput
							id="otp-code"
							inputMode="numeric"
							maxLength={4}
							placeholder={t("form.placeholders.otpCode")}
							{...register("code", {
								required: t("form.errors.requiredFields"),
								pattern: {
									value: /^\d{4}$/,
									message: t("form.errors.invalidOtp"),
								},
							})}
						/>
						{errors.code && (
							<p className="text-destructive text-sm mt-1">
								{errors.code.message}
							</p>
						)}
					</div>

					<Button
						type="submit"
						className="h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90 mt-6"
					>
						{t("authDialog.otp.submit")}
					</Button>

					<Button
						type="button"
						variant="link"
						onClick={onResendOtp}
						disabled={resendCooldown > 0 || resendOtpMutation.isPending}
						className="w-full text-accent font-bold mt-3"
					>
						{t("authDialog.otp.resend")}
						{resendCooldown > 0 && ` (${resendCooldown}s)`}
						{resendOtpMutation.isPending && "..."}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
