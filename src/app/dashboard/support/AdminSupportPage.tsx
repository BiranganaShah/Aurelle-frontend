import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Download, ExternalLink, Mail, X } from "lucide-react";
import { Avatar, FilterSelect, ListState, Pill, SearchBox, Tabs } from "../../../components/admin/kit";
import { Card, PageTitle, buttonClass, formatDate, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import { QUICK_REPLIES } from "../../../constants/supportReplies";
import { useAdminReply, useAdminSupport } from "../../../hook/api/useAdmin";
import type { ISupport } from "../../../types/support";
import { downloadCsv } from "../../../utils/csv";
import { formatChatStamp, shortId } from "../../../utils/format";

type Tab = "all" | "unreplied" | "replied";
type Range = "all" | "7" | "30" | "90";
type Sort = "newest" | "oldest";

const MAX_REPLY = 1000;
const isReplied = (m: ISupport) => Boolean(m.admin_reply);
const customerOf = (m: ISupport) => (typeof m.user_id === "string" ? null : m.user_id);
const orderOf = (m: ISupport) => (m.order_id && typeof m.order_id === "object" ? m.order_id : null);

// ---------- the open conversation (right side) ----------
const Conversation = ({ item, onClose }: { item: ISupport; onClose: () => void }) => {
    const reply = useAdminReply();
    const [text, setText] = useState("");
    const box = useRef<HTMLDivElement>(null);

    // on a phone the conversation opens below the list, so bring it into view
    useEffect(() => {
        if (window.innerWidth < 1024) box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    const customer = customerOf(item);
    const order = orderOf(item);
    const phone = customer?.phoneNumber;
    const firstName = item.name.split(" ")[0];

    const fillTemplate = (template: string) => {
        const filled = template.replace("{name}", firstName);
        setText((current) => (current.trim() ? `${current.trim()}\n\n${filled}` : filled).slice(0, MAX_REPLY));
    };

    const send = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        reply.mutate({ id: item._id, payload: { admin_reply: text.trim(), status: "RESOLVED" } }, { onSuccess: () => setText("") });
    };

    return (
        <Card className="flex min-w-0 flex-col scroll-mt-4">
            <div ref={box} />
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E3D5CA] p-5">
                <div className="flex items-center gap-3">
                    <Avatar name={item.name} size="lg" />
                    <div className="min-w-0">
                        <p className="text-base font-semibold">{item.name}</p>
                        <p className="truncate text-sm text-[#766D66]">{item.email}{phone && ` · ${phone}`}</p>
                        {order && (
                            <p className="mt-0.5 text-sm text-[#766D66]">
                                Related Order:{" "}
                                <Link to={`/dashboard/orders?search=${shortId(order._id).slice(1)}`} className="inline-flex items-center gap-1 font-medium text-[#A8757B] hover:underline">
                                    {shortId(order._id)} <ExternalLink size={12} />
                                </Link>
                            </p>
                        )}
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <div className="text-right text-xs text-[#766D66]">
                        <Pill tone={isReplied(item) ? "green" : "rose"}>{isReplied(item) ? "Replied" : "Unreplied"}</Pill>
                        <p className="mt-1.5">Received: {formatDate(item.createdAt)}</p>
                    </div>
                    <button type="button" onClick={onClose} title="Close (Esc)" aria-label="Close conversation" className="rounded-full p-1.5 text-[#766D66] transition-colors hover:bg-black/5 hover:text-[#171515]">
                        <X size={18} />
                    </button>
                </div>
            </div>

            <div className="space-y-4 p-5">
                <div className="max-w-[90%] rounded-xl bg-[#F1E4DA] p-4">
                    <p className="mb-2 font-semibold">Subject: {item.subject}</p>
                    <p className="whitespace-pre-wrap leading-6">{item.message}</p>
                </div>

                {item.admin_reply && (
                    <div className="ml-auto max-w-[90%] rounded-xl border border-[#E3D5CA] bg-white p-4">
                        <p className="mb-2 text-xs text-[#766D66]">Your reply{item.replied_at && ` · ${formatDate(item.replied_at)}`}</p>
                        <p className="whitespace-pre-wrap leading-6">{item.admin_reply}</p>
                    </div>
                )}
            </div>

            <form onSubmit={send} className="border-t border-[#E3D5CA] p-5">
                <label htmlFor="support-reply" className="mb-1.5 block text-xs font-medium text-[#4A423D]">{isReplied(item) ? `Send another reply to ${item.name}` : `Reply to ${item.name}`}</label>
                <textarea id="support-reply" required minLength={2} maxLength={MAX_REPLY} rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your reply. The customer gets it by email." className={`${inputClass} resize-y`} />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                        {QUICK_REPLIES.map((q) => (
                            <button key={q.label} type="button" onClick={() => fillTemplate(q.text)} className="rounded-full border border-[#E3D5CA] bg-[#F5EFE8] px-3 py-1 text-xs text-[#4A423D] transition-colors hover:border-[#A8757B] hover:text-[#A8757B]">{q.label}</button>
                        ))}
                    </div>
                    <span className="text-xs text-[#766D66]">{text.length} / {MAX_REPLY} characters</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-xs text-[#766D66]"><Mail size={14} /> The customer will be emailed this reply.</p>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setText("")} className={ghostButtonClass}>Cancel</button>
                        <button type="submit" disabled={reply.isPending || !text.trim()} className={buttonClass}>{reply.isPending ? "Sending..." : "Send Reply"}</button>
                    </div>
                </div>
            </form>
        </Card>
    );
};

