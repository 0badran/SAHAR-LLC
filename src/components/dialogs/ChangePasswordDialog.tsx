import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

import AppDialog from "@/components/dialogs/AppDialog";
import AppInput from "@/components/forms/AppInput";
import LockIcon from "@/components/icons/LockIcon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { inputErrorStyles, toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";

interface ChangePasswordInputs {
	currentPassword: string;
	password: string;
	confirmPassword: string;
}

export default function ChangePasswordDialog() {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);

	const {
		handleSubmit,
		register,
		reset,
		formState: { errors },
	} = useForm<ChangePasswordInputs>({
		defaultValues: {
			currentPassword: "",
			password: "",
			confirmPassword: "",
		},
	});

	const changePasswordMutation = useMutation({
		mutationFn: (payload: {
			current_password: string;
			password: string;
			password_confirmation: string;
		}) =>
			fetchHelper({
				route: "/change-password",
				method: "POST",
				body: JSON.stringify(payload),
				tokenRequire: true,
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			reset();
			setOpen(false);
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit: SubmitHandler<ChangePasswordInputs> = (values) => {
		changePasswordMutation.mutate({
			current_password: values.currentPassword,
			password: values.password,
			password_confirmation: values.confirmPassword,
		});
	};

	return (
		<AppDialog
			open={open}
			onOpenChange={setOpen}
			heading={t("account.changePassword.dialog.heading")}
			className="sm:max-w-lg"
			trigger={
				<Button type="button" variant="outline" className="rounded-full">
					{t("account.changePassword.trigger")}
				</Button>
			}
		>
			<form
				onSubmit={(e) => {
					e.stopPropagation();
					void handleSubmit(onSubmit)(e);
				}}
				className="space-y-4"
			>
				<div className="space-y-2">
					<Label htmlFor="current-password">
						{t("account.changePassword.fields.currentPassword")}
					</Label>
					<AppInput
						id="current-password"
						type="password"
						placeholder={t(
							"account.changePassword.placeholders.currentPassword",
						)}
						Icon={<LockIcon size={15} className="text-secondary" />}
						{...register("currentPassword", {
							required: t("form.errors.requiredFields"),
							minLength: {
								value: 8,
								message: t("form.errors.tooShort", { count: 8 }),
							},
						})}
					/>
					<p className={inputErrorStyles}>{errors.currentPassword?.message}</p>
				</div>

				<div className="space-y-2">
					<Label htmlFor="new-password">
						{t("account.changePassword.fields.password")}
					</Label>
					<AppInput
						id="new-password"
						type="password"
						placeholder={t("account.changePassword.placeholders.password")}
						Icon={<LockIcon size={15} className="text-secondary" />}
						{...register("password", {
							required: t("form.errors.requiredFields"),
							minLength: {
								value: 8,
								message: t("form.errors.tooShort", { count: 8 }),
							},
							maxLength: {
								value: 128,
								message: t("form.errors.tooLong", { count: 128 }),
							},
						})}
					/>
					<p className={inputErrorStyles}>{errors.password?.message}</p>
				</div>

				<div className="space-y-2">
					<Label htmlFor="confirm-new-password">
						{t("account.changePassword.fields.confirmPassword")}
					</Label>
					<AppInput
						id="confirm-new-password"
						type="password"
						placeholder={t(
							"account.changePassword.placeholders.confirmPassword",
						)}
						Icon={<LockIcon size={15} className="text-secondary" />}
						{...register("confirmPassword", {
							required: t("form.errors.requiredFields"),
							validate: (value, formValues) =>
								value === formValues.password ||
								t("form.errors.passwordsNotMatch"),
						})}
					/>
					<p className={inputErrorStyles}>{errors.confirmPassword?.message}</p>
				</div>

				<div className="grid grid-cols-2 gap-3 pt-2">
					<Button
						type="button"
						variant="ghost"
						onClick={() => {
							reset();
							setOpen(false);
						}}
					>
						{t("account.changePassword.dialog.cancel")}
					</Button>
					<Button type="submit" disabled={changePasswordMutation.isPending}>
						{changePasswordMutation.isPending
							? t("account.changePassword.dialog.submitting")
							: t("account.changePassword.dialog.confirm")}
					</Button>
				</div>
			</form>
		</AppDialog>
	);
}
