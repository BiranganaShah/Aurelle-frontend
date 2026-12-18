import { Fragment } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ExternalLink, LogOut, X } from "lucide-react";
import { Avatar } from "../../admin/kit";
import { MENU_ITEMS } from "../../../constants/menu";
import { useAdminStats } from "../../../hook/api/useAdmin";
import { useLogout } from "../../../hook/api/useAuth";
import useAuthStore from "../../../store/authStore";

interface Props {
    open: boolean;
    onClose: () => void;
}

const AdminSidebar = ({ open, onClose }: Props) => {
    const { data: stats } = useAdminStats();
    const { user } = useAuthStore();
    const logout = useLogout();
    const navigate = useNavigate();

    const counts = { orders: stats?.orders_to_process ?? 0, support: stats?.open_support ?? 0 };

    return (
        <>
            {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#E3D5CA] bg-[#F1E4DA] text-[#171515] transition-transform duration-300 lg:static lg:translate-x-0 ${
                    open ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E3D5CA] px-6">
                    <Link to="/dashboard" className="leading-none">
                        <span className="block font-serif text-xl tracking-[0.2em]">AURELLE</span>
                        <span className="mt-1 block text-xs uppercase tracking-[0.3em] text-[#A8757B]">Admin</span>
                    </Link>
                    <button type="button" onClick={onClose} aria-label="Close menu" className="text-[#766D66] hover:text-[#171515] lg:hidden">
                        <X size={18} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    {MENU_ITEMS.map((item, index) => {
                        const count = item.badge ? counts[item.badge] : 0;
                        const showGroup = index === 0 || MENU_ITEMS[index - 1].group !== item.group;

                        return (
                            <Fragment key={item.path}>
                                {showGroup && (
                                    <p className="mb-2 mt-5 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8D847D] first:mt-0">
                                        {item.group}
                                    </p>
                                )}
                                <NavLink
                                    to={item.path}
                                    end={item.end}
                                    className={({ isActive }) =>
                                        `group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                                            isActive ? "bg-[#E8CFCB] font-medium text-[#171515]" : "text-[#171515] hover:bg-white/60"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <span className={isActive ? "text-[#A8757B]" : "text-[#766D66] group-hover:text-[#A8757B]"}>{item.icon}</span>
                                            <span className="flex-1">{item.label}</span>
                                            {count > 0 && (
                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A8757B] px-1.5 text-xs font-medium text-white">
                                                    {count}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            </Fragment>
                        );
                    })}
                </nav>

                <div className="shrink-0 space-y-1 border-t border-[#E3D5CA] p-3">
                    <Link
                        to="/"
                        target="_blank"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#766D66] transition-colors hover:bg-white/60 hover:text-[#171515]"
                    >
                        <ExternalLink size={18} strokeWidth={1.6} /> View store
                    </Link>

                    {/* who is logged in */}
                    <div className="flex items-center gap-3 rounded-lg bg-white/60 px-3 py-2.5">
                        <Avatar name={user?.name || "Admin"} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{user?.name || "Admin"}</p>
                            <p className="text-xs capitalize text-[#766D66]">{user?.role?.toLowerCase() || "admin"}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => logout.mutate(undefined, { onSuccess: () => navigate("/login") })}
                            disabled={logout.isPending}
                            aria-label="Log out"
                            title="Log out"
                            className="rounded-md p-1.5 text-[#766D66] transition-colors hover:bg-black/5 hover:text-[#171515] disabled:opacity-50"
                        >
                            <LogOut size={18} strokeWidth={1.6} />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
