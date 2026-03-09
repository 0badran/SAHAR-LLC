import AppDialog from "@/components/dialogs/AppDialog";
import EmptyCard from "@/components/shared/EmptyCard";
import LocationPinIcon from "@/components/icons/LocationPinIcon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toastError, toastSuccess } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, EditIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

type AddressItem = {
	id: number;
	lat: string;
	long: string;
	location: string;
	address_label: string | null;
	address_details: string | null;
	neighbourhood: string | null;
	apartment_number: string | null;
	detailed_address: string | null;
	notes: string | null;
	is_default: number;
};

function AddressCardSkeleton() {
	return (
		<div className="bg-[#EEF2FF] p-5 rounded-xl space-y-5">
			<div className="flex items-center justify-between gap-2">
				<Skeleton className="h-3 w-24" />
				<div className="flex items-center gap-3">
					<Skeleton className="h-3 w-16" />
					<Skeleton className="h-3 w-16" />
				</div>
			</div>

			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-2.5 flex-1">
					<Skeleton className="size-5 rounded-full" />
					<div className="space-y-2 flex-1">
						<Skeleton className="h-4 w-40" />
						<Skeleton className="h-3 w-56" />
					</div>
				</div>
				<Skeleton className="size-5 rounded-full" />
			</div>
		</div>
	);
}

function AddressCard({
	address,
	onDelete,
	onSetDefault,
	isDeleting,
	isSettingDefault,
}: {
	address: AddressItem;
	onDelete: (id: number) => Promise<boolean>;
	onSetDefault: (id: number) => Promise<boolean>;
	isDeleting: boolean;
	isSettingDefault: boolean;
}) {
	const { t } = useTranslation();
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [setDefaultDialogOpen, setSetDefaultDialogOpen] = useState(false);

	const title =
		address.address_label ||
		address.detailed_address ||
		address.location ||
		"-";

	const details =
		address.address_details ||
		address.neighbourhood ||
		address.notes ||
		address.apartment_number ||
		"توصيل إلى المنزل";

	const isDefault = Number(address.is_default) === 1;

	const onConfirmDelete = async () => {
		const isDeleted = await onDelete(address.id);
		if (isDeleted) {
			setDeleteDialogOpen(false);
		}
	};

	const onConfirmSetDefault = async () => {
		const isUpdated = await onSetDefault(address.id);
		if (isUpdated) {
			setSetDefaultDialogOpen(false);
		}
	};

	return (
		<div className="bg-[#EEF2FF] p-5 rounded-xl">
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs font-light text-gray">
					{t("account.addressesList.addressLabel")}
				</span>
				<div className="flex items-center gap-3">
					{!isDefault ? (
						<AppDialog
							open={setDefaultDialogOpen}
							onOpenChange={setSetDefaultDialogOpen}
							heading={t("account.addressesList.setDefaultDialog.heading")}
							className="sm:max-w-md"
							trigger={
								<button
									type="button"
									className="flex items-center hover:opacity-80 gap-1 text-accent font-light text-xs cursor-pointer"
								>
									{t("account.addressesList.setDefault")}
								</button>
							}
						>
							<div className="space-y-5">
								<p className="text-xs text-gray">
									{t("account.addressesList.setDefaultDialog.description")}
								</p>
								<div className="grid grid-cols-2 gap-3">
									<Button
										type="button"
										variant="ghost"
										onClick={() => setSetDefaultDialogOpen(false)}
									>
										{t("account.addressesList.setDefaultDialog.cancel")}
									</Button>
									<Button
										type="button"
										onClick={onConfirmSetDefault}
										disabled={isSettingDefault}
									>
										{isSettingDefault
											? t("account.addressesList.setDefaultDialog.setting")
											: t("account.addressesList.setDefaultDialog.confirm")}
									</Button>
								</div>
							</div>
						</AppDialog>
					) : null}

					<Link
						to={`/account/addresses/${address.id}`}
						className="flex items-center hover:opacity-80 gap-1 text-black-cu font-light text-xs cursor-pointer"
					>
						{t("account.addressesList.edit")}
						<EditIcon className="size-3.5" />
					</Link>

					<AppDialog
						open={deleteDialogOpen}
						onOpenChange={setDeleteDialogOpen}
						heading={t("account.addressesList.deleteDialog.heading")}
						className="sm:max-w-md"
						trigger={
							<button
								type="button"
								className="flex items-center hover:opacity-80 gap-1 text-destructive font-light text-xs cursor-pointer"
							>
								{t("account.addressesList.delete")}
								<Trash2Icon className="size-3.5" />
							</button>
						}
					>
						<div className="space-y-5">
							<p className="text-xs text-gray">
								{t("account.addressesList.deleteDialog.description")}
							</p>
							<div className="grid grid-cols-2 gap-3">
								<Button
									type="button"
									variant="ghost"
									onClick={() => setDeleteDialogOpen(false)}
								>
									{t("account.addressesList.deleteDialog.cancel")}
								</Button>
								<Button
									type="button"
									variant="destructive"
									onClick={onConfirmDelete}
									disabled={isDeleting}
								>
									{isDeleting
										? t("account.addressesList.deleteDialog.deleting")
										: t("account.addressesList.deleteDialog.confirm")}
								</Button>
							</div>
						</div>
					</AppDialog>
				</div>
			</div>
			<div className="flex items-center justify-between gap-2">
				<div className="mt-5 flex items-center gap-2.5 text-[#432DD7]">
					<LocationPinIcon />
					<div>
						<h3 className="text-sm font-bold">{title}</h3>
						<p className="text-gray text-xs font-light">{details}</p>
					</div>
				</div>
				{isDefault ? (
					<div className="size-5 shrink-0 text-white bg-accent flex items-center justify-center rounded-full">
						<CheckIcon size={14} />
					</div>
				) : null}
			</div>
		</div>
	);
}

