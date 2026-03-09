import AppInput from "@/components/forms/AppInput";
import AppMobileInput from "@/components/forms/AppMobileInput";
import CubeIcon from "@/components/icons/CubeIcon";
import WifiIcon from "@/components/icons/WifiIcon";
import CopyrightSection from "@/components/shared/CopyrightSection";
import fetchHelper from "@/helpers/fetch-helper";
import { inputErrorStyles, toastError, toastSuccess } from "@/helpers";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronDownIcon, UserRoundIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";

interface InstitutionType {
	id: number;
	name?: string;
	name_ar?: string;
	name_en?: string;
}

interface PartnershipFormValues {
	name: string;
	company_name: string;
	number_of_employees: string;
}

export default function BusinessPartnerships() {
	const { t, i18n } = useTranslation();
	const navigate = useNavigate();
	const [mobile, setMobile] = useState("");
	const requireIcon = <span className="text-destructive">*</span>;
	const [institutionTypeId, setInstitutionTypeId] = useState<string>("");
	const [mobileError, setMobileError] = useState("");
	const [institutionTypeError, setInstitutionTypeError] = useState("");
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<PartnershipFormValues>({
		defaultValues: {
			name: "",
			company_name: "",
			number_of_employees: "",
		},
	});

	const { data: institutionTypesResponse, isLoading: institutionTypesLoading } =
		useQuery({
			queryKey: ["/institution-types"],
			queryFn: () =>
				fetchHelper<InstitutionType[]>({
					route: "/institution-types",
				}),
		});

	const institutionTypeOptions = institutionTypesResponse?.data ?? [];

	const businessPartnershipMutation = useMutation({
		mutationFn: (data: {
			name: string;
			mobile: string;
			institution_type_id: string;
			company_name: string;
			number_of_employees: string;
		}) =>
			fetchHelper({
				route: "/business-partnerships",
				method: "POST",
				body: JSON.stringify(data),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			reset();
			setMobile("");
			setInstitutionTypeId("");
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit = (values: PartnershipFormValues) => {
		let hasError = false;

		setMobileError("");
		setInstitutionTypeError("");

		if (!mobile.trim()) {
			setMobileError(t("form.errors.requiredFields"));
			hasError = true;
		} else if (!/^\d{6,}$/.test(mobile.trim())) {
			setMobileError(t("form.errors.invalidMobile"));
			hasError = true;
		}

		if (!institutionTypeId) {
			setInstitutionTypeError(t("form.errors.requiredFields"));
			hasError = true;
		}

		if (hasError) {
			return;
		}

		businessPartnershipMutation.mutate({
			name: values.name,
			mobile: mobile.trim(),
			institution_type_id: institutionTypeId,
			company_name: values.company_name,
			number_of_employees: values.number_of_employees,
		});
	};

	return (
		<div className="bg-background-cu min-h-screen">
			<div className="container pt-16.5 gap-2 flex items-center mb-25">
				<ArrowRight
					className="hover:scale-110 ltr:rotate-180 cursor-pointer stroke-1"
					onClick={() => navigate(-1)}
				/>
				<span>{t("businessPartnerships.title")}</span>
			</div>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className="bg-white container rounded-2xl p-10 lg:p-16.25 space-y-6 mx-auto lg:w-130"
			>
				<div className="space-y-3">
					<Label htmlFor="name">
						{t("businessPartnerships.fields.fullName")}
						{requireIcon}
					</Label>
					<AppInput
						id="name"
						placeholder={t("businessPartnerships.fields.fullNamePlaceholder")}
						Icon={<UserRoundIcon className="text-secondary" size={18} />}
						{...register("name", {
							required: t("form.errors.requiredFields"),
						})}
					/>
					<p className={inputErrorStyles}>{errors.name?.message}</p>
				</div>

				<div className="space-y-3">
					<AppMobileInput value={mobile} onValueChange={setMobile} />
					<p className={inputErrorStyles}>{mobileError}</p>
				</div>

				<div className="space-y-3">
					<Label htmlFor="phone">
						{t("businessPartnerships.fields.organizationType")}
						{requireIcon}
					</Label>

					<Select
						value={institutionTypeId}
						onValueChange={(value) => {
							setInstitutionTypeId(value);
							setInstitutionTypeError("");
						}}
					>
						<SelectTrigger
							Icon={
								<div className="bg-gray size-7 sm:size-9 rounded-full flex justify-center items-center">
									<ChevronDownIcon className="text-white" />
								</div>
							}
							className="w-full ps-12 relative sm:h-13! rounded-full bg-background-cu"
						>
							<SelectValue
								placeholder={t(
									"businessPartnerships.fields.organizationTypePlaceholder",
								)}
							/>
							<div className="absolute inset-y-0 start-3 flex items-center gap-2">
								<CubeIcon className="text-primary" />
								<span className="text-black/10">|</span>
							</div>
						</SelectTrigger>
						<SelectContent className="pb-3 px-3">
							{institutionTypesLoading ? (
								<div className="px-3 py-4 text-sm text-gray">...</div>
							) : (
								institutionTypeOptions.map((item) => (
									<SelectItem
										className="bg-accent/10 h-12 mt-3 rounded-3xl text-primary"
										key={item.id}
										value={String(item.id)}
									>
										{i18n.language === "ar"
											? item.name_ar || item.name || item.name_en || "-"
											: item.name_en || item.name || item.name_ar || "-"}
									</SelectItem>
								))
							)}
						</SelectContent>
					</Select>
					<p className={inputErrorStyles}>{institutionTypeError}</p>
				</div>

				<div className="space-y-3">
					<Label htmlFor="companyName">
						{t("businessPartnerships.fields.companyName")}
						{requireIcon}
					</Label>
					<AppInput
						id="companyName"
						placeholder={t(
							"businessPartnerships.fields.companyNamePlaceholder",
						)}
						Icon={<WifiIcon className="text-primary" size={18} />}
						{...register("company_name", {
							required: t("form.errors.requiredFields"),
						})}
					/>
					<p className={inputErrorStyles}>{errors.company_name?.message}</p>
				</div>
				<div className="space-y-3">
					<Label htmlFor="numberOfEmployees">
						{t("businessPartnerships.fields.employeesCount")}
						{requireIcon}
					</Label>
					<AppInput
						id="numberOfEmployees"
						type="number"
						min={1}
						placeholder={t("businessPartnerships.fields.employeesCount")}
						{...register("number_of_employees", {
							required: t("form.errors.requiredFields"),
							pattern: {
								value: /^\d+$/,
								message: t("form.errors.requiredFields"),
							},
						})}
					/>
					<p className={inputErrorStyles}>
						{errors.number_of_employees?.message}
					</p>
				</div>
				<Button
					type="submit"
					disabled={businessPartnershipMutation.isPending}
					className="w-full bg-black-cu rounded-full"
				>
					{t("businessPartnerships.submit")}
					{businessPartnershipMutation.isPending && "..."}
				</Button>
			</form>
			<CopyrightSection />
		</div>
	);
}
