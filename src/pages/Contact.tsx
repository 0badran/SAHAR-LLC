import ContactUsInput from "@/components/forms/ContactUsInput";
import Banner from "@/components/shared/Banner";
import HelpCard from "@/components/shared/cards/HelpCard";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import SectionLabel from "@/components/shared/SectionLabel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
	buildGoogleMapEmbedUrl,
	inputErrorStyles,
	toastError,
	toastSuccess,
} from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import useSetting from "@/hooks/use-setting";
import { useMutation } from "@tanstack/react-query";
import {
	Clock4Icon,
	MailIcon,
	MapPinIcon,
	PhoneIcon,
	SendHorizontalIcon,
	UserRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

interface ContactFormValues {
	name: string;
	mobile: string;
	email: string;
	message: string;
}

export default function Contact() {
	const { t, i18n } = useTranslation();
	const { setting } = useSetting();
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ContactFormValues>({
		defaultValues: {
			name: "",
			mobile: "",
			email: "",
			message: "",
		},
	});

	const contactUsMutation = useMutation({
		mutationFn: (data: ContactFormValues) =>
			fetchHelper({
				route: "/contact-us",
				method: "POST",
				body: JSON.stringify({
					...data,
					message_type: "inquiry",
				}),
			}),
		onSuccess: (res) => {
			toastSuccess(res.message);
			reset();
		},
		onError: (error) => toastError(error.message),
	});

	const onSubmit = (data: ContactFormValues) => {
		contactUsMutation.mutate(data);
	};

	const mapSrc = buildGoogleMapEmbedUrl({
		query: setting?.address,
		language: i18n.language,
		zoom: 13,
	});

	return (
		<main className="space-y-20">
			<Helmet>
				<title>{t("seo.contact.title")}</title>
				<meta name="description" content={t("seo.contact.description")} />
			</Helmet>

			<Header>
				<Navbar />
				<Banner
					title={t("contactPage.banner.title")}
					desc={t("contactPage.banner.description")}
					bannerUrl="/images/contact-hero.webp"
				/>
			</Header>

			<section className="bg-accent/10 py-25 mb-20">
				<div className="container">
					<div className="text-center space-y-4">
						<h2 className="text-2xl sm:text-4xl font-extrabold text-primary">
							{t("contactPage.form.title")}
						</h2>
						<p className="text-black text-sm font-medium sm:text-base">
							{t("contactPage.form.description")}
						</p>
					</div>

					<div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 mt-10">
						<Card className="rounded-4xl p-6 gap-y-8 shadow-none border-none">
							<form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
								<div className="space-y-4">
									<Label className="text-gray">
										{t("contactPage.form.fields.name")}
										<span className="text-destructive">*</span>
									</Label>
									<ContactUsInput
										Icon={<UserRound size={15} />}
										placeholder={t("contactPage.form.placeholders.name")}
										{...register("name", {
											required: t("form.errors.requiredField"),
										})}
									/>
									<p className={inputErrorStyles}>{errors.name?.message}</p>
								</div>
								<div className="space-y-4">
									<Label className="text-gray">
										{t("contactPage.form.fields.phone")}
										<span className="text-destructive">*</span>
									</Label>
									<ContactUsInput
										dir={i18n.dir()}
										Icon={<PhoneIcon size={15} />}
										type="tel"
										placeholder={t("contactPage.form.placeholders.phone")}
										{...register("mobile", {
											required: t("form.errors.requiredField"),
											minLength: {
												value: 6,
												message: t("form.errors.tooShort", { count: 6 }),
											},
											pattern: {
												value: /^\d+$/,
												message: t("form.errors.invalidMobile"),
											},
										})}
									/>
									<p className={inputErrorStyles}>{errors.mobile?.message}</p>
								</div>
								<div className="space-y-4">
									<Label className="text-gray">
										{t("contactPage.form.fields.email")}
									</Label>
									<ContactUsInput
										Icon={<MailIcon size={15} />}
										placeholder={t("contactPage.form.placeholders.email")}
										type="email"
										{...register("email", {
											required: t("form.errors.requiredField"),
											pattern: {
												value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
												message: t("form.errors.invalidEmail"),
											},
										})}
									/>
									<p className={inputErrorStyles}>{errors.email?.message}</p>
								</div>
								<div className="space-y-4">
									<Label className="text-gray">
										{t("contactPage.form.fields.message")}
										<span className="text-destructive">*</span>
									</Label>
									<textarea
										rows={5}
										placeholder={t("contactPage.form.placeholders.message")}
										className="border-b rounded-none shadow-none resize-none w-full outline-none focus:border-primary"
										{...register("message", {
											required: t("form.errors.requiredField"),
										})}
									/>
									<p className={inputErrorStyles}>{errors.message?.message}</p>
								</div>
								<Button
									type="submit"
									disabled={contactUsMutation.isPending}
									className="w-full h-12 rounded-full px-5! justify-between"
								>
									{t("contactPage.form.submit")}
									{contactUsMutation.isPending && "..."}
									<SendHorizontalIcon className="rtl:rotate-180" size={18} />
								</Button>
							</form>
						</Card>

						<Card className="rounded-4xl p-6 gap-y-8 shadow-none border-none">
							<div className="space-y-3 text-primary">
								<span className="text-sm font-medium">
									{t("contactPage.info.label")}
								</span>
								<h3 className="text-2xl md:text-4xl font-medium md:max-w-101">
									{t("contactPage.info.title")}
								</h3>
							</div>

							<div className="space-y-5 text-sm text-black-cu">
								<div className="space-y-3">
									<p className="font-medium text-gray">
										{t("contactPage.info.emailLabel")}
									</p>
									<div className="flex items-start gap-3">
										<div className="size-9 rounded-full bg-accent/15 text-accent flex items-center justify-center">
											<MailIcon className="size-4" />
										</div>
										<p>{setting?.email}</p>
									</div>
								</div>

								<div className="space-y-3">
									<p className="font-medium text-gray">
										{t("contactPage.info.phoneLabel")}
									</p>
									<div className="flex items-start gap-3">
										<div className="size-9 rounded-full bg-accent/15 text-accent flex items-center justify-center">
											<PhoneIcon className="size-4" />
										</div>
										<p>{setting?.whatsapp}</p>
									</div>
								</div>

								<div className="space-y-3">
									<p className="font-medium text-gray">
										{t("contactPage.info.addressLabel")}
									</p>
									<div className="flex items-start gap-3">
										<div className="size-9 rounded-full bg-accent/15 text-accent flex items-center justify-center">
											<MapPinIcon className="size-4" />
										</div>
										<p>{setting?.address}</p>
									</div>
								</div>

								<div className="space-y-3">
									<p className="font-medium text-gray">
										{t("contactPage.info.hoursLabel")}
									</p>
									<div className="flex items-start gap-3">
										<div className="size-9 rounded-full bg-accent/15 text-accent flex items-center justify-center">
											<Clock4Icon className="size-4" />
										</div>
										<p>{t("contactPage.info.hoursValue")}</p>
									</div>
								</div>
							</div>
						</Card>
					</div>
				</div>
			</section>

			<section className="container space-y-10 mb-20">
				<div className="text-center space-y-4">
					<SectionLabel
						text={t("contactPage.map.label")}
						Icon={<MapPinIcon size={16} />}
						center
					/>
					<h2 className="text-2xl sm:text-4xl font-extrabold text-secondary">
						{t("contactPage.map.title")}
					</h2>
					<p className="text-sm sm:text-base font-medium">
						{t("contactPage.map.description")}
					</p>
				</div>

				<div className="rounded-4xl overflow-hidden bg-background-cu">
					<iframe
						className="w-full h-100 xl:h-150"
						src={mapSrc}
						loading="lazy"
						referrerPolicy="no-referrer-when-downgrade"
						title={t("contactPage.map.iframeTitle")}
					/>
				</div>
			</section>

			<HelpCard />
			<Footer />
		</main>
	);
}
