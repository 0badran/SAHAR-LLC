import AppDialog from "@/components/dialogs/AppDialog";
import AppInput from "@/components/forms/AppInput";
import AppMobileInput from "@/components/forms/AppMobileInput";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	AlertTriangleIcon,
	Loader,
	Loader2Icon,
	LocationEditIcon,
	SearchIcon,
	StarIcon,
	UserRoundIcon,
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

interface NominatimSearchItem {
	lat: string;
	lon: string;
	display_name: string;
}

type AddressDetails = {
	id: number;
	lat?: string;
	long?: string;
	location?: string;
	home_address?: string;
	building_number?: string;
	floor_number?: string;
	description?: string;
	full_name?: string;
	mobile_number?: string;
	contact_name?: string;
	contact_mobile?: string;
	address_label?: string | null;
	address_details?: string | null;
	apartment_number?: string | null;
	detailed_address?: string | null;
	notes?: string | null;
};

const DEFAULT_MAP_LOCATION = {
	lat: 24.7136,
	long: 46.6753,
};

export default function AccountAddAddress() {
	const { i18n, t } = useTranslation();
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const { id } = useParams();
	const isEditMode = Boolean(id);
	const [searchText, setSearchText] = useState("");
	const [searchResults, setSearchResults] = useState<NominatimSearchItem[]>([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false);
	const [isCurrentLocationLoaded, setIsCurrentLocationLoaded] = useState(false);
	const [dialogOpen, setDialogOpen] = useState(false);

	const [selectedLocation, setSelectedLocation] = useState({
		lat: DEFAULT_MAP_LOCATION.lat,
		long: DEFAULT_MAP_LOCATION.long,
		location: "",
	});

	const [formValues, setFormValues] = useState({
		home_address: "",
		building_number: "",
		floor_number: "",
		description: "",
		contact_name: "",
		contact_mobile: "",
	});

	const mapSrc = useMemo(() => {
		const lang = i18n.resolvedLanguage ?? i18n.language ?? "en";
		return `https://maps.google.com/maps?q=${selectedLocation.lat},${selectedLocation.long}&z=15&output=embed&hl=${lang}`;
	}, [
		i18n.language,
		i18n.resolvedLanguage,
		selectedLocation.lat,
		selectedLocation.long,
	]);

	const addressDetailsApi = useQuery({
		queryKey: ["address-details", id],
		enabled: isEditMode,
		queryFn: () =>
			fetchHelper<AddressDetails>({
				route: `/addresses/${id}`,
				tokenRequire: true,
			}),
	});

	useEffect(() => {
		if (!isEditMode || !addressDetailsApi.data?.data) {
			return;
		}

		const address = addressDetailsApi.data.data;
		const parsedLat = Number(address.lat);
		const parsedLong = Number(address.long);
		const lat = Number.isFinite(parsedLat)
			? parsedLat
			: DEFAULT_MAP_LOCATION.lat;
		const long = Number.isFinite(parsedLong)
			? parsedLong
			: DEFAULT_MAP_LOCATION.long;
		const location =
			address.location?.trim() ||
			address.home_address?.trim() ||
			address.address_label?.trim() ||
			`${lat}, ${long}`;

		setSelectedLocation({ lat, long, location });
		setSearchText(location);
		setIsCurrentLocationLoaded(true);
		setFormValues({
			home_address: address.home_address ?? address.address_label ?? location,
			building_number: address.building_number ?? address.address_details ?? "",
			floor_number: address.floor_number ?? address.apartment_number ?? "",
			description:
				address.description ?? address.notes ?? address.detailed_address ?? "",
			contact_name: address.full_name ?? address.contact_name ?? "",
			contact_mobile: address.mobile_number ?? address.contact_mobile ?? "",
		});
	}, [addressDetailsApi.data?.data, isEditMode]);

	const addAddressApi = useMutation({
		mutationFn: () =>
			fetchHelper({
				route: isEditMode ? `/addresses/${id}` : "/addresses",
				method: "POST",
				tokenRequire: true,
				body: JSON.stringify({
					...(isEditMode ? { _method: "PUT" } : {}),
					home_address: formValues.home_address,
					building_number: formValues.building_number,
					floor_number: formValues.floor_number,
					description: formValues.description,
					mobile_number: formValues.contact_mobile,
					full_name: formValues.contact_name,
					lat: String(selectedLocation.lat),
					long: String(selectedLocation.long),
					location: selectedLocation.location,
				}),
			}),
		onSuccess: async (res) => {
			await queryClient.invalidateQueries({ queryKey: ["addresses"] });
			await queryClient.invalidateQueries({
				queryKey: ["addresses", "checkout"],
			});
			toastSuccess(res.message);
			setDialogOpen(false);
			navigate("/account/addresses");
		},
		onError: (error: { message?: string }) => {
			toastError(error?.message ?? t("account.addAddress.errors.saveFailed"));
		},
	});

	const applySelectedLocation = (location: NominatimSearchItem) => {
		setSelectedLocation({
			lat: Number(location.lat),
			long: Number(location.lon),
			location: location.display_name,
		});
		setSearchText(location.display_name);
		setSearchResults([]);
	};

	const searchLocation = async (event?: FormEvent<HTMLFormElement>) => {
		event?.preventDefault();
		if (!searchText.trim()) {
			setSearchResults([]);
			return;
		}

		setSearchLoading(true);
		try {
			const lang = i18n.resolvedLanguage ?? i18n.language ?? "en";
			const params = new URLSearchParams({
				q: searchText,
				format: "json",
				limit: "5",
				"accept-language": lang,
			});

			const response = await fetch(
				`https://nominatim.openstreetmap.org/search?${params.toString()}`,
			);
			if (!response.ok) {
				throw new Error();
			}

			const results = (await response.json()) as NominatimSearchItem[];
			setSearchResults(results);
			if (results.length === 1) {
				applySelectedLocation(results[0]);
			}
		} catch {
			toastError(t("account.addAddress.errors.searchFailed"));
		} finally {
			setSearchLoading(false);
		}
	};

	const useCurrentLocation = () => {
		if (!navigator.geolocation) {
			toastError(t("account.addAddress.errors.geolocationNotSupported"));
			return;
		}

		setIsUsingCurrentLocation(true);
		setIsCurrentLocationLoaded(false);

		navigator.geolocation.getCurrentPosition(
			async (position) => {
				const lat = position.coords.latitude;
				const long = position.coords.longitude;
				try {
					const lang = i18n.resolvedLanguage ?? i18n.language ?? "en";
					const params = new URLSearchParams({
						lat: String(lat),
						lon: String(long),
						format: "json",
						"accept-language": lang,
					});
					const response = await fetch(
						`https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
					);
					const locationData = (await response.json()) as {
						display_name?: string;
					};

					setSelectedLocation({
						lat,
						long,
						location: locationData.display_name ?? `${lat}, ${long}`,
					});
					setIsCurrentLocationLoaded(true);
					setSearchText(locationData.display_name ?? "");
					setSearchResults([]);
				} catch {
					setSelectedLocation({
						lat,
						long,
						location: `${lat}, ${long}`,
					});
					setIsCurrentLocationLoaded(true);
					setSearchResults([]);
				} finally {
					setIsUsingCurrentLocation(false);
				}
			},
			() => {
				toastError(t("account.addAddress.errors.currentLocationFailed"));
				setIsUsingCurrentLocation(false);
				setIsCurrentLocationLoaded(false);
			},
		);
	};

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!formValues.home_address.trim()) {
			toastError(t("account.addAddress.errors.homeAddressRequired"));
			return;
		}

		addAddressApi.mutate();
	};

	const onDialogOpenChange = (open: boolean) => {
		if (open) {
			setFormValues((prev) => ({
				...prev,
				home_address: selectedLocation.location || prev.home_address,
				description: isEditMode
					? prev.description
					: prev.description || selectedLocation.location,
			}));
		}

		setDialogOpen(open);
	};

	const deliveryHint = t("account.addAddress.deliveryHint");

	if (isEditMode && addressDetailsApi.isLoading) {
		return (
			<div className="min-h-40 flex items-center justify-center">
				<Loader2Icon className="size-5 animate-spin text-primary" />
			</div>
		);
	}

	return (
		<div className="space-y-9">
			<h2 className="text-gray font-bold">
				{isEditMode
					? t("account.addAddress.editTitle")
					: t("account.addAddress.title")}
			</h2>

			<div className="relative">
				<div className="absolute px-9 top-9 w-full flex flex-col *:w-full sm:*:w-auto sm:flex-row items-center gap-3">
					<form className="flex-1" onSubmit={searchLocation}>
						<AppInput
							Icon={<SearchIcon />}
							placeholder={t("account.addAddress.searchPlaceholder")}
							bgWhite
							value={searchText}
							onValueChange={setSearchText}
							readOnly
							disabled
						/>
					</form>
					<Button
						variant="accent"
						className="bg-accent/40! cursor-pointer text-xs text-secondary"
						onClick={useCurrentLocation}
						disabled={isUsingCurrentLocation || searchLoading}
					>
						{isUsingCurrentLocation ? (
							<Loader className="animate-spin" />
						) : (
							<StarIcon />
						)}
						<span className="text-black/10">|</span>
						{isEditMode
							? t("account.addAddress.updateCurrentLocation")
							: isCurrentLocationLoaded
								? t("account.addAddress.currentLocationLoaded")
								: t("account.addAddress.useCurrentLocation")}
					</Button>
				</div>
				{searchResults.length > 0 ? (
					<div className="absolute top-24 px-9 w-full z-20">
						<div className="bg-white rounded-2xl p-2 shadow-sm border max-h-48 overflow-auto">
							{searchResults.map((item) => (
								<button
									type="button"
									key={`${item.lat}-${item.lon}`}
									onClick={() => applySelectedLocation(item)}
									className="w-full text-start px-3 py-2 rounded-xl hover:bg-background-cu text-xs text-gray"
								>
									{item.display_name}
								</button>
							))}
						</div>
					</div>
				) : null}
				<iframe
					src={mapSrc}
					width="100%"
					height="610"
					style={{ border: 0 }}
					allowFullScreen
					loading="lazy"
					referrerPolicy="no-referrer-when-downgrade"
					className="rounded-[40px] w-full h-152.5"
					title={t("account.addAddress.mapIframeTitle")}
				/>
				<div className="absolute bottom-9 px-9 w-full flex flex-col *:w-full sm:*:w-auto sm:flex-row items-center justify-between gap-3">
					<div className="bg-white rounded-lg px-5 py-2 max-w-sm flex items-center gap-3">
						<div className="bg-primary size-10 sm:size-14 shrink-0 rounded-xl flex items-center justify-center">
							<AlertTriangleIcon
								size={18}
								className="fill-white text-primary"
							/>
						</div>
						<p
							className="text-gray text-[8px] sm:text-[10px] line-clamp-4 font-semibold"
							title={deliveryHint}
						>
							{deliveryHint}
						</p>
					</div>

					<AppDialog
						open={dialogOpen}
						onOpenChange={onDialogOpenChange}
						trigger={
							<Button className="rounded-full p-4! cursor-pointer">
								{isEditMode
									? t("account.addAddress.updateLocation")
									: t("account.addAddress.confirmLocation")}
								<LocationEditIcon size={18} />
							</Button>
						}
						className="sm:max-w-lg"
						heading={
							isEditMode
								? t("account.addAddress.editDialogHeading")
								: t("account.addAddress.dialogHeading")
						}
					>
						<form className="space-y-5" onSubmit={onSubmit}>
							<div>
								<label
									htmlFor="address"
									className="text-xs font-bold text-primary block mb-5"
								>
									{t("account.addAddress.labels.homeAddress")}
								</label>
								<AppInput
									id="address"
									placeholder={t("account.addAddress.placeholders.homeAddress")}
									value={formValues.home_address}
									onValueChange={(value) =>
										setFormValues((prev) => ({ ...prev, home_address: value }))
									}
								/>
							</div>
							<div className="grid sm:grid-cols-2 gap-5">
								<label
									htmlFor="address-info"
									className="text-xs font-bold text-primary block col-span-full"
								>
									{t("account.addAddress.labels.addressInfo")}
								</label>
								<AppInput
									id="address-info"
									placeholder={t(
										"account.addAddress.placeholders.buildingNumber",
									)}
									value={formValues.building_number}
									onValueChange={(value) =>
										setFormValues((prev) => ({
											...prev,
											building_number: value,
										}))
									}
								/>
								<AppInput
									placeholder={t("account.addAddress.placeholders.floorNumber")}
									value={formValues.floor_number}
									onValueChange={(value) =>
										setFormValues((prev) => ({
											...prev,
											floor_number: value,
										}))
									}
								/>
								<Textarea
									className="placeholder:text-xs placeholder:text-gray col-span-full bg-background-cu border-none min-h-25"
									placeholder={t("account.addAddress.placeholders.description")}
									value={formValues.description}
									onChange={(event) =>
										setFormValues((prev) => ({
											...prev,
											description: event.target.value,
										}))
									}
								/>
							</div>
							<div className="space-y-5">
								<label
									htmlFor="contact-info"
									className="text-xs font-bold text-primary block col-span-full"
								>
									{t("account.addAddress.labels.contactInfo")}
								</label>
								<AppInput
									id="contact-info"
									placeholder={t("account.addAddress.placeholders.contactName")}
									value={formValues.contact_name}
									onValueChange={(value) =>
										setFormValues((prev) => ({ ...prev, contact_name: value }))
									}
									Icon={
										<UserRoundIcon className="text-secondary size-6 stroke-1" />
									}
								/>
								<AppMobileInput
									withoutLabel
									value={formValues.contact_mobile}
									onValueChange={(value) =>
										setFormValues((prev) => ({
											...prev,
											contact_mobile: value,
										}))
									}
								/>
							</div>
							<Button
								type="submit"
								variant="accent"
								className="w-full rounded-full cursor-pointer"
								disabled={addAddressApi.isPending}
							>
								{addAddressApi.isPending
									? isEditMode
										? t("account.addAddress.updateAddressPending")
										: t("account.addAddress.saveAddressPending")
									: isEditMode
										? t("account.addAddress.updateAddress")
										: t("account.addAddress.saveAddress")}
							</Button>
						</form>
					</AppDialog>
				</div>
			</div>
		</div>
	);
}
