import { useQuery } from "@tanstack/react-query";
import { supportService } from "../../services/supportService";

export const useMySupportMessages = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ["my-support-messages"],
        queryFn: supportService.getMySupportMessages,
        enabled,
    });
};
