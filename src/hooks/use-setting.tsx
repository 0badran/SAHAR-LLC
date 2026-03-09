import SettingContext from "@/contexts/SettingContext";
import { useContext } from "react";

const useSetting = () => {
	const context = useContext(SettingContext);
	if (!context) {
		throw new Error("useSetting must be used within a SettingProvider");
	}
	return context;
};

export default useSetting;
