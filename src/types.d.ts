export type ResponseResult<T> = {
	code: number;
	success: boolean;
	data?: T;
	message?: string;
};

export type RequestAppInit = {
	route: string;
	isFormData?: boolean;
	isDownload?: boolean;
	isToken?: boolean;
} & RequestInit;

export type Role = "teacher" | "student" | "parent";

export interface Profile {
	name: string;
	email: string;
	image: string | null;
	stage: string;
	grade: string;
	classroom: string;

	personal_info: {
		national_id: string;
		student_code: string;
		email: string;
		phone: string;
		religion: string;
		birth_date: string;
		status: string;
	};

	academic_info: {
		classroom_number: string | null;
		school_transfers: string | null;
		school_fees: number;
		payment_receipt_number: string | null;
		payment_date: string | null;
		payment_amount: number | null;
	};

	parent_info: {
		father_name: string;
		father_phone: string;
		father_national_id: string;
		father_job: string;
		father_address: string;
		mother_name: string;
		mother_phone: string;
		mother_national_id: string;
		mother_job: string;
	};

	address_info: {
		father_address: string;
		mother_address: string | null;
		guardian_address: string;
	};
}
