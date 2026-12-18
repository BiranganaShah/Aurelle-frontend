import { useEffect, useRef, useState, type RefObject } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import { useAdminStats } from "../../../hook/api/useAdmin";

// close a small popup when the admin clicks outside or presses Esc
const useDismiss = (open: boolean, ref: RefObject<HTMLElement | null>, close: () => void) => {
    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) close();
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [open, ref, close]);
};

// soft line drawing of leaves, shown on the left
const Leaves = () => (
    <svg aria-hidden="true" viewBox="0 0 140 64" className="pointer-events-none absolute left-0 top-0 h-full w-36 opacity-70">
        <g fill="rgba(217,184,168,.28)" stroke="#D2AF9F" strokeWidth=".8">
            <path d="M-4 60 C 14 40, 30 22, 52 -4" fill="none" />
            <path d="M12 44 C 2 34, 4 22, 18 16 C 24 28, 22 38, 12 44Z" />
            <path d="M24 30 C 18 18, 26 8, 40 6 C 42 18, 36 26, 24 30Z" />
            <path d="M18 52 C 30 48, 40 38, 40 28 C 28 30, 20 40, 18 52Z" />
            <path d="M34 20 C 44 20, 54 12, 56 2 C 46 2, 36 8, 34 20Z" />
            <path d="M-2 40 C 10 38, 16 30, 14 20 C 4 22, -2 30, -2 40Z" />
        </g>
    </svg>
);

// today's date and the time, updated every 30 seconds
const Clock = () => {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 30_000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="relative hidden whitespace-nowrap text-right leading-tight md:block" aria-label="Current date and time">
            <p className="text-sm font-medium text-[#171515]">{now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
            <p className="text-xs text-[#6B5E57]">{now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</p>
        </div>
    );
};

const AdminHeader = ({ onMenu }: { onMenu: () => void }) => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { data: stats } = useAdminStats();

    const [query, setQuery] = useState("");
    const [bellOpen, setBellOpen] = useState(false);
    const bellRef = useRef<HTMLDivElement>(null);

    // close the popup when the page changes
    useEffect(() => {
        setBellOpen(false);
    }, [pathname]);

    useDismiss(bellOpen, bellRef, () => setBellOpen(false));

    // things that need the admin's attention
    const lowStock = stats?.low_stock?.length ?? 0;
    const notifications = [
        {
            count: stats?.orders_to_process ?? 0,
            text: (n: number) => `${n} paid order${n === 1 ? "" : "s"} waiting to be processed`,
            to: "/dashboard/orders?status=PLACED",
        },
        {
            count: stats?.open_support ?? 0,
            text: (n: number) => `${n} support message${n === 1 ? "" : "s"} waiting for a reply`,
            to: "/dashboard/support",
        },
        {
            count: lowStock,
            text: (n: number) => `${n}${n >= 6 ? "+" : ""} product${n === 1 ? "" : "s"} running low on stock`,
            to: "/dashboard/products",
        },
    ].filter((item) => item.count > 0);
    const total = notifications.reduce((sum, item) => sum + item.count, 0);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const text = query.trim();
        if (text) navigate(`/dashboard/orders?search=${encodeURIComponent(text)}`);
    };

    return (
        <header
            className="relative flex h-16 shrink-0 items-center gap-3 border-b border-[#EBD3C8] px-4 sm:px-6 lg:px-8"
            style={{ background: "linear-gradient(90deg,#F3DDD2 0%,#F8EBE3 45%,#F6E6DC 100%)" }}
        >
            {/* decoration is clipped here so the account and bell menus can still open below the header */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -right-24 -top-24 h-64 w-96 rounded-full bg-[#F1D8CC]/60" />
                <Leaves />
            </div>
            <button type="button" onClick={onMenu} aria-label="Open menu" className="relative -ml-1 rounded-md p-1.5 hover:bg-black/5 lg:hidden">
                <Menu size={20} />
            </button>

            <Link to="/dashboard" className="relative shrink-0 font-serif text-xl tracking-[0.14em] text-[#171515] lg:hidden">
                AURELLE
            </Link>

            {/* search: opens the Orders page with the words typed here */}
            <form onSubmit={handleSearch} role="search" className="relative mx-auto hidden w-full max-w-md flex-1 sm:block">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#171515]" />
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search anything..."
                    aria-label="Search orders by name, email or order number"
                    className="w-full rounded-full border border-white/70 bg-white/70 py-2.5 pl-11 pr-4 text-sm shadow-sm outline-none transition-colors placeholder:text-[#8D847D] focus:border-[#A8757B] focus:bg-white"
                />
            </form>

            <div className="relative ml-auto flex items-center gap-3 sm:ml-0">
                <Clock />
                {/* bell */}
                <div ref={bellRef} className="relative">
                    <button
                        type="button"
                        onClick={() => setBellOpen((open) => !open)}
                        aria-label={total > 0 ? `${total} things need your attention` : "Notifications"}
                        aria-expanded={bellOpen}
                        className="relative rounded-full p-2 text-[#171515] transition-colors hover:bg-black/5"
                    >
                        <Bell size={20} strokeWidth={1.5} />
                        {total > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#E5707E] ring-2 ring-[#F7E8DF]" />}
                    </button>

                    {bellOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-lg border border-[#E3D5CA] bg-white shadow-lg">
                            <p className="border-b border-[#EEE3DA] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[#766D66]">Needs your attention</p>
                            {notifications.length === 0 ? (
                                <p className="px-4 py-5 text-center text-sm text-[#766D66]">All done. Nothing is waiting.</p>
                            ) : (
                                <ul className="divide-y divide-[#EEE3DA]">
                                    {notifications.map((item) => (
                                        <li key={item.to}>
                                            <Link to={item.to} className="block px-4 py-3 text-sm transition-colors hover:bg-[#F5EFE8]">
                                                {item.text(item.count)}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