// ---------- the page ----------
const AdminSupportPage = () => {
    const { data: messages = [], isLoading, isError } = useAdminSupport();
    const [tab, setTab] = useState<Tab>("all");
    const [search, setSearch] = useState("");
    const [range, setRange] = useState<Range>("all");
    const [sort, setSort] = useState<Sort>("newest");
    const [openId, setOpenId] = useState<string | null>(null);
    const [now] = useState(Date.now); // the time the page was opened (for the date filter)

    // search and date first, so the tab numbers always match what the list can show
    const text = search.trim().toLowerCase();
    const since = range === "all" ? 0 : now - Number(range) * 86_400_000;
    const base = messages.filter((m) => new Date(m.createdAt).getTime() >= since && (!text || [m.name, m.email, m.subject, m.message].some((v) => v.toLowerCase().includes(text))));

    const unreplied = base.filter((m) => !isReplied(m)).length;
    const list = base
        .filter((m) => tab === "all" || (tab === "replied") === isReplied(m))
        .sort((a, b) => (sort === "newest" ? 1 : -1) * b.createdAt.localeCompare(a.createdAt));

    // a message opens only when it is clicked (null = none open)
    const current = list.find((m) => m._id === openId) ?? null;

    // Esc closes the open conversation
    useEffect(() => {
        if (!current) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [current]);

    const exportCsv = () =>
        downloadCsv("aurelle-support-messages.csv", [
            ["Received", "Name", "Email", "Phone", "Order", "Subject", "Message", "Status", "Reply", "Replied at"],
            ...list.map((m) => [m.createdAt, m.name, m.email, customerOf(m)?.phoneNumber, orderOf(m) ? shortId(orderOf(m)!._id) : "", m.subject, m.message, isReplied(m) ? "Replied" : "Unreplied", m.admin_reply, m.replied_at]),
        ]);

    return (
        <div>
            <PageTitle
                title="Support Messages"
                text={`(${messages.length} total messages · ${messages.filter((m) => !isReplied(m)).length} unreplied)`}
                action={<button type="button" onClick={exportCsv} disabled={list.length === 0} className={`${buttonClass} flex items-center gap-2`}><Download size={15} /> Export CSV</button>}
            />

            <Tabs
                value={tab}
                onChange={setTab}
                tabs={[
                    { value: "all", label: "All", count: base.length },
                    { value: "unreplied", label: "Unreplied", count: unreplied },
                    { value: "replied", label: "Replied", count: base.length - unreplied },
                ]}
            />

            <div className="mb-4 flex flex-wrap gap-3">
                <SearchBox value={search} onChange={setSearch} placeholder="Search name, email, or message..." />
                <FilterSelect label="Date" value={range} onChange={setRange} options={[{ value: "all", label: "All time" }, { value: "7", label: "Last 7 Days" }, { value: "30", label: "Last 30 Days" }, { value: "90", label: "Last 90 Days" }]} />
                <FilterSelect label="Sort" value={sort} onChange={setSort} options={[{ value: "newest", label: "Newest First" }, { value: "oldest", label: "Oldest First" }]} />
            </div>

            <ListState isLoading={isLoading} isError={isError} isEmpty={list.length === 0} name="messages" emptyText="No messages here.">
                <div className={`grid items-start gap-4 ${current ? "lg:grid-cols-[380px_1fr]" : ""}`}>
                    <Card className="overflow-hidden">
                        <p className="border-b border-[#E3D5CA] px-4 py-3 text-base font-semibold">Conversations ({unreplied} Unreplied)</p>
                        <ul className="max-h-[calc(100vh-340px)] min-h-[200px] divide-y divide-[#EEE3DA] overflow-y-auto">
                            {list.map((m) => (
                                <li key={m._id}>
                                    <button
                                        type="button"
                                        onClick={() => setOpenId(m._id === current?._id ? null : m._id)}
                                        aria-current={m._id === current?._id}
                                        className={`flex w-full gap-3 border-l-2 px-4 py-3 text-left transition-colors hover:bg-[#F5EFE8] ${m._id === current?._id ? "border-[#A8757B] bg-[#FBF1EE]" : "border-transparent"}`}
                                    >
                                        <Avatar name={m.name} />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="truncate font-semibold">{m.name}</span>
                                                <span className="flex shrink-0 items-center gap-1.5 text-xs text-[#766D66]">
                                                    {isReplied(m) ? <Check size={13} className="text-green-600" /> : <span className="h-2 w-2 rounded-full bg-[#A64D63]" aria-label="Unreplied" />}
                                                    {formatChatStamp(m.createdAt)}
                                                </span>
                                            </span>
                                            <span className="block truncate font-medium">{m.subject}</span>
                                            <span className="line-clamp-2 text-sm text-[#766D66]">{m.message}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </Card>

                    {current && <Conversation key={current._id + current.updatedAt} item={current} onClose={() => setOpenId(null)} />}
                </div>
            </ListState>
        </div>
    );
};

export default AdminSupportPage;
