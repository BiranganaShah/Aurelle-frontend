import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import loginImage from "../../assets/images/aurellelogin.jpeg";
import AuthLayout from "../../components/layout/user/AuthLayout";
import { authButton, authInput, authInputBox, authLink } from "../../components/forms/authStyles";
import { useForgotPassword } from "../../hook/api/useAuth";
import { forgotPasswordFormSchema, type ForgotPasswordFormData } from "../../schemas/auth";

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const { mutateAsync, isPending } = useForgotPassword();

    const {
        register,handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordFormSchema),
    });

    const onSubmit = async ({ email }: ForgotPasswordFormData) => {
        try {
            await mutateAsync({ email });
            navigate("/reset-password", { state: { email } });
        } catch (error) {
            console.error("Forgot password failed:", error);
        }
    };

    return (
        <AuthLayout image={loginImage} cardClassName="py-6 text-[13px] lg:absolute lg:left-[40vw]">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <h2 className="text-center font-serif text-2xl text-[#171515]">Forgot Password</h2>
                <p className="mt-2 text-center italic text-[#171515]">
                    Enter your registered email to quickly reset your password.
                </p>
                <label htmlFor="email" className="mt-5 block font-semibold text-[#171515]">
                    Email Address
                </label>
                <div className={authInputBox}>
                    <input id="email"  type="email" autoComplete="email" placeholder="Enter your email" className={authInput}
                        {...register("email")}
                    />
                </div>
                {errors.email && <p className="mt-1 text-red-600">{errors.email.message}</p>}
               <button type="submit" disabled={isPending} className={authButton}>
                    {isPending ? "Sending..." : "Send Reset Code"}
                </button>
            </form>
            <Link className={`mt-5 block text-center ${authLink}`} to="/login">
                Back to Login
            </Link>
        </AuthLayout>
    );
};
export default ForgotPasswordPage;
