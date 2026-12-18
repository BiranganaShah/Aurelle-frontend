import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import loginImage from "../../assets/images/aurellelogin.jpeg";
import AuthLayout from "../../components/layout/user/AuthLayout";
import { authButton, authInput, authInputBox, authLink } from "../../components/forms/authStyles";
import { useForgotPassword, useResetPassword, useVerifyResetCode } from "../../hook/api/useAuth";
import {newPasswordFormSchema,resetCodeFormSchema,type NewPasswordFormData,type ResetCodeFormData,} from "../../schemas/auth";

const RESEND_SECONDS = 60;
const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const email = (location.state as { email?: string } | null)?.email;
    const [resetToken, setResetToken] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
    const verifyCode = useVerifyResetCode();
    const resetPassword = useResetPassword();
    const resendCode = useForgotPassword();
    const codeForm = useForm<ResetCodeFormData>({ resolver: zodResolver(resetCodeFormSchema) });
    const passwordForm = useForm<NewPasswordFormData>({ resolver: zodResolver(newPasswordFormSchema) });

    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft]);
    if (!email) return <Navigate to="/forgot-password" replace />;

    const onVerify = async ({ code }: ResetCodeFormData) => {
        try {
            const data = await verifyCode.mutateAsync({ email, code });
            setResetToken(data.resetToken);
        } catch (error) {
            console.error("Code verification failed:", error);
        }
    };

    const onResend = async () => {
        try {
            await resendCode.mutateAsync({ email });
            setSecondsLeft(RESEND_SECONDS);
        } catch (error) {
            console.error("Resend failed:", error);
        }
    };

    const onReset = async ({ newPassword }: NewPasswordFormData) => {
        if (!resetToken) return;
        try {
            await resetPassword.mutateAsync({ token: resetToken, newPassword });
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Password reset failed:", error);
        }
    };

    return (
        <AuthLayout image={loginImage} cardClassName="py-6 text-[13px] lg:absolute lg:left-[40vw]">
            {!resetToken ? (
                <form onSubmit={codeForm.handleSubmit(onVerify)} noValidate>
                    <h2 className="text-center font-serif text-2xl text-[#171515]">Enter Code</h2>

                    <p className="mt-2 text-center italic text-[#171515]">
                        We sent a 6 digit code to your email. It is valid for 10 minutes.
                    </p>

                    <label htmlFor="code" className="mt-5 block font-semibold text-[#171515]">
                        Reset Code
                    </label>
                    <div className={authInputBox}>
                        <input
                            id="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000"
                            className={`${authInput} text-center text-lg tracking-[0.5em]`}
                            {...codeForm.register("code")}
                        />
                    </div>
                    {codeForm.formState.errors.code && (
                        <p className="mt-1 text-red-600">{codeForm.formState.errors.code.message}</p>
                    )}

                    <button type="submit" disabled={verifyCode.isPending} className={authButton}>
                        {verifyCode.isPending ? "Checking..." : "Verify"}
                    </button>

                    <p className="mt-4 text-center text-[#766D66]">
                        Did not get the code?{" "}
                        {secondsLeft > 0 ? (
                            <span>Resend in {secondsLeft}s</span>
                        ) : (
                            <button type="button" onClick={onResend} disabled={resendCode.isPending}
                                className={authLink}
                            >
                                Resend code
                            </button>
                        )}
                    </p>
                </form>
            ) : (
                <form onSubmit={passwordForm.handleSubmit(onReset)} noValidate>
                    <h2 className="text-center font-serif text-2xl text-[#171515]">New Password</h2>

                    

                    {(["newPassword", "confirmPassword"] as const).map((name, index) => (
                        <div key={name}>
                            <label htmlFor={name} className="mt-4 block font-semibold text-[#171515]">
                                {index === 0 ? "New Password" : "Confirm Password"}
                            </label>
                            <div className={authInputBox}>
                                <input
                                    id={name}
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder={index === 0 ? "Enter new password" : "Confirm new password"}
                                    className={authInput}
                                    {...passwordForm.register(name)}
                                />
                                {index === 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="text-[0.85em] text-[#A8757B]"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                )}
                            </div>
                            {passwordForm.formState.errors[name] && (
                                <p className="mt-1 text-red-600">{passwordForm.formState.errors[name]?.message}</p>
                            )}
                        </div>
                    ))}

                    <button type="submit" disabled={resetPassword.isPending} className={authButton}>
                        {resetPassword.isPending ? "Saving..." : "Reset Password"}
                    </button>
                </form>
            )}

            <Link className={`mt-5 block text-center ${authLink}`} to="/login">
                Back to Login
            </Link>
        </AuthLayout>
    );
};

export default ResetPasswordPage;
