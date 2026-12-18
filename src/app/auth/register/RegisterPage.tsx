import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegister } from "../../../hook/api/useAuth";
import { registerFormSchema, type RegisterFormData } from "../../../schemas/auth";
import registerImage from "../../../assets/images/registerImage.jpg";
import { authInput as inputClass } from "../../../components/forms/authStyles";
import AuthLayout from "../../../components/layout/user/AuthLayout";

const fields = [
    { name: "name", label: "Full Name", type: "text", placeholder: "Enter your full name", autoComplete: "name" },
    { name: "email", label: "Email Address", type: "email", placeholder: "Enter your email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", placeholder: "Create a password", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Confirm your password", autoComplete: "new-password" },
] as const;

const RegisterPage = () => {
    const registerMutation = useRegister();
    const [successMessage, setSuccessMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerFormSchema),
        mode: "onBlur",
    });

    const onSubmit = async (data: RegisterFormData) => {
        try {
            setSuccessMessage("");
            const { confirmPassword, ...payload } = data;
            await registerMutation.mutateAsync(payload);
            setSuccessMessage(
                "Account created successfully! Please check your email to verify your account."
            );
        } catch (error) {
            console.error("Registration failed:", error);
        }
    };

    return (
        <AuthLayout image={registerImage} cardClassName="text-[13px] lg:absolute lg:left-[51vw]">
                <div className="text-center">
                    <h2 className="font-serif text-[2.1em] leading-tight text-[#171515]">
                        Create Account
                    </h2>
                    <p className="mt-[0.3em] italic text-[#171515]">
                        Join us and discover your style.
                    </p>
                </div>
                {successMessage && (
                    <p className="mt-[1em] rounded bg-green-50 p-[0.7em] text-green-700">
                        {successMessage}
                    </p>
                )}
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-[1em] space-y-[0.7em]">
                    {fields.map((field) => (
                        <div key={field.name}>
                            <label htmlFor={field.name} className="font-semibold text-[#171515]">
                                {field.label}
                            </label>
                            <div className="mt-[0.3em] flex h-[2.8em] items-center gap-[0.6em] rounded-[0.7em] border border-[#DDCCC0] bg-[#FAF0E8] px-[1em] focus-within:border-[#A8757B]">
                                <input
                                    id={field.name}
                                    type={field.type === "password" && showPassword ? "text" : field.type}
                                    placeholder={field.placeholder}
                                    autoComplete={field.autoComplete}
                                    className={inputClass}
                                    {...register(field.name)}
                                />
                                {field.type === "password" && (
                                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-[0.85em] text-[#A8757B]">
                                    {showPassword ? "Hide" : "Show"}
                                       </button> 
                                    )}
                            </div>
                            {errors[field.name] && (
                                <p className="mt-[0.2em] text-red-600">{errors[field.name]?.message}</p>
                            )}
                        </div>
                    ))}

                    <button type="submit" disabled={isSubmitting} className="!mt-[1.2em] h-[3em] w-full rounded-[0.3em] bg-[#1C1B1B] font-semibold text-white transition-colors hover:bg-[#A8757B] disabled:opacity-60">
                    {isSubmitting ? "Creating..." : "Create Account"}
                    </button>
                </form>
                <p className="mt-[1.1em] text-center text-[#766D66]">
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-[#A8757B] hover:text-[#171515]">
                        Sign In
                    </Link>
                </p>
        </AuthLayout>
    );
};
export default RegisterPage;
