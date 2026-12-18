import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Clock, Mail, MessageCircle, Phone, Search } from "lucide-react";
import Navbar from "../components/layout/user/Navbar";
import Footer from "../components/layout/user/Footer";
import SupportForm from "../components/SupportForm";
import useAuthStore from "../store/authStore";
import { formatDateTime } from "../utils/format";
import { useMySupportMessages } from "../hook/queries/useMySupportMessages";
import { formatMoney } from "../utils/format";
import { getDeliveryDays, getShippingCharge } from "../constants/shipping";
import { CONTACT_EMAIL, CONTACT_HOURS, CONTACT_PHONE } from "../constants/contact";

const TOPICS = ["All", "Orders", "Shipping", "Payment", "Returns & Refunds", "Account"] as const;

interface Faq {
    topic: Exclude<(typeof TOPICS)[number], "All">;
    q: string;
    a: string;
}

const FAQS: Faq[] = [
    { topic: "Orders", q: "How can I track my order?", a: "Go to My Orders in your account. Each order shows its current status: Placed, Confirmed, Processing, Shipped, Out for delivery or Delivered. We also send you an email when the status changes." },
    { topic: "Orders", q: "Can I cancel my order?", a: "Yes, you can cancel from My Orders while the order is still Placed or Confirmed. Once it is being processed or shipped it can no longer be cancelled online, so please contact us. If you already paid, the money is refunded to your card." },
    { topic: "Orders", q: "I did not receive an order confirmation email", a: "Please check your spam or promotions folder first. An order is confirmed only after the payment succeeds, so also check My Orders to see if it shows as paid. If you still cannot find it, send us a message with your email address." },
    { topic: "Orders", q: "Can I change my delivery address after ordering?", a: "Please contact us as soon as possible with your order details. We can change the address only if the order has not been shipped yet." },
    { topic: "Shipping", q: "How long does delivery take?", a: `Delivery to Nepal takes about ${getDeliveryDays("NP")} days. For all other countries it takes about ${getDeliveryDays("ZZ")} days. Delivery time can change a little because of customs or weather.` },
    { topic: "Shipping", q: "How much is the delivery charge?", a: `Delivery to Nepal costs ${formatMoney(getShippingCharge("NP"))} and to all other countries ${formatMoney(getShippingCharge("ZZ"))}. The exact charge is shown at checkout before you pay.` },
    { topic: "Shipping", q: "Which countries do you ship to?", a: "We ship to Nepal and to many other countries. Choose your country at checkout. If your country is in the list, we can deliver there." },
    { topic: "Payment", q: "What payment methods are available?", a: "We accept online card payment only. You are taken to a secure payment page at checkout, and your card details are never kept on our website." },
    { topic: "Payment", q: "In which currency do I pay?", a: "All prices are shown and charged in US dollars ($)." },
    { topic: "Payment", q: "My payment failed or I left the payment page. What now?", a: "No money is taken if the payment does not complete. Your order stays unpaid and expires after a short time. Just place the order again from your bag." },
    { topic: "Payment", q: "I paid but the order shows as unpaid", a: "Sometimes the bank takes a few minutes to confirm. Open My Orders again after a moment. If it still shows unpaid, contact us with your order number." },
    { topic: "Returns & Refunds", q: "How can I return a product?", a: "Please contact us with your order number and the reason for the return. We will reply by email and tell you the next steps." },
    { topic: "Returns & Refunds", q: "When will I get my refund?", a: "When an order is cancelled after payment, the refund is sent back to the card you paid with. Banks usually show it within 5 to 10 working days." },
    { topic: "Account", q: "I forgot my password", a: "On the login page choose Forgot password. We will email you a link to set a new one." },
    { topic: "Account", q: "How do I change my password or profile?", a: "Open the account menu at the top right, then choose My Profile or Change Password." },
];

const statusStyle = (status: string) =>
    status === "RESOLVED"
        ? "border-green-200 bg-green-50 text-green-700"
        : status === "IN_PROGRESS"
          ? "border-blue-200 bg-blue-50 text-blue-700"
          : "border-[#E3D5CA] bg-[#F5EFE8] text-[#A8757B]";

