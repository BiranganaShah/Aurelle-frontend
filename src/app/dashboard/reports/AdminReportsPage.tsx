import { useMemo, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, ChartColumn, Download, FileText, Inbox, Printer, RefreshCw, ShoppingBag, TriangleAlert, Users, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAdminReport, useAdminStats } from "../../../hook/api/useAdmin";
import { adminService } from "../../../services/adminService";
import { StatCard, StatGrid } from "../../../components/admin/kit";
import { Card, buttonClass, inputClass, label } from "../../../components/admin/ui";
import { formatMoney } from "../../../utils/format";
import type { OrderStatus } from "../../../types/admin";
import type { ApiError } from "../../../types/error";



type RangeKey = "today" | "7d" | "30d" | "year" | "custom";
type TabKey = "sales" | "orders" | "products" | "customers";

const RANGES: { key: RangeKey; label: string }[] = [
    { key: "today", label: "Today" },
    { key: "7d", label: "Last 7 days" },
    { key: "30d", label: "Last 30 days" },
    { key: "year", label: "This year" },
    { key: "custom", label: "Custom" },
];
const TABS: { key: TabKey; label: string }[] = [
    { key: "sales", label: "Sales" },
    { key: "orders", label: "Orders" },
    { key: "products", label: "Products" },
    { key: "customers", label: "Customers" },
];

const ACCENT = "#A8757B";
const STATUS_COLOR: Record<OrderStatus, string> = {
    PLACED: "#A8757B",
    CONFIRMED: "#6F9BD0",
    PROCESSING: "#D9A441",
    SHIPPED: "#6F7FD0",
    OUT_FOR_DELIVERY: "#9B7BD0",
    DELIVERED: "#4E9A6A",
    CANCELLED: "#D95C54",
};

// ---------- dates (Nepal time, the same day the server uses) ----------

const TZ = "Asia/Kathmandu";
const DAY = 24 * 60 * 60 * 1000;
const dateText = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD

const datesFor = (range: RangeKey, custom: { from: string; to: string }) => {
    const to = dateText(Date.now());
    if (range === "today") return { from: to, to };
    if (range === "7d") return { from: dateText(Date.now() - 6 * DAY), to };
    if (range === "30d") return { from: dateText(Date.now() - 29 * DAY), to };
    if (range === "year") return { from: `${to.slice(0, 4)}-01-01`, to };
    return custom;
};

// "2026-12-03" -> "Dec 3", "2026-12" -> "Dec"
const pointLabel = (key: string, group: "day" | "month") => {
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d || 1));
    return date.toLocaleDateString("en-US", group === "month" ? { month: "short", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" });
};

// ---------- small helpers ----------

const compact = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `$${Math.round(n)}`);

