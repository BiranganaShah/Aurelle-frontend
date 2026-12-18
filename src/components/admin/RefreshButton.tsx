import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
const RefreshButton = () => {
    const queryClient = useQueryClient();
    const refreshing = useIsFetching({ queryKey: ["admin"] }) > 0;
return (
    <button
        type="button"
        onClick={() => queryClient.invalidateQueries({ queryKey: ["admin"] })}
        disabled={refreshing}
        title="Refresh"
        aria-label="Refresh data"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#766D66] transition-colors hover:bg-black/5 hover:text-[#A8757B] disabled:opacity-60"
    >
        <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
    </button>
);
    };
export default RefreshButton;