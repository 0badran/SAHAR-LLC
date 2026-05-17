import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

interface VerifyOtpDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	mobile: string;
	onOtpVerified?: (data: DataSent) => void;
	verifyRoute?: string;
	verifyTokenRequire?: boolean;
	verifyPayloadBuilder?: (params: {
		mobile: string;
		code: string;
	}) => Record<string, string>;
	title?: string;
	description?: string;
}

const RequiredIcon = () => <span className="text-destructive">*</span>;

export default function VerifyOtpDialog({
	open,
	onOpenChange,
	mobile,
	onOtpVerified,
	verifyRoute = "/verify-otp",
	verifyTokenRequire = false,
	verifyPayloadBuilder,
	title,
	description,
}: VerifyOtpDialogProps) {
	const { t } = useTranslation();
	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<{ code: string }>({
		defaultValues: { code: "" },
	});
	const [resendCooldown, setResendCooldown] = useState(60);
	const qc = useQueryClient();

	const apiMutation = useMutation({
		mutationFn: (data: Record<string, string>) =>
			fetchHelper<DataSent>({
				route: verifyRoute,
				method: "POST",
				body: JSON.stringify(data),
				tokenRequire: verifyTokenRequire,
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			onOtpVerified?.(res.data);
			reset({ code: "" });
			onOpenChange(false);
			qc.invalidateQueries({ queryKey: ["/get-profile"] });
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
			throw "Mobile number is missing.";
		}

		const payload = verifyPayloadBuilder?.({ mobile, code: values.code }) ?? {
			mobile,
			code: values.code,
		};
		console.log({ payload });

		apiMutation.mutate(payload);
	};

	const onResendOtp = () => {
		if (resendCooldown > 0 || resendOtpMutation.isPending) {
			return;
		}

		if (!mobile.trim()) {
			throw "Mobile number is missing.";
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
							{title ?? t("authDialog.otp.title")}
						</DialogTitle>

						<DialogClose asChild>
							<XIcon
								size={18}
								className="transition-all duration-500 cursor-pointer hover:rotate-360 hover:text-destructive"
							/>
						</DialogClose>
					</div>
					<DialogDescription className="text-sm text-gray mt-2 text-start">
						{description ?? t("authDialog.otp.description")}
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
						disabled={apiMutation.isPending}
						className="h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90 mt-6"
					>
						{t("authDialog.otp.submit")}
						{apiMutation.isPending && "..."}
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
