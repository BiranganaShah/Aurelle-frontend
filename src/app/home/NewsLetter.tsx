import { useState } from "react";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import Reveal from "../../components/ui/Reveal";
import { useSubscribeNewsletter } from "../../hook/api/useHome";

const Newsletter = () => {
    const [email, setEmail] = useState("");
    const subscribe = useSubscribeNewsletter();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        subscribe.mutate(email, {
            onSuccess: (result) => {
                if (result.already_subscribed) {
                    toast(result.message);
                } else {
                    toast.success(result.message);
                }
                setEmail("");
            },
            onError: (error) => {
                const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
                toast.error(message || "Could not subscribe. Please try again.");
            },
        });
    };

    return (
        <section className="bg-[#EADFD5] px-8 py-16 text-center md:px-16">
            <Reveal>
                <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Stay in the Loop</p>

                <h2 className="mb-5 font-serif text-4xl text-[#171515] md:text-5xl">A Little Note from AURELLE</h2>

                <p className="mx-auto mb-8 max-w-lg text-sm leading-7 text-gray-600">
                    Be the first to discover new arrivals, exclusive updates, and special offers.
                </p>

                <form onSubmit={handleSubmit} className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row">
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        aria-label="Email address"
                        className="min-w-0 flex-1 border border-[#D6C8BD] bg-white px-5 py-4 text-sm outline-none transition-colors focus:border-[#A8757B]"
                    />

                    <button
                        type="submit"
                        disabled={subscribe.isPending}
                        className="bg-[#171515] px-8 py-4 text-xs tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#A8757B] disabled:opacity-60"
                    >
                        {subscribe.isPending ? "PLEASE WAIT..." : "SUBSCRIBE"}
                    </button>
                </form>
            </Reveal>
        </section>
    );
};

export default Newsletter;

