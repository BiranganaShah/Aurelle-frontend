// All prices on the website are in US dollars.
export const formatMoney = (value: number | string | null | undefined): string => {
    const amount = Number(value ?? 0);

    return `$${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

// 05 Mar 2026
export const formatShortDate = (value: string | Date): string =>
    new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

// 5 March 2026
export const formatLongDate = (value: string | Date): string =>
    new Date(value).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });

// 3:45 PM
export const formatTime = (value: string | Date): string =>
    new Date(value).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// Mar 5, 2026, 3:45 PM (Nepal time, used in admin and support)
export const formatDateTime = (value?: string | Date | null): string =>
    value
        ? new Date(value).toLocaleString("en-US", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" })
        : "-";

// "OUT_FOR_DELIVERY" -> "Out for delivery"
export const formatStatus = (status: string): string =>
    (status.charAt(0) + status.slice(1).toLowerCase()).replace(/_/g, " ");


// "#A1B2C3" - the short order number the customer sees
export const shortId = (id: string): string => `#${id.slice(-6).toUpperCase()}`;

// message lists: today -> "10:37 AM", earlier -> "Dec 14"
export const formatChatStamp = (value: string | Date): string => {
    const date = new Date(value);
    return date.toDateString() === new Date().toDateString()
        ? formatTime(date)
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
