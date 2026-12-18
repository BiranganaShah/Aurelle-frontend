import { useEffect, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { useSubscribeNewsletter } from "../hook/api/useHome";

const STORAGE_KEY = "aurelle_newsletter_modal";
const SHOW_AFTER_MS = 6000; // wait 6 seconds before showing
const HIDE_DAYS_AFTER_CLOSE = 7;
const HIDE_DAYS_AFTER_SUBSCRIBE = 365;

const hiddenUntil = (): number => {
    try {
        return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
        return 0;
    }
};

const hideFor = (days: number) => {
    try {
        localStorage.setItem(STORAGE_KEY, String(Date.now() + days * 24 * 60 * 60 * 1000));
    } catch {
        // storage can be blocked, nothing to do
    }
};

const NewsletterModal = () => {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState("");
    const subscribe = useSubscribeNewsletter();

    useEffect(() => {
        if (Date.now() < hiddenUntil()) return;

        const timer = setTimeout(() => setOpen(true), SHOW_AFTER_MS);
        return () => clearTimeout(timer);
    }, []);

    const close = () => {
        hideFor(HIDE_DAYS_AFTER_CLOSE);
        setOpen(false);
    };

    useEffect(() => {
        if (!open) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        subscribe.mutate(email, {
            onSuccess: (result) => {
                if (result.already_subscribed) toast(result.message);
                else toast.success(result.message);

                hideFor(HIDE_DAYS_AFTER_SUBSCRIBE);
                setEmail("");
                setOpen(false);
            },
            onError: (error) => {
                const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
                toast.error(message || "Could not subscribe. Please try again.");
            },
        });
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label="Join the AURELLE newsletter"
        >
            <div
                className="relative w-full max-w-md bg-[#F5EFE8] px-8 py-10 text-center shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="absolute right-4 top-4 text-gray-500 transition-colors hover:text-[#171515]"
                >
                    <X size={20} />
                </button>

                <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Stay in the Loop</p>
                <h2 className="mb-3 font-serif text-3xl text-[#171515]">Join AURELLE</h2>
                                <p className="mb-6 text-sm leading-6 text-gray-600">
                    Subscribe to get a welcome discount code by email, plus news about new arrivals and special offers.
                </p>
                

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        aria-label="Email address"
                        className="border border-[#D6C8BD] bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-[#A8757B]"
                    />
                    <button
                        type="submit"
                        disabled={subscribe.isPending}
                        className="bg-[#171515] px-6 py-3 text-xs tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#A8757B] disabled:opacity-60"
                    >
                        {subscribe.isPending ? "PLEASE WAIT..." : "SUBSCRIBE"}
                    </button>
                </form>

                <button type="button" onClick={close} className="mt-4 text-xs text-gray-500 underline hover:text-[#171515]">
                    No thanks
                </button>
            </div>
        </div>
    );
};

export default NewsletterModal;