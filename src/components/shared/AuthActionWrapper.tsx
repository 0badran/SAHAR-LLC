import { toastError } from "@/helpers";
import useAuth from "@/hooks/use-auth";
import { cloneElement, isValidElement } from "react";
import type { MouseEvent, MouseEventHandler, ReactElement } from "react";
import { useTranslation } from "react-i18next";

type AuthClickableChildProps = {
	onClick?: MouseEventHandler<HTMLElement>;
	title?: string;
};

type AuthActionWrapperProps = {
	children: ReactElement<AuthClickableChildProps>;
};

export default function AuthActionWrapper({
	children,
}: AuthActionWrapperProps) {
	const { isAuthenticated } = useAuth();
	const { t } = useTranslation();

	if (isAuthenticated || !isValidElement(children)) {
		return children;
	}

	const onUnauthorizedClick = (event: MouseEvent<HTMLElement>) => {
		event.preventDefault();
		event.stopPropagation();
		toastError(t("auth.errors.unauthenticated"));
	};

	return cloneElement(children, {
		onClick: onUnauthorizedClick,
		title: t("auth.errors.unauthenticated"),
	});
}