export default function AccountAddressesList() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const addressesApi = useQuery({
		queryKey: ["addresses"],
		queryFn: () =>
			fetchHelper<AddressItem[]>({
				route: "/addresses",
				tokenRequire: true,
			}),
	});

	const deleteAddressApi = useMutation({
		mutationFn: (addressId: number) =>
			fetchHelper({
				route: `/addresses/${addressId}`,
				method: "DELETE",
				tokenRequire: true,
			}),
		onSuccess: async (res) => {
			await queryClient.invalidateQueries({ queryKey: ["addresses"] });
			toastSuccess(
				res.message || t("account.addressesList.messages.deleteSuccess"),
			);
		},
		onError: (error: { message?: string }) => {
			toastError(
				error?.message || t("account.addressesList.messages.deleteFailed"),
			);
		},
	});

	const setDefaultAddressApi = useMutation({
		mutationFn: (addressId: number) =>
			fetchHelper({
				route: `/addresses/${addressId}/set-default`,
				method: "POST",
				tokenRequire: true,
			}),
		onSuccess: async (res) => {
			await queryClient.invalidateQueries({ queryKey: ["addresses"] });
			toastSuccess(
				res.message || t("account.addressesList.messages.setDefaultSuccess"),
			);
		},
		onError: (error: { message?: string }) => {
			toastError(
				error?.message || t("account.addressesList.messages.setDefaultFailed"),
			);
		},
	});

	const addresses = addressesApi.data?.data ?? [];

	const handleDeleteAddress = async (addressId: number) => {
		try {
			await deleteAddressApi.mutateAsync(addressId);
			return true;
		} catch {
			return false;
		}
	};

	const handleSetDefaultAddress = async (addressId: number) => {
		try {
			await setDefaultAddressApi.mutateAsync(addressId);
			return true;
		} catch {
			return false;
		}
	};

	return (
		<div className="space-y-9">
			<h2 className="text-gray font-bold">{t("account.links.addresses")}</h2>

			{addressesApi.isLoading ? (
				<div className="space-y-4">
					{Array.from({ length: 3 }).map((_, index) => (
						<AddressCardSkeleton key={index} />
					))}
				</div>
			) : null}

			{addressesApi.isError ? (
				<EmptyCard
					title={t("account.addressesList.errorTitle")}
					description={t("account.addressesList.errorDescription")}
				/>
			) : null}

			{!addressesApi.isLoading &&
			!addressesApi.isError &&
			addresses.length === 0 ? (
				<EmptyCard
					title={t("account.addressesList.emptyTitle")}
					description={t("account.addressesList.emptyDescription")}
				/>
			) : null}

			{!addressesApi.isLoading &&
			!addressesApi.isError &&
			addresses.length > 0 ? (
				<div className="space-y-4">
					{addresses.map((address) => (
						<AddressCard
							key={address.id}
							address={address}
							onDelete={handleDeleteAddress}
							onSetDefault={handleSetDefaultAddress}
							isDeleting={
								deleteAddressApi.isPending &&
								deleteAddressApi.variables === address.id
							}
							isSettingDefault={
								setDefaultAddressApi.isPending &&
								setDefaultAddressApi.variables === address.id
							}
						/>
					))}
				</div>
			) : null}

			<Button className="bg-black-cu hover:bg-black-cu/80 rounded-full" asChild>
				<Link to="/account/addresses/new">
					{t("account.addressesList.addAddress")}
				</Link>
			</Button>
		</div>
	);
}