const Delta = ({ value }: { value: number | null }) => {
    if (value === null) return <span className="text-xs text-[#766D66]">No earlier data to compare</span>;
    if (value === 0) return <span className="text-xs text-[#766D66]">Same as the previous period</span>;
    const up = value > 0;
    const Icon = up ? ArrowUpRight : ArrowDownRight;
    return (
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${up ? "text-green-700" : "text-red-600"}`}>
            <Icon size={14} aria-hidden="true" />
            {Math.abs(value)}% <span className="font-normal text-[#766D66]">vs previous period</span>
        </span>
    );
};

const ChartCard = ({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) => (
    <Card className={`p-4 ${className}`}>
        <h2 className="mb-2 text-base font-semibold">{title}</h2>
        <div className="h-52">{children}</div>
    </Card>
);

const TableCard = ({ title, head, empty, children }: { title: string; head: string[]; empty?: string; children: ReactNode }) => (
    <Card className="p-4">
        <h2 className="mb-1 text-base font-semibold">{title}</h2>
        {empty ? (
            <p className="py-6 text-center text-sm text-[#766D66]">{empty}</p>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full min-w-[300px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-[#E3D5CA] text-xs uppercase tracking-wider text-[#766D66]">
                            {head.map((h, i) => <th key={h} scope="col" className={`py-1.5 font-medium ${i > 0 ? "text-right" : ""}`}>{h}</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEE3DA]">{children}</tbody>
                </table>
            </div>
        )}
    </Card>
);

const Thumb = ({ src }: { src?: string }) =>
    src ? <img src={src} alt="" className="h-8 w-8 shrink-0 rounded-md bg-[#F1E4DA] object-cover" /> : <span className="h-8 w-8 shrink-0 rounded-md bg-[#F1E4DA]" />;

const Skeleton = ({ className }: { className: string }) => <div className={`animate-pulse rounded-xl bg-[#EADBD0] ${className}`} />;

const tooltipStyle = { background: "#FFFCF9", border: "1px solid #E3D5CA", borderRadius: 8, fontSize: 13 };
const axis = { fontSize: 11, fill: "#766D66" };

// ---------- page ----------

const AdminReportsPage = () => {
    const [range, setRange] = useState<RangeKey>("30d");
    const [tab, setTab] = useState<TabKey>("sales");
    const [custom, setCustom] = useState(() => ({ from: dateText(Date.now() - 13 * DAY), to: dateText(Date.now()) }));
    const [exporting, setExporting] = useState(false);

    const { from, to } = datesFor(range, custom);
    const invalidRange = !from || !to || from > to;

    const { data: report, isLoading, isFetching, isError, error, refetch } = useAdminReport({ from, to });
    const { data: stats } = useAdminStats(); // for the low stock list

    const series = useMemo(
        () => (report ? report.series.map((p) => ({ label: pointLabel(p.key, report.range.group), revenue: p.total, orders: p.orders })) : []),
        [report],
    );

    const empty = Boolean(report) && report!.summary.orders === 0 && report!.by_status.length === 0;
    const serverMessage = (error as AxiosError<ApiError> | null)?.response?.data?.message;

    // CSV of every order placed in the period, made by the server
    const exportCsv = async () => {
        setExporting(true);
        try {
            const blob = await adminService.exportReport({ from, to });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = `aurelle-orders-${from}-to-${to}.csv`;
            link.click();
            URL.revokeObjectURL(link.href);
        } catch {
            toast.error("Could not download the report");
        } finally {
            setExporting(false);
        }
    };

    const savePdf = () => {
        toast("In the print window, choose “Save as PDF”");
        window.print();
    };

    const canExport = Boolean(report) && !empty && !invalidRange;
    const buttonCls = "inline-flex items-center gap-2 rounded-lg border border-[#DDCCC0] bg-white px-3 py-1.5 text-xs font-medium text-[#171515] transition-colors hover:border-[#A8757B] hover:text-[#A8757B] disabled:opacity-50";

    return (
        <div>
            {/* hide the sidebar and the top bar when printing */}
            <style>{`@media print { aside, header { display: none !important; } main { overflow: visible !important; } }`}</style>

            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
                    <p className="mt-1 text-sm text-[#766D66]">Sales, orders, products and customers from {from || "…"} to {to || "…"}.</p>
                </div>
                <div className="flex flex-wrap gap-2 print:hidden">
                    <button type="button" onClick={savePdf} disabled={!canExport} className={buttonCls}><FileText size={15} aria-hidden="true" /> PDF</button>
                    <button type="button" onClick={exportCsv} disabled={!canExport || exporting} className={buttonCls}><Download size={15} aria-hidden="true" /> {exporting ? "Preparing…" : "Excel / CSV"}</button>
                    <button type="button" onClick={() => window.print()} disabled={!canExport} className={buttonCls}><Printer size={15} aria-hidden="true" /> Print</button>
                </div>
            </div>

            {/* date range */}
            <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden" role="group" aria-label="Date range">
                <div className="inline-flex overflow-hidden rounded-lg border border-[#DDCCC0] bg-white">
                {RANGES.map((r) => (
                    <button
                        key={r.key}
                        type="button"
                        onClick={() => setRange(r.key)}
                        aria-pressed={range === r.key}
                        className={`px-3 py-1.5 text-xs transition-colors ${range === r.key ? "bg-[#A8757B] font-medium text-white" : "text-[#766D66] hover:bg-[#F5EFE8]"}`}
                    >
                        {r.label}
                    </button>
                ))}
                </div>
                {range === "custom" && (
                    <div className="flex flex-wrap items-center gap-2">
                        <input type="date" value={custom.from} max={custom.to} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} aria-label="From date" className={`${inputClass} !w-auto`} />
                        <span className="text-sm text-[#766D66]">to</span>
                        <input type="date" value={custom.to} min={custom.from} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} aria-label="To date" className={`${inputClass} !w-auto`} />
                    </div>
                )}
            </div>

            {/* tabs */}
            <div className="mb-4 flex gap-5 overflow-x-auto border-b border-[#E3D5CA] print:hidden" role="tablist">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => setTab(t.key)}
                        className={`-mb-px whitespace-nowrap border-b-2 pb-2 text-xs transition-colors ${tab === t.key ? "border-[#A8757B] font-semibold" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* invalid dates */}
            {invalidRange && (
                <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                    <Inbox size={32} className="text-[#A8757B]" aria-hidden="true" />
                    <p className="text-base font-semibold">Check your dates</p>
                    <p className="max-w-sm text-sm text-[#766D66]">Choose both dates. The end date must not be before the start date.</p>
                </Card>
            )}

            {/* loading */}
            {!invalidRange && isLoading && (
                <div aria-busy="true" aria-label="Loading report">
                    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
                    <div className="mt-6 grid gap-3 lg:grid-cols-3"><Skeleton className="h-64 lg:col-span-2" /><Skeleton className="h-64" /></div>
                </div>
            )}

            {/* error */}
            {!invalidRange && isError && !isLoading && (
                <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                    <TriangleAlert size={32} className="text-red-600" aria-hidden="true" />
                    <p className="text-base font-semibold">We couldn’t load this report</p>
                    <p className="max-w-sm text-sm text-[#766D66]">{serverMessage || "Check your connection and try again. Your date range and tab are kept."}</p>
                    <button type="button" onClick={() => refetch()} className={`${buttonClass} inline-flex items-center gap-2`}><RefreshCw size={15} aria-hidden="true" /> Try again</button>
                </Card>
            )}

            {/* empty */}
            {!invalidRange && !isLoading && !isError && empty && (
                <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                    <Inbox size={32} className="text-[#A8757B]" aria-hidden="true" />
                    <p className="text-base font-semibold">No orders in this period</p>
                   
                </Card>
            )}

            {/* report */}
            {!invalidRange && report && !isError && !empty && (
                <div className={`space-y-3 transition-opacity ${isFetching ? "opacity-60" : ""}`} aria-busy={isFetching}>
                    <StatGrid>
                        <StatCard icon={Wallet} label="Total revenue" value={formatMoney(report.summary.revenue)} note={<Delta value={report.growth.revenue} />} />
                        <StatCard icon={ShoppingBag} label="Total orders" value={report.summary.orders.toLocaleString("en-US")} note={<Delta value={report.growth.orders} />} />
                        <StatCard icon={ChartColumn} label="Average order value" value={formatMoney(report.summary.average_order)} note={<Delta value={report.growth.average_order} />} />
                        <StatCard icon={Users} label="New customers" value={report.summary.new_customers.toLocaleString("en-US")} note={<Delta value={report.growth.new_customers} />} />
                    </StatGrid>

                    {tab === "sales" && (
                        <div className="grid gap-3 lg:grid-cols-3">
                            <ChartCard title="Revenue over time" className="lg:col-span-2">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={series} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
                                        <CartesianGrid stroke="#EEE3DA" vertical={false} />
                                        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
                                        <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={compact} width={52} />
                                        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatMoney(Number(v)), "Revenue"]} />
                                        <Line type="monotone" dataKey="revenue" stroke={ACCENT} strokeWidth={2.5} dot={series.length <= 14} activeDot={{ r: 5 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartCard>
                            <ChartCard title="Sales by category">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={report.by_category} layout="vertical" margin={{ left: 8, right: 12 }}>
                                        <XAxis type="number" tick={axis} tickLine={false} axisLine={false} tickFormatter={compact} />
                                        <YAxis type="category" dataKey="name" tick={axis} tickLine={false} axisLine={false} width={84} />
                                        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F1E4DA" }} formatter={(v) => [formatMoney(Number(v)), "Sales"]} />
                                        <Bar dataKey="total" fill={ACCENT} radius={[0, 6, 6, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartCard>
                        </div>
                    )}

                    {tab === "orders" && (
                        <div className="grid gap-3 lg:grid-cols-3">
                            <ChartCard title="Orders over time" className="lg:col-span-2">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={series} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
                                        <CartesianGrid stroke="#EEE3DA" vertical={false} />
                                        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
                                        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} width={40} />
                                        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [Number(v), "Orders"]} />
                                        <Line type="monotone" dataKey="orders" stroke={ACCENT} strokeWidth={2.5} dot={series.length <= 14} activeDot={{ r: 5 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartCard>
                            <ChartCard title="Orders by status">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={report.by_status.map((s) => ({ name: label(s.status), value: s.count, status: s.status }))} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                                            {report.by_status.map((s) => <Cell key={s.status} fill={STATUS_COLOR[s.status] ?? ACCENT} />)}
                                        </Pie>
                                        <Tooltip contentStyle={tooltipStyle} />
                                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </ChartCard>
                        </div>
                    )}

                    {tab === "products" && (
                        <ChartCard title="Sales by category">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={report.by_category} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
                                    <CartesianGrid stroke="#EEE3DA" vertical={false} />
                                    <XAxis dataKey="name" tick={axis} tickLine={false} axisLine={false} />
                                    <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={compact} width={52} />
                                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F1E4DA" }} formatter={(v) => [formatMoney(Number(v)), "Sales"]} />
                                    <Bar dataKey="total" fill={ACCENT} radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}

                    {tab === "customers" && (
                        <ChartCard title="Orders by country">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={report.by_country} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
                                    <CartesianGrid stroke="#EEE3DA" vertical={false} />
                                    <XAxis dataKey="country" tick={axis} tickLine={false} axisLine={false} />
                                    <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} width={40} />
                                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#F1E4DA" }} formatter={(v, name) => [name === "total" ? formatMoney(Number(v)) : Number(v), name === "total" ? "Revenue" : "Orders"]} />
                                    <Bar dataKey="orders" fill={ACCENT} radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}

                    {/* tables follow the selected tab */}
                    <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                        {(tab === "sales" || tab === "products") && (
                            <TableCard title="Top selling products" head={["Product", "Sold", "Revenue"]} empty={report.top_products.length === 0 ? "No products sold in this period." : undefined}>
                                {report.top_products.map((p) => (
                                    <tr key={p._id}>
                                        <td className="py-1.5"><div className="flex items-center gap-3"><Thumb src={p.image} /><span className="font-medium">{p.name}</span></div></td>
                                        <td className="py-1.5 text-right">{p.sold}</td>
                                        <td className="py-1.5 text-right">{formatMoney(p.revenue)}</td>
                                    </tr>
                                ))}
                            </TableCard>
                        )}

                        {(tab === "sales" || tab === "customers") && (
                            <TableCard title="Top customers" head={["Customer", "Orders", "Spent"]} empty={report.top_customers.length === 0 ? "No customers bought in this period." : undefined}>
                                {report.top_customers.map((c) => (
                                    <tr key={c._id ?? c.email}>
                                        <td className="py-1.5"><p className="font-medium">{c.name}</p><p className="text-xs text-[#766D66]">{c.email}</p></td>
                                        <td className="py-1.5 text-right">{c.orders}</td>
                                        <td className="py-1.5 text-right">{formatMoney(c.spent)}</td>
                                    </tr>
                                ))}
                            </TableCard>
                        )}

                        {(tab === "orders" || tab === "customers") && (
                            <TableCard title="Top countries" head={["Country", "Orders", "Revenue"]} empty={report.by_country.length === 0 ? "No paid orders in this period." : undefined}>
                                {report.by_country.map((c) => (
                                    <tr key={c.country}>
                                        <td className="py-1.5 font-medium">{c.country}</td>
                                        <td className="py-1.5 text-right">{c.orders}</td>
                                        <td className="py-1.5 text-right">{formatMoney(c.total)}</td>
                                    </tr>
                                ))}
                            </TableCard>
                        )}

                        {(tab === "orders" || tab === "products") && (
                            <TableCard title="Low stock products" head={["Product", "Stock"]} empty={stats && stats.low_stock.length === 0 ? "Nothing is running low." : !stats ? "Loading…" : undefined}>
                                {stats?.low_stock.map((p) => (
                                    <tr key={p._id}>
                                        <td className="py-1.5"><div className="flex items-center gap-3"><Thumb src={p.images?.[0]?.url} /><span className="font-medium">{p.name}</span></div></td>
                                        <td className="py-1.5 text-right">
                                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${p.stock_quantity === 0 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}>
                                                {p.stock_quantity === 0 ? "Sold out" : `${p.stock_quantity} left`}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </TableCard>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminReportsPage;