const HelpSupportPage = () => {
    const { user } = useAuthStore();
    const [topic, setTopic] = useState<(typeof TOPICS)[number]>("All");
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState<string | null>(null);

    const { data: messages = [], isLoading, isError } = useMySupportMessages(Boolean(user));

    const shown = useMemo(() => {
        const text = query.trim().toLowerCase();
        return FAQS.filter(
            (f) => (topic === "All" || f.topic === topic) && (!text || f.q.toLowerCase().includes(text) || f.a.toLowerCase().includes(text))
        );
    }, [topic, query]);

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />

            <main className="mx-auto max-w-[900px] px-4 py-12 sm:px-8 sm:py-16">
                {/* title + search */}
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Help &amp; Support</p>
                <h1 className="font-serif text-3xl sm:text-4xl">How can we help you?</h1>

                <div className="relative mt-6">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#766D66]" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for an answer, e.g. delivery, refund, password"
                        aria-label="Search help"
                        className="w-full border border-[#DDCCC0] bg-white/70 py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[#A8757B]"
                    />
                </div>

                {/* topics */}
                <div className="mt-5 flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => setTopic(t)}
                            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
                                topic === t ? "border-[#171515] bg-[#171515] text-white" : "border-[#DDCCC0] hover:border-[#A8757B] hover:text-[#A8757B]"
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* FAQ */}
                <div className="mt-6 divide-y divide-[#E3D5CA] border-y border-[#E3D5CA]">
                    {shown.length === 0 && (
                        <p className="py-10 text-center text-sm text-[#766D66]">
                            No answer found. Please send us a message below and we will help you.
                        </p>
                    )}
                    {shown.map((f) => {
                        const isOpen = open === f.q;
                        return (
                            <div key={f.q} className="py-4">
                                <button
                                    type="button"
                                    onClick={() => setOpen(isOpen ? null : f.q)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center justify-between gap-4 text-left"
                                >
                                    <span className="text-sm font-medium sm:text-base">{f.q}</span>
                                    <ChevronDown size={16} className={`shrink-0 text-[#A8757B] transition-transform ${isOpen ? "rotate-180" : ""}`} />
                                </button>
                                {isOpen && <p className="mt-3 max-w-2xl pr-6 text-sm leading-7 text-[#766D66]">{f.a}</p>}
                            </div>
                        );
                    })}
                </div>

                {/* still need help */}
                <section id="contact" className="mt-16 grid gap-8 md:grid-cols-[1fr_1.4fr]">
                    <div>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Still need help?</p>
                        <h2 className="mb-3 font-serif text-2xl sm:text-3xl">Talk to our team</h2>
                        <p className="mb-5 text-sm leading-7 text-[#766D66]">Send us a message and we will reply by email. Please include your order number if you have one.</p>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3"><Phone size={16} className="mt-0.5 text-[#A8757B]" /><a href={`tel:${CONTACT_PHONE.replace(/\s+/g, "")}`} className="hover:text-[#A8757B]">{CONTACT_PHONE}</a></li>
                            <li className="flex items-start gap-3"><Mail size={16} className="mt-0.5 text-[#A8757B]" /><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#A8757B]">{CONTACT_EMAIL}</a></li>
                            <li className="flex items-start gap-3"><Clock size={16} className="mt-0.5 text-[#A8757B]" /><span className="text-[#766D66]">{CONTACT_HOURS}</span></li>
                        </ul>
                    </div>

                    {user ? (
                        <SupportForm defaultName={user.name} defaultEmail={user.email} />
                    ) : (
                        <div className="border border-[#E3D5CA] bg-[#FAF7F3] p-8 text-center">
                            <p className="font-serif text-2xl">Please log in to send a message</p>
                            <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-[#766D66]">Or call us on the number shown.</p>
                            <Link to="/login" className="mt-5 inline-block bg-[#171515] px-8 py-3 text-xs tracking-[0.15em] text-white hover:bg-[#A8757B]">LOGIN</Link>
                        </div>
                    )}
                </section>

                {/* my requests */}
                {user && (
                    <section id="my-support-requests" className="mt-16">
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Your conversations</p>
                        <h2 className="mb-5 font-serif text-2xl sm:text-3xl">My Support Requests</h2>

                        {isLoading ? (
                            <p className="py-6 text-sm text-[#766D66]">Loading your requests...</p>
                        ) : isError ? (
                            <p className="py-6 text-sm text-red-500">Unable to load your requests. Please try again.</p>
                        ) : messages.length === 0 ? (
                            <div className="border border-[#E3D5CA] bg-white/60 p-8 text-center">
                                <MessageCircle className="mx-auto mb-2 text-[#A8757B]" />
                                <p className="text-sm text-[#766D66]">You have not sent any messages yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {messages.map((s) => (
                                    <div key={s._id} className="border border-[#E3D5CA] bg-white p-5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="font-serif text-lg">{s.subject}</h3>
                                            <span className={`border px-3 py-1 text-[12px] uppercase tracking-wider ${statusStyle(s.status)}`}>{s.status.replace("_", " ")}</span>
                                        </div>
                                        <p className="mt-3 text-sm leading-7 text-[#514842]">{s.message}</p>
                                        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#766D66]"><Clock size={12} /> Sent on {formatDateTime(s.createdAt)}</p>

                                        {s.admin_reply ? (
                                            <div className="mt-4 border-l-2 border-[#A8757B] bg-[#F5EFE8] p-4">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-[#A8757B]">Reply from AURELLE Support</p>
                                                <p className="mt-2 text-sm leading-7 text-[#514842]">{s.admin_reply}</p>
                                                {s.replied_at && <p className="mt-2 text-xs text-[#766D66]">Replied on {formatDateTime(s.replied_at)}</p>}
                                            </div>
                                        ) : (
                                            <p className="mt-4 border-t border-[#EDE4DC] pt-3 text-sm text-[#A8757B]">Our team will reply soon.</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default HelpSupportPage;
