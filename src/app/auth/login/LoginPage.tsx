import { useState } from "react";
import loginImage from "../../../assets/images/aurellelogin.jpeg";
import { authInputBox as inputBox, authInput as inputClass } from "../../../components/forms/authStyles";
import AuthLayout from "../../../components/layout/user/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { loginFormSchema } from "../../../schemas/auth";
import type { LoginFormData } from "../../../schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "../../../hook/api/useAuth";

const iconClass = "h-[1.25em] w-[1.25em] shrink-0";
const LoginPage = () => {
    const navigate = useNavigate();
    const { mutateAsync, isPending } = useLogin();
    const [showPassword, setShowPassword] = useState(false);
    const {
        register, handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginFormSchema),
    });
const onSubmit = async (data: LoginFormData) => {
        try {
            const response = await mutateAsync(data);
           if (response?.user?.role === "ADMIN") {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
        } catch (error) {
            console.error("Login failed:", error);
        }
    };

    return (
        <AuthLayout image={loginImage} cardWidth="max-w-[340px]" cardClassName="text-[13px] lg:absolute lg:left-[40vw]">
                <div className="text-center">
                    <h2 className="whitespace-nowrap font-serif text-[1.9em] leading-tight text-[#171515]">
                        Welcome to AURELLE
                    </h2>
                    <p className="mt-[0.5em] italic text-[#171515]">
                        Sign in to discover your elegance.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-[1.5em]">
                    <label htmlFor="email" className="font-semibold text-[#171515]"> Email Address</label>
                    <div className={inputBox}>
                        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="5" width="18" height="14" rx="1" />
                            <path d="M3 7l9 6 9-6" />
                        </svg>
                        <input id="email" type="email" placeholder="Enter your email" className={inputClass}
                            {...register("email")}
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-[0.3em] text-red-600">{errors.email.message}</p>
                    )}
                    <label htmlFor="password" className="mt-[1em] block font-semibold text-[#171515]">Password</label>
                    <div className={inputBox}>
                        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="5" y="10" width="14" height="11" rx="1" />
                            <path d="M8 10V7a4 4 0 018 0v3" />
                        </svg>
                        <input id="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" className={inputClass}
                            {...register("password")}
                        />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="text-[#766D66]">
                            <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
                                <circle cx="12" cy="12" r="3" />
                                {showPassword && <path d="M4 4l16 16" />}
                            </svg>
                        </button>
                    </div>
                    {errors.password && (
                        <p className="mt-[0.3em] text-red-600">{errors.password.message}</p>
                    )}
                    <div className="mt-[1em] text-right">
                        <Link to="/forgot-password" className="text-[#A8757B] hover:text-[#171515]">
                            Forgot Password?
                        </Link>
                    </div>
                   <button type="submit" disabled={isPending}  className="mt-[1.2em] h-[3em] w-full rounded-[0.3em] bg-[#1C1B1B] font-semibold text-white transition-colors hover:bg-[#A8757B] disabled:opacity-60">
                        {isPending ? "Signing In..." : "Sign In"}
                    </button>
                </form>
                <div className="my-[1.1em] flex items-center gap-[1.2em]">
                    <div className="h-px flex-1 bg-[#CDBBAF]" />
                    <span className="text-[0.85em] text-[#766D66]">OR</span>
                    <div className="h-px flex-1 bg-[#CDBBAF]" />
                </div>
                <p className="text-center text-[#766D66]">
                    Don't have an account?{" "}
                    <Link to="/register" className="font-semibold text-[#A8757B] hover:text-[#171515]">
                        Create Account
                    </Link>
                </p>
                </AuthLayout>
    );
};
export default LoginPage;
