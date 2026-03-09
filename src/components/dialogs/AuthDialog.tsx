import { inputErrorStyles } from "@/helpers";
import useAuth from "@/hooks/use-auth";
import { UserRound, XIcon } from "lucide-react";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import AppInput from "../forms/AppInput";
import AppMobileInput from "../forms/AppMobileInput";
import ArrowIcon from "../icons/ArrowIcon";
import LockIcon from "../icons/LockIcon";
import MailIcon from "../icons/MailIcon";
import ImageFallback from "../shared/ImageFallback";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import ResetPasswordDialog from "./ResetPasswordDialog";
import VerifyOtpDialog from "./VerifyOtpDialog";

const RequiredIcon = () => <span className="text-destructive">*</span>;
type DialogMode = "login" | "signup";

interface LoginInputs {
	mobile: string;
	password: string;
}

export default function AuthDialog({
	open,
	onOpenChange,
	mode = "login",
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	mode?: DialogMode;
}) {
	const { t } = useTranslation();
	const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
	const [activeDialogOverride, setActiveDialogOverride] =
		useState<DialogMode | null>(null);
	const activeDialog = activeDialogOverride ?? mode;
	const { login, isLoading } = useAuth();

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
	} = useForm<LoginInputs>({
		defaultValues: {
			mobile: "",
			password: "",
		},
	});

	const onSubmit: SubmitHandler<LoginInputs> = async (data) => {
		await login({
			mobile: data.mobile,
			password: data.password,
		});
		onOpenChange(false);
	};

	const handleClose = (nextOpen: boolean) => {
		reset();
		if (!nextOpen) {
			setActiveDialogOverride(null);
			onOpenChange(false);
		}
	};

	return (
		<>
			<Dialog
				open={open && activeDialog === "login"}
				onOpenChange={handleClose}
			>
				<DialogContent
					showCloseButton={false}
					className="lg:px-20 lg:py-15 lg:rounded-[40px]"
				>
					<DialogHeader>
						<ImageFallback
							src="/images/logo-titled.svg"
							className="w-19 h-28 mx-auto"
							alt="logo with title"
							width={76}
							height={112}
						/>

						<ImageFallback
							src="/images/waving-hand.gif"
							className="size-10 mx-auto"
							alt="waving hand"
							width={38}
							height={38}
						/>
						<DialogTitle className="text-center text-2xl font-bold mt-4 text-primary">
							{t("authDialog.login.title")}
						</DialogTitle>
						<DialogDescription className="text-center text-sm text-gray mt-2">
							{t("authDialog.login.description")}
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleSubmit(onSubmit)}>
						<div className="">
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
							<p className={inputErrorStyles}>{errors.mobile?.message}</p>
						</div>

						<div className="space-y-3 mt-6">
							<Label htmlFor="password">
								{t("form.labels.password")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="password"
								type="password"
								placeholder={t("form.placeholders.password")}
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

						<div className="flex items-center text-gray justify-between text-[10px]">
							<label className="flex items-center gap-2 font-bold">
								<input type="checkbox" className="size-5" />
								{t("authDialog.login.rememberMe")}
							</label>
							<Button
								variant="link"
								type="button"
								onClick={() => {
									onOpenChange(false);
									setShowResetPasswordDialog(true);
								}}
								className="font-bold text-[10px] p-0 m-0"
							>
								{t("authDialog.login.forgotPassword")}
							</Button>
						</div>

						<Button
							type="submit"
							disabled={isLoading}
							className="sm:h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90"
						>
							{t("authDialog.login.submit")} {isLoading && "..."}
						</Button>
					</form>
					<DialogFooter>
						<div className="flex mx-auto text-center text-xs font-light">
							{t("authDialog.login.noAccount")}
							<button
								className="text-accent ms-1 font-medium cursor-pointer hover:underline underline-offset-5"
								onClick={() => {
									setActiveDialogOverride("signup");
								}}
							>
								{t("authDialog.login.createNew")}
							</button>
						</div>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<SignupDialog
				open={open && activeDialog === "signup"}
				onOpenChange={handleClose}
				onBackToLogin={() => setActiveDialogOverride("login")}
			/>

			<ResetPasswordDialog
				open={showResetPasswordDialog}
				onOpenChange={setShowResetPasswordDialog}
			/>
		</>
	);
}

interface SignupInputs {
	name: string;
	email: string;
	mobile: string;
	password: string;
	confirmPassword: string;
	consent: boolean;
}

