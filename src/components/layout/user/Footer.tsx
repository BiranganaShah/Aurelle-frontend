import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Clock, CreditCard, Headset, Mail, Phone, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { LEGAL_LINKS } from "../../../constants/legal";
import { CONTACT_EMAIL, CONTACT_HOURS, CONTACT_PHONE } from "../../../constants/contact";

const PERKS = [
    { icon: Truck, title: "Worldwide Delivery", text: "Shipped safely to your door" },
    { icon: ShieldCheck, title: "Secure Payments", text: "Protected checkout with Stripe" },
    { icon: Headset, title: "Friendly Support", text: "We reply to every message" },
    { icon: Sparkles, title: "Curated Pieces", text: "Timeless quality, chosen with care" },
];

const LINK_COLUMNS = [
    {
        title: "Shop",
        links: [
            { label: "All Products", to: "/shop" },
            { label: "Collections", to: "/collection" },
            { label: "On Sale", to: "/shop?sale=1" },
            { label: "Wishlist", to: "/wishlist" },
        ],
    },
    {
        title: "Customer Care",
        links: [
            { label: "My Account", to: "/profile" },
            { label: "My Orders", to: "/orders" },
            { label: "Help & Support", to: "/help-support" },
            { label: "Shipping & Returns", to: "/shipping-returns" },
            { label: "Contact Us", to: "/contact" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About AURELLE", to: "/about" },
            { label: "Unsubscribe", to: "/unsubscribe" },
        ],
    },
];

const SOCIALS: { label: string; href: string; icon: ReactNode }[] = [
    {
        label: "Instagram",
        href: "https://instagram.com",
        icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
        ),
    },
    {
        label: "Facebook",
        href: "https://facebook.com",
        icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
            </svg>
        ),
    },
    {
        label: "X",
        href: "https://x.com",
        icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.3L5.6 21h-3l7.1-8.1L2 3h6.2l4.3 5.7L17.8 3zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5z" />
            </svg>
        ),
    },
];

const PAYMENT_METHODS = ["VISA", "Mastercard", "AMEX"];

const headingClass = "mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-white";
const linkClass = "text-gray-400 transition-colors hover:text-white";

const Footer = () => (
    <footer className="bg-[#171515] text-[#F5EFE8]">
        {/* Trust strip */}
        <div className="border-b border-white/10">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-8 md:px-10 lg:grid-cols-4">
                {PERKS.map(({ icon: Icon, title, text }) => (
                    <div key={title} className="flex items-start gap-3">
                        <Icon size={26} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[#C99AA0]" />
                        <div>
                            <p className="text-sm font-semibold tracking-wide">{title}</p>
                            <p className="mt-0.5 text-xs leading-5 text-gray-400">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Main links */}
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:px-10 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
            {/* Brand + contact */}
            <div>
                <Link to="/" className="font-serif text-3xl tracking-[0.12em]">
                    AURELLE
                </Link>

                <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
                    Discover timeless fashion and thoughtfully curated pieces that celebrate your elegance.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-300">
                    <li className="flex items-center gap-3">
                        <Mail size={16} className="shrink-0 text-[#C99AA0]" />
                        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white">{CONTACT_EMAIL}</a>
                    </li>
                    <li className="flex items-center gap-3">
                        <Phone size={16} className="shrink-0 text-[#C99AA0]" />
                        <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`} className="hover:text-white">{CONTACT_PHONE}</a>
                    </li>
                    <li className="flex items-start gap-3">
                        <Clock size={16} className="mt-0.5 shrink-0 text-[#C99AA0]" />
                        <span>{CONTACT_HOURS}</span>
                    </li>
                </ul>

                <div className="mt-6 flex gap-3">
                    {SOCIALS.map((social) => (
                        <a
                            key={social.label}
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={social.label}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-gray-300 transition-colors hover:border-[#A8757B] hover:bg-[#A8757B] hover:text-white"
                        >
                            {social.icon}
                        </a>
                    ))}
                </div>
            </div>

            {LINK_COLUMNS.map((column) => (
                <nav key={column.title} aria-label={column.title}>
                    <h3 className={headingClass}>{column.title}</h3>
                    <ul className="space-y-3 text-sm">
                        {column.links.map((link) => (
                            <li key={link.label}>
                                <Link to={link.to} className={linkClass}>{link.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-gray-500 md:flex-row md:px-10">
                <div className="flex flex-col items-center gap-2 md:items-start">
                    <p className="tracking-wider">© {new Date().getFullYear()} AURELLE. All rights reserved.</p>
                    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1">
                        {LEGAL_LINKS.map((link) => (
                            <li key={link.key}>
                                <Link to={link.to} className="transition-colors hover:text-white">{link.label}</Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex items-center gap-2">
                    <CreditCard size={16} className="text-gray-400" />
                    {PAYMENT_METHODS.map((method) => (
                        <span
                            key={method}
                            className="rounded border border-white/20 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-gray-300"
                        >
                            {method}
                        </span>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="flex items-center gap-2 uppercase tracking-widest text-gray-400 transition-colors hover:text-white"
                >
                    Back to top <ArrowUp size={14} />
                </button>
            </div>
        </div>
    </footer>
);

export default Footer;
