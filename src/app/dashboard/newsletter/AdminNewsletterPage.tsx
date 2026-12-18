import { useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import toast from "react-hot-toast";
import { useSubscribers } from "../../../hook/api/useAdmin";
import { adminService } from "../../../services/adminService";
import { Pagination } from "../../../components/admin/kit";
import { Card, PageTitle, formatDate, ghostButtonClass, inputClass } from "../../../components/admin/ui";

const TABS = [
    { value: "", label: "All" },
    { value: "active", label: "Subscribed" },
    { value: "unsubscribed", label: "Unsubscribed" },
];

const AdminNewsletterPage = () => {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("");
    const [search, setSearch] = useState("");
    const [debounced, setDebounced] = useState("");
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search.trim()); setPage(1); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const { data, isLoading, isError, isFetching } = useSubscribers({ page, status: status || undefined, search: debounced || undefined });
    const items = data?.items ?? [];

    const download = async () => {
        setExporting(true);
        try {
            const blob = await adminService.exportSubscribers(status || "all");
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "aurelle-subscribers.csv";
            a.click();
            URL.revokeObjectURL(url);
        } catch {
            toast.error("Could not download the list");
        } finally {
            setExporting(false);
        }
    };

    return (
        <div>
            <PageTitle
                title="Newsletter"
                text="People who joined from the website. Unsubscribed emails should not be mailed."
                action={<button type="button" onClick={download} disabled={exporting || !data?.counts.all} className={`${ghostButtonClass} flex items-center gap-2`}><Download size={15} /> {exporting ? "Preparing..." : "Download CSV"}</button>}
            />
           <div className="mb-4 grid grid-cols-3 gap-3">
                {[["Subscribed", data?.counts.active], ["Unsubscribed", data?.counts.unsubscribed], ["Total", data?.counts.all]].map(([k, v]) => (
                    <Card key={k as string} className="p-4">
                        <p className="text-xs uppercase tracking-wider text-[#766D66]">{k}</p>
                        <p className="mt-1 text-2xl">{v ?? "-"}</p>
                    </Card>
                ))}
            </div>

            <Card className="mb-4 flex flex-wrap items-center gap-3 p-4">
                <div className="relative min-w-[220px] flex-1">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#766D66]" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by email" aria-label="Search subscribers" className={`${inputClass} pl-9`} />
                </div>
                <div className="flex gap-1 text-sm">
                    {TABS.map((t) => (
                        <button key={t.value} type="button" onClick={() => { setStatus(t.value); setPage(1); }} className={`rounded-full px-3 py-1.5 ${status === t.value ? "bg-[#171515] text-white" : "bg-white text-[#171515] border border-[#DDCCC0]"}`}>{t.label}</button>
                    ))}
                </div>
            </Card>

            <Card className={`overflow-hidden transition-opacity ${isFetching ? "opacity-70" : ""}`}>
                {isLoading ? (
                    <p className="p-6 text-sm text-[#766D66]">Loading subscribers...</p>
                ) : isError ? (
                    <p className="p-6 text-sm text-red-600">Could not load subscribers.</p>
                ) : items.length === 0 ? (
                    <p className="p-10 text-center text-sm text-[#766D66]">No subscribers found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left text-sm">
                            <thead className="border-b border-[#E3D5CA] bg-[#F5EFE8] text-xs uppercase tracking-wider text-[#766D66]">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Email</th>
                                    <th className="px-3 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEE3DA]">
                                {items.map((s) => (
                                    <tr key={s._id}>
                                        <td className="px-5 py-3">{s.email}</td>
                                        <td className="px-3 py-3">
                                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${s.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{s.is_active ? "Subscribed" : "Unsubscribed"}</span>
                                        </td>
                                        <td className="px-5 py-3 text-[#766D66]">{formatDate(s.subscribed_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {data && data.pages > 1 && (
                    <Pagination className="border-t border-[#E3D5CA] px-5 py-3" page={page} pages={data.pages} onPage={setPage} summary={<>Page {data.page} of {data.pages}</>} />
                )}
            </Card>
        </div>
    );
};

export default AdminNewsletterPage;