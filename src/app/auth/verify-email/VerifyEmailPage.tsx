import { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useVerifyEmail } from "../../../hook/api/useAuth";

const VerifyEmailPage = () => {
    const [searchParams] = useSearchParams();
    const verifyMutation = useVerifyEmail();
    const hasVerified = useRef(false);

    // Keep the token in memory, then take it out of the address bar so it is not left in the
    // browser history, in a screenshot or in a link that someone copies from the address bar.
    const [token] = useState(() => searchParams.get("token"));

    useEffect(() => {
        if (token) window.history.replaceState(null, "", window.location.pathname);
    }, [token]);

    useEffect(() => {
        if (!token || hasVerified.current) return;

        hasVerified.current = true;
        verifyMutation.mutate(token);
    }, [token]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5EFE8] px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
                <h1 className="mb-4 font-serif text-3xl text-[#30202B]">
                    Email Verification
                </h1>

                {!token ? (
                    <p className="text-red-600">
                        Verification token is missing or invalid.
                    </p>
                ) : verifyMutation.isPending ? (
                    <p className="text-gray-600">
                        Verifying your email, please wait...
                    </p>
                ) : verifyMutation.isSuccess ? (
                    <>
                        <p className="mb-6 text-green-700">
                            Your email has been verified successfully!
                        </p>
                        <Link
                            to="/login"
                            className="inline-block rounded-lg bg-[#30202B] px-6 py-3 text-white hover:bg-[#A64D63]"
                        >
                            Go to Login
                        </Link>
                    </>
                ) : verifyMutation.isError ? (
                    <p className="text-red-600">
                        Email verification failed. Your link may be expired or invalid.
                    </p>
                ) : null}
            </div>
        </div>
    );
};

export default VerifyEmailPage;
