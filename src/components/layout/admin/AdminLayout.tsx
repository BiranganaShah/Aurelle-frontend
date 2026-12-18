import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

const AdminLayout = () => {
    const [open, setOpen] = useState(false); // sidebar on phones
    const { pathname } = useLocation();

    useEffect(() => setOpen(false), [pathname]);

    return (
        <div className="admin-scope flex h-screen overflow-hidden bg-[#F5EFE8] font-sans text-sm text-[#171515] print:block print:h-auto print:overflow-visible">
            <AdminSidebar open={open} onClose={() => setOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
                <AdminHeader onMenu={() => setOpen(true)} />
                <main className="flex-1 overflow-y-auto print:overflow-visible">
                    <div className="mx-auto w-full max-w-[1400px] px-4 py-4 sm:px-6 sm:py-5">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
