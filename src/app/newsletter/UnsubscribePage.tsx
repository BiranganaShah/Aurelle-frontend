import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { AxiosError } from "axios";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import { newsletterService } from "../../services/newsletterService";

const errorText = (e: unknown) =>
    (e as AxiosError<{ message?: string }>).response?.data?.message || "Something went wrong. Please try again.";

const UnsubscribePage = () => {
    const [params] = useSearchParams();
    const token = params.get("token");

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleUnsubscribe = async () => {
        if (!token) return;
        setLoading(true);
        setError("");
        try {
            setMessage(await newsletterService.unsubscribe(token));
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    };
    const handleRequest = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            setMessage(await newsletterService.requestUnsubscribe(email));
            setEmail("");
        } catch (err) {
            setError(errorText(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5EFE8]">
            <Navbar />
            <div className="mx-auto max-w-lg px-6 py-24 text-center">
                <h1 className="mb-4 font-serif text-4xl text-[#171515]">Newsletter</h1>

                {message ? (
                    <p className="text-sm text-gray-600">{message}</p>
                ) : token ? (
                    <>
                        <p className="mb-6 text-sm text-gray-600">Do you want to stop receiving emails from AURELLE?</p>
                        <button
                            type="button"
                            onClick={handleUnsubscribe}
                            disabled={loading}
                            className="bg-[#171515] px-8 py-3 text-xs tracking-[0.2em] text-white transition-colors hover:bg-[#A8757B] disabled:opacity-60"
                        >
                            {loading ? "PLEASE WAIT..." : "YES, UNSUBSCRIBE"}
                        </button>
                    </>
                ) : (
                    <>
                        <p className="mb-6 text-sm text-gray-600">
                            Enter your email address. We will send you a link to confirm that you want to unsubscribe.
                        </p>
                        <form onSubmit={handleRequest} className="flex flex-col gap-3 sm:flex-row">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                aria-label="Email address"
                                className="min-w-0 flex-1 border border-[#D6C8BD] bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-[#A8757B]"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-[#171515] px-6 py-3 text-xs tracking-[0.2em] text-white transition-colors hover:bg-[#A8757B] disabled:opacity-60"
                            >
                                {loading ? "PLEASE WAIT..." : "SEND LINK"}
                            </button>
                        </form>
                    </>
                )}

                {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

                <Link to="/" className="mt-8 inline-block text-xs uppercase tracking-[0.2em] text-[#A8757B] hover:underline">
                    Back to shop
                </Link>
            </div>
            <Footer />
        </div>
    );
};

export default UnsubscribePage;
