import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChartColumn, ShoppingBag, ShoppingCart, Star, Tag, Users, Package, ArrowRight } from "lucide-react";
import useAuthStore from "../../store/authStore";
import { useAdminDashboard } from "../../hook/api/useAdmin";
import RefreshButton from "../../components/admin/RefreshButton";
import SalesChart from "../../components/admin/SalesChart";
import { FilterSelect, Pill, StatCard, StatGrid, Trend } from "../../components/admin/kit";
import { Badge, Card, PageTitle, formatDate, shortId } from "../../components/admin/ui";
import { formatMoney } from "../../utils/format";

type Days = "7" | "30" | "90";

// percent change against the period before (nothing to compare with when that was 0)
const change = (now: number, before: number) => (before > 0 ? ((now - before) / before) * 100 : null);

const CardHeader = ({ title, to, linkText = "View All" }: { title: string; to?: string; linkText?: string }) => (
    <div className="flex items-center justify-between px-4 pt-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {to && (
            <Link to={to} className="flex items-center gap-1 text-sm text-[#766D66] hover:text-[#A8757B]">
                {linkText} <ArrowRight size={14} />
            </Link>
        )}
    </div>
);

const QUICK_ACTIONS = [
    { icon: Package, label: "Add Product", to: "/dashboard/products" },
    { icon: Tag, label: "Apply Coupon", to: "/dashboard/coupons" },
    { icon: Users, label: "Manage Customers", to: "/dashboard/customers" },
    { icon: ChartColumn, label: "View Reports", to: "/dashboard/reports" },
];

