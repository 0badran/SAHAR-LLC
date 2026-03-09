import AppInput from "@/components/forms/AppInput";
import AppMobileInput from "@/components/forms/AppMobileInput";
import AppDialog from "@/components/dialogs/AppDialog";
import ChangePasswordDialog from "@/components/dialogs/ChangePasswordDialog.tsx";
import CloudDownloadIcon from "@/components/icons/CloudDownloadIcon";
import MailIcon from "@/components/icons/MailIcon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { objectToFormData, toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import useAuth from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserRoundIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface Inputs {
	name: string;
	email: string;
	mobile: string;
}

export default function AccountForm() {
	const { t } = useTranslation();
	const { user, setUser, deleteAccount, isDeletingAccount } = useAuth();
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const queryClient = useQueryClient();

	const { handleSubmit, register, reset } = useForm<Inputs>({
		defaultValues: {
			name: user?.name || "",
			email: user?.email || "",
			mobile: user?.mobile || "",
		},
	});

	useEffect(() => {
		reset({
			name: user?.name || "",
			email: user?.email || "",
			mobile: user?.mobile || "",
		});
	}, [reset, user]);

	const imagePreview = useMemo(() => {
		if (!imageFile) return "";
		return URL.createObjectURL(imageFile);
	}, [imageFile]);

	useEffect(() => {
		return () => {
			if (imagePreview) URL.revokeObjectURL(imagePreview);
		};
	}, [imagePreview]);

	const updateProfileMutation = useMutation({
		mutationFn: (payload: Inputs & { image?: File }) =>
			fetchHelper({
				route: "/edit-profile",
				method: "POST",
				body: objectToFormData(payload),
				isFormData: true,
				tokenRequire: true,
			}),
		onSuccess: (res, variables) => {
			toastSuccess(res.message);
			queryClient.invalidateQueries({ queryKey: ["/get-profile"] });
			if (user) {
				setUser({
					...user,
					name: variables.name,
					email: variables.email,
					mobile: variables.mobile,
				});
			}
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit: SubmitHandler<Inputs> = (data) => {
		updateProfileMutation.mutate({
			...data,
			...(imageFile ? { image: imageFile } : {}),
		});
	};

	const onConfirmDeleteAccount = async () => {
		try {
			await deleteAccount();
			setDeleteDialogOpen(false);
		} catch {
			return;
		}
	};

	const userImage = user?.image ?? "";
	const displayImage = imagePreview || userImage;
	const avatarClass = "size-19 shrink-0 rounded-full border";

	return (
		<div className="space-y-5">
			<div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white rounded-2xl px-10 py-3.5">
				{/* Avatar */}
				<div className="flex items-center gap-3">
					{displayImage ? (
						<img
							src={displayImage}
							alt="img"
							width={75}
							height={75}
							loading="lazy"
							onError={(e) => {
								e.currentTarget.src = "/images/logo.svg";
							}}
							className={avatarClass}
						/>
					) : (
						<label
							htmlFor="avatar-upload"
							className={cn(
								avatarClass,
								"bg-background-cu flex items-center justify-center text-accent cursor-pointer",
							)}
						>
							<CloudDownloadIcon size={26} />
						</label>
					)}
					<div className="space-y-3">
						<h3 className="font-extrabold text-xs">
							<label
								htmlFor="avatar-upload"
								className="text-accent cursor-pointer hover:underline underline-offset-4"
							>
								{t("form.labels.uploadClick")}
							</label>{" "}
							{t("form.labels.uploadAvatar")}
						</h3>
						<p className="text-gray text-xs">{t("form.labels.avatarHint")}</p>
					</div>
					<input
						type="file"
						id="avatar-upload"
						className="hidden"
						accept="image/*"
						onChange={(e) => {
							const file = e.target.files?.[0] ?? null;
							setImageFile(file);
						}}
					/>
				</div>

				{/* Actions */}
				<div className="flex items-center gap-3">
					<label
						htmlFor="avatar-upload"
						className={cn(
							avatarClass,
							"bg-background-cu flex items-center text-gray justify-center size-12 cursor-pointer",
						)}
					>
						<CloudDownloadIcon size={16} />
						<span className="sr-only">{t("form.labels.uploadNewAvatar")}</span>
					</label>
					{/* Remove image button */}
					{/* <button
						type="button"
						onClick={() => setImageFile(null)}
						className={cn(
							avatarClass,
							"bg-destructive/10 border-none text-destructive flex items-center justify-center size-12 cursor-pointer",
						)}
					>
						<Trash2Icon size={16} />
						<span className="sr-only">{t("form.labels.deleteAvatar")}</span>
					</button> */}
				</div>
			</div>

			<div className="bg-white p-10 rounded-2xl">
				<form
					className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5"
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className="space-y-3">
						<Label htmlFor="name">{t("form.labels.fullName")}</Label>
						<AppInput
							id="name"
							placeholder={t("form.placeholders.fullName")}
							Icon={
								<UserRoundIcon className="text-secondary size-6 stroke-1" />
							}
							{...register("name")}
						/>
					</div>

					<div className="space-y-3">
						<Label htmlFor="email">{t("form.labels.email")}</Label>
						<AppInput
							id="email"
							placeholder={t("form.placeholders.email")}
							Icon={<MailIcon className="text-secondary size-6 *:stroke-1" />}
							{...register("email")}
						/>
					</div>

					<AppMobileInput {...register("mobile")} />

					<Button
						disabled={updateProfileMutation.isPending}
						className="col-span-full rounded-full mt-7 bg-black-cu hover:bg-black-cu/80 cursor-pointer"
					>
						{t("form.labels.saveChanges")}
						{updateProfileMutation.isPending && "..."}
					</Button>
				</form>
				<div className="flex flex-wrap gap-3 mt-6">
					<ChangePasswordDialog />

					<AppDialog
						open={deleteDialogOpen}
						onOpenChange={setDeleteDialogOpen}
						heading={t("account.deleteAccount.dialog.heading")}
						className="sm:max-w-md"
						trigger={
							<Button
								type="button"
								variant="destructive"
								className="rounded-full w-fit"
							>
								{t("account.deleteAccount.trigger")}
							</Button>
						}
					>
						<div className="space-y-5">
							<p className="text-xs text-gray">
								{t("account.deleteAccount.dialog.description")}
							</p>
							<div className="grid grid-cols-2 gap-3">
								<Button
									type="button"
									variant="ghost"
									onClick={() => setDeleteDialogOpen(false)}
								>
									{t("account.deleteAccount.dialog.cancel")}
								</Button>
								<Button
									type="button"
									variant="destructive"
									onClick={onConfirmDeleteAccount}
									disabled={isDeletingAccount}
								>
									{isDeletingAccount
										? t("account.deleteAccount.dialog.deleting")
										: t("account.deleteAccount.dialog.confirm")}
								</Button>
							</div>
						</div>
					</AppDialog>
				</div>
			</div>
		</div>
	);
}