export function SignupDialog({
	open,
	onOpenChange,
	onBackToLogin,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onBackToLogin: () => void;
}) {
	const { t } = useTranslation();
	const { signup, isLoading } = useAuth();
	const [showOtpDialog, setShowOtpDialog] = useState(false);
	const [otpMobile, setOtpMobile] = useState("");
	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
	} = useForm<SignupInputs>({
		defaultValues: {
			name: "",
			email: "",
			mobile: "",
			password: "",
			confirmPassword: "",
			consent: false,
		},
	});

	const onSubmit: SubmitHandler<SignupInputs> = async (data) => {
		await signup({
			...data,
			password_confirmation: data.confirmPassword,
		});
		setOtpMobile(data.mobile);
		onOpenChange(false);
		setShowOtpDialog(true);
		reset();
	};

	const handleSignupOpenChange = (nextOpen: boolean) => {
		reset();
		if (!nextOpen) {
			setShowOtpDialog(false);
			onOpenChange(false);
		}
	};

	return (
		<>
			<Dialog
				open={open && !showOtpDialog}
				onOpenChange={handleSignupOpenChange}
			>
				<DialogContent
					showCloseButton={false}
					className="lg:px-20 lg:py-15 lg:rounded-[40px]"
				>
					<DialogHeader className="mb-6">
						<div className="flex items-center justify-between">
							<DialogTitle className="text-start text-xl font-bold text-primary flex items-center gap-2">
								<button
									onClick={() => {
										onBackToLogin();
									}}
									title={t("auth.login")}
								>
									<ArrowIcon
										size={14}
										className="transition-all duration-500 cursor-pointer hover:scale-110 ltr:rotate-180"
									/>
								</button>
								{t("authDialog.signup.title")}
							</DialogTitle>

							<DialogClose asChild>
								<XIcon
									size={18}
									className="transition-all duration-500 cursor-pointer hover:rotate-360 hover:text-destructive"
								/>
							</DialogClose>
						</div>
					</DialogHeader>

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
						<div className="space-y-3">
							<Label htmlFor="signup-name">
								{t("form.labels.fullName")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="signup-name"
								placeholder={t("form.placeholders.fullName")}
								Icon={<UserRound size={17} className="text-secondary" />}
								{...register("name", {
									required: t("form.errors.requiredFields"),
								})}
							/>
							<p className={inputErrorStyles}>{errors.name?.message}</p>
						</div>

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
							<p className={inputErrorStyles}>{errors.mobile?.message}</p>
						</div>

						<div className="space-y-3 mt-6">
							<Label htmlFor="signup-email">
								{t("form.labels.email")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="signup-email"
								type="email"
								required
								placeholder={t("form.placeholders.email")}
								Icon={<MailIcon size={17} className="text-secondary" />}
								{...register("email", {
									required: t("form.errors.requiredFields"),
								})}
							/>
							<p className={inputErrorStyles}>{errors.email?.message}</p>
						</div>

						<div className="space-y-3 mt-6">
							<Label htmlFor="signup-password">
								{t("form.labels.password")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="signup-password"
								type="password"
								placeholder={t("form.placeholders.password")}
								Icon={<LockIcon size={17} className="text-secondary" />}
								{...register("password", {
									required: t("form.errors.requiredFields"),
									minLength: {
										message: t("form.errors.tooShort", { count: 8 }),
										value: 8,
									},
									maxLength: {
										message: t("form.errors.tooLong", { count: 128 }),
										value: 128,
									},
								})}
							/>
							<p className={inputErrorStyles}>{errors.password?.message}</p>
						</div>

						<div className="space-y-3 mt-6">
							<Label htmlFor="signup-confirm-password">
								{t("form.labels.confirmPassword")}
								<RequiredIcon />
							</Label>
							<AppInput
								id="signup-confirm-password"
								type="password"
								placeholder={t("form.placeholders.confirmPassword")}
								Icon={<LockIcon size={17} className="text-secondary" />}
								{...register("confirmPassword", {
									validate: (value, formValues) =>
										value === formValues.password ||
										t("form.errors.passwordsNotMatch"),
								})}
							/>
							<p className={inputErrorStyles}>
								{errors.confirmPassword?.message}
							</p>
						</div>
						<div>
							<div className="flex gap-2 mt-6 text-xs">
								<input
									type="checkbox"
									className="size-5 shrink-0"
									{...register("consent", {
										required: t("form.errors.acceptTerms"),
									})}
								/>
								<p className="text-gray">
									{t("authDialog.signup.consentPrefix")} "
									<span className="text-black">
										{t("authDialog.signup.submit")}
									</span>
									" {t("authDialog.signup.consentMiddle")}{" "}
									<Link
										to="/terms"
										className="font-extrabold text-black hover:underline hover:underline-offset-5"
									>
										{t("common.links.terms")}
									</Link>{" "}
									{t("common.and")}{" "}
									<Link
										to="/privacy"
										className="font-extrabold text-black hover:underline hover:underline-offset-5"
									>
										{t("common.links.privacy")}
									</Link>
								</p>
							</div>
							<p className={inputErrorStyles}>{errors.consent?.message}</p>
						</div>
						<Button
							type="submit"
							disabled={isLoading}
							className="h-13 w-full rounded-full bg-black-cu text-xs font-extrabold hover:bg-black-cu/90 mt-6"
						>
							{t("authDialog.signup.submit")} {isLoading && "..."}
						</Button>
					</form>
				</DialogContent>
			</Dialog>

			<VerifyOtpDialog
				open={showOtpDialog}
				onOpenChange={setShowOtpDialog}
				mobile={otpMobile}
			/>
		</>
	);
}