const DashboardPage = () => {
    const { user } = useAuthStore();
    const [days, setDays] = useState<Days>("30");
    const { data, isLoading, isError } = useAdminDashboard(Number(days));

    if (isLoading) return <p className="text-sm text-[#766D66]">Loading dashboard...</p>;
    if (isError || !data) return <p className="text-sm text-red-600">Could not load the dashboard. Please refresh.</p>;

    const { sales, customers, rating } = data;
    const against = `Compared with the ${data.days} days before`;
    // how much the number of customers grew in this period
    const customerGrowth = customers.total > customers.new ? (customers.new / (customers.total - customers.new)) * 100 : null;
    const ratingChange = rating.range_average !== null && rating.previous_range_average !== null ? rating.range_average - rating.previous_range_average : null;
    const name = user?.name?.split(" ")[0] ?? "Admin";

    return (
        <div>
            <PageTitle
                title="Dashboard"
                text={`Welcome back, ${name}! Here's what's happening with your store today.`}
                action={
                    <div className="flex items-center gap-3">
                        <FilterSelect label="Date" value={days} onChange={setDays} options={[{ value: "7", label: "Last 7 Days" }, { value: "30", label: "Last 30 Days" }, { value: "90", label: "Last 90 Days" }]} />
                        <RefreshButton />
                    </div>
                }
            />

            <StatGrid>
                <StatCard valueFirst icon={ShoppingCart} label="Total Sales" value={formatMoney(sales.total)} trend={<Trend value={change(sales.total, sales.previous)} title={against} />} />
                <StatCard valueFirst icon={ShoppingBag} label="Total Orders" value={sales.orders.toLocaleString("en-US")} trend={<Trend value={change(sales.orders, sales.previous_orders)} title={against} />} />
                <StatCard valueFirst icon={Users} label="Total Customers" value={customers.total.toLocaleString("en-US")} trend={<Trend value={customerGrowth} title={`${customers.new} new in the last ${data.days} days`} />} />
                <StatCard valueFirst icon={Star} label="Avg Rating" value={rating.average === null ? "-" : rating.average.toFixed(1)} trend={<Trend value={ratingChange} unit="" title={against} />} />
            </StatGrid>

            {/* row 1: sales chart and the latest orders, the same height */}
            <div className="mb-4 grid items-stretch gap-4 lg:grid-cols-3">
                <Card className="flex min-w-0 flex-col p-4 lg:col-span-2">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-semibold">Sales Overview</h2>
                        <div className="flex items-center gap-4 text-xs text-[#766D66]">
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#B76E79]" /> This period</span>
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#E3C7CA]" /> Previous period</span>
                        </div>
                    </div>
                    <div className="min-h-0 flex-1">
                        <SalesChart current={data.daily} previous={data.previous_daily} />
                    </div>
                </Card>

                <Card className="flex min-w-0 flex-col">
                    <CardHeader title="Recent Orders" to="/dashboard/orders" />
                    {data.recent_orders.length === 0 ? (
                        <p className="p-4 text-sm text-[#766D66]">No orders yet.</p>
                    ) : (
                        <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#EEE3DA] px-4 pb-1">
                            {data.recent_orders.map((o) => (
                                <li key={o._id} className="flex flex-1">
                                    <Link to={`/dashboard/orders?search=${shortId(o._id).slice(1)}`} className="flex w-full items-center gap-3 py-2 hover:opacity-80">
                                        <img src={o.items[0]?.product_image} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-[#EADFD5] object-cover" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{shortId(o._id)}</p>
                                            <p className="truncate text-xs text-[#766D66]">{formatDate(o.createdAt)}</p>
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <span className="text-sm font-semibold">{formatMoney(o.total_amount)}</span>
                                            <Badge value={o.order_status} />
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            {/* row 2: best sellers and quick actions, the same height */}
            <div className="grid items-stretch gap-4 lg:grid-cols-3">
                <Card className="min-w-0 pb-4 lg:col-span-2">
                    <CardHeader title="Top Selling Products" to="/dashboard/products" />
                    {data.top_products.length === 0 ? (
                        <p className="px-4 pt-3 text-sm text-[#766D66]">No sales in this period.</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 px-4 pt-3 sm:grid-cols-4">
                            {data.top_products.map((p) => (
                                <div key={p._id} className="min-w-0">
                                    <img src={p.image} alt="" className="aspect-[4/5] w-full rounded-lg bg-[#EADFD5] object-cover" />
                                    <p className="mt-2 truncate text-sm">{p.name}</p>
                                    <p className="text-sm font-semibold">{formatMoney(p.revenue / p.sold)}</p>
                                    <p className="text-xs text-[#766D66]">{p.sold.toLocaleString("en-US")} sold</p>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                <Card className="flex min-w-0 flex-col p-4">
                    <h2 className="text-base font-semibold">Quick Actions</h2>
                    <div className="mt-3 grid flex-1 grid-cols-2 grid-rows-2 gap-3">
                        {QUICK_ACTIONS.map(({ icon: Icon, label, to }) => (
                            <Link key={label} to={to} className="flex flex-col items-center justify-center gap-2 rounded-xl bg-[#F1E4DA] px-3 py-4 text-center text-sm transition-colors hover:bg-[#E8CFCB]">
                                <Icon size={22} strokeWidth={1.5} className="text-[#A8757B]" />
                                {label}
                            </Link>
                        ))}
                    </div>
                </Card>
            </div>

            {data.low_stock.length > 0 && (
                <Card className="mt-4 p-4">
                    <h2 className="flex items-center gap-2 text-base font-semibold"><AlertTriangle size={16} className="text-[#A8757B]" /> Low stock</h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {data.low_stock.map((p) => (
                            <Link key={p._id} to="/dashboard/products" className="flex items-center gap-3 hover:text-[#A8757B]">
                                <img src={p.images?.[0]?.url} alt="" className="h-10 w-8 rounded-md bg-[#EADFD5] object-cover" />
                                <span className="flex-1 truncate text-sm font-medium">{p.name}</span>
                                <Pill tone={p.stock_quantity === 0 ? "red" : "amber"}>{p.stock_quantity === 0 ? "Sold out" : `${p.stock_quantity} left`}</Pill>
                            </Link>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
};

export default DashboardPage;
