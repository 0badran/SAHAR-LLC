import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import AppInput from "../forms/AppInput";
import LockIcon from "../icons/LockIcon";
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
import SendOtpDialog from "./SendOtpDialog";
import VerifyOtpDialog from "./VerifyOtpDialog";

const RequiredIcon = () => <span className="text-destructive">*</span>;
const defaultValues = {
	password: "",
	passwordConfirmation: "",
};
export default function ResetPasswordDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { t } = useTranslation();
	const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
	const [showVerifyOtpDialog, setShowVerifyOtpDialog] = useState(false);

	const [values, setValues] = useState(defaultValues);
	const [resetPasswordToken, setResetPasswordToken] = useState<string | null>(
		null,
	);
	const [mobile, setMobile] = useState("");

	const resetPasswordMutation = useMutation({
		mutationFn: (data: {
			temp_token: string;
			password: string;
			password_confirmation: string;
		}) =>
			fetchHelper({
				route: "/reset-password",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			setValues(defaultValues);
			setResetPasswordToken(null);
			setShowResetPasswordDialog(false);
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!values.password || !values.passwordConfirmation) {
			toastError(t("form.errors.requiredFields"));
			return;
		}

		if (values.password.length < 8) {
			toastError(t("form.errors.tooShort", { count: 8 }));
			return;
		}

		if (values.password !== values.passwordConfirmation) {
			toastError(t("form.errors.passwordsNotMatch"));
			return;
		}

		resetPasswordMutation.mutate({
			temp_token: resetPasswordToken!,
			password: values.password,
			password_confirmation: values.passwordConfirmation,
		});
	};

	return (
		<>
			{/* First Send OTP */}
			<SendOtpDialog
				open={open}
				onOpenChange={onOpenChange}
				onOtpSent={(data) => {
					setMobile(data.mobile);
					setShowVerifyOtpDialog(true);
				}}
			/>

			{/* Verify OTP */}
			<VerifyOtpDialog
				mobile={mobile}
				open={showVerifyOtpDialog}
				onOpenChange={setShowVerifyOtpDialog}
				onOtpVerified={(data) => {
					setResetPasswordToken(data.temp_token);
					setShowResetPasswordDialog(true);
				}}
			/>

			{/* Reset Password */}
			<Dialog
				open={showResetPasswordDialog}
				onOpenChange={setShowResetPasswordDialog}
			>
				<DialogContent
					showCloseButton={false}
					className="lg:px-20 lg:py-15 lg:rounded-[40px]"
				>
					<DialogHeader className="mb-6">
						<div className="flex items-center justify-between">
							<DialogTitle className="text-start text-xl font-bold text-primary">
								{t("authDialog.resetPassword.title")}
							</DialogTitle>

							<DialogClose asChild>
								<XIcon
									size={18}
									className="transition-all duration-500 cursor-pointer hover:rotate-360 hover:text-destructive"
								/>
							</DialogClose>
						</div>
						<DialogDescription className="text-sm text-gray mt-2 text-start">
							{t("authDialog.resetPassword.description")}
						</DialogDescription>
					</DialogHeader>

					<form onSubmit={onSubmit}>
						<div className="space-y-3">
							<Label htmlFor="reset-password">
								{t("form.labels.password")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="reset-password"
								type="password"
								placeholder={t("form.placeholders.password")}
								value={values.password}
								onChange={(e) => {
									setValues((prev) => ({ ...prev, password: e.target.value }));
								}}
								Icon={<LockIcon size={15} className="text-secondary" />}
							/>
						</div>

						<div className="space-y-3 mt-6">
							<Label htmlFor="reset-password-confirm">
								{t("form.labels.confirmPassword")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="reset-password-confirm"
								type="password"
								placeholder={t("form.placeholders.confirmPassword")}
								value={values.passwordConfirmation}
								onChange={(e) => {
									setValues((prev) => ({
										...prev,
										passwordConfirmation: e.target.value,
									}));
								}}
								Icon={<LockIcon size={15} className="text-secondary" />}
							/>
						</div>

						<Button
							type="submit"
							disabled={resetPasswordMutation.isPending}
							className="h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90 mt-6"
						>
							{t("authDialog.resetPassword.submit")}
							{resetPasswordMutation.isPending && "..."}
						</Button>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
}
