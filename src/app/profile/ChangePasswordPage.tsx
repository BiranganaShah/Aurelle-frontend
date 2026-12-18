import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft,  Eye, EyeOff,LockKeyhole, ShieldCheck,} from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import { useChangePassword } from "../../hook/api/useAuth";
type PasswordInputProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    toggleVisibility: () => void;
    placeholder: string;
};

const PasswordInput = ({
    label,
    value,
    onChange,
    visible,
    toggleVisibility,
    placeholder,
}: PasswordInputProps) => (
    <div>
        <label className="mb-1.5 block text-[11px] uppercase tracking-widest text-gray-600">
            {label}
        </label>

        <div className="relative">
            <input
                type={visible ? "text" : "password"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                required
                className="w-full border border-[#EADFD5] bg-[#FDFBF9] px-4 py-2.5 pr-12 text-sm text-[#171515] outline-none transition focus:border-[#A8757B]"
            />

            <button
                type="button"
                onClick={toggleVisibility}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#A8757B]"
                aria-label={visible ? "Hide password" : "Show password"}
            >
                {visible ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
        </div>
    </div>
);

const ChangePasswordPage = () => {
    const navigate = useNavigate();
    const changePassword = useChangePassword();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const passwordRequirements = [
        {
            label: "At least 8 characters",
            valid: newPassword.length >= 8,
        },
        {
            label: "One uppercase letter",
            valid: /[A-Z]/.test(newPassword),
        },
        {
            label: "One lowercase letter",
            valid: /[a-z]/.test(newPassword),
        },
        {
            label: "One number",
            valid: /[0-9]/.test(newPassword),
        },
        {
            label: "One special character",
            valid: /[^A-Za-z0-9\s]/.test(newPassword),
        },
        {
            label: "No spaces",
            valid: newPassword.length > 0 && /^\S+$/.test(newPassword),
        },
    ];

    const isPasswordStrong = passwordRequirements.every(
        (requirement) => requirement.valid
    );

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isPasswordStrong) return;
        if (newPassword !== confirmPassword) return;
        if (currentPassword === newPassword) return;

        changePassword.mutate(
            {
                currentPassword,
                newPassword,
            },
            {
                onSuccess: () => {
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    navigate("/profile");
                },
            }
        );
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#F5EFE8] lg:h-screen">
            <Navbar />

            <main className="flex flex-1 items-center justify-center px-5 py-8 lg:min-h-0 lg:overflow-y-auto lg:py-4">
                <div className="w-full max-w-4xl border border-[#EADFD5] bg-white">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADFD5] px-6 py-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5EFE8]">
                                <LockKeyhole
                                    size={21}
                                    className="text-[#A8757B]"
                                    strokeWidth={1.5}
                                />
                            </div>

                            <div>
                                <h1 className="font-serif text-2xl text-[#171515]">
                                    Change Password
                                </h1>
                                <p className="text-xs text-gray-500">
                                    Update your password to keep your AURELLE account secure.
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/profile"
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-gray-600 transition hover:text-[#A8757B]"
                        >
                            <ArrowLeft size={14} />
                            Back to Profile
                        </Link>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-6 p-6 lg:grid-cols-2 lg:gap-8"
                    >
                       
                        <div className="space-y-4">
                            <PasswordInput
                                label="Current Password"
                                value={currentPassword}
                                onChange={setCurrentPassword}
                                visible={showCurrent}
                                toggleVisibility={() => setShowCurrent(!showCurrent)}
                                placeholder="Enter current password"
                            />

                            <PasswordInput
                                label="New Password"
                                value={newPassword}
                                onChange={setNewPassword}
                                visible={showNew}
                                toggleVisibility={() => setShowNew(!showNew)}
                                placeholder="Enter new password"
                            />

                            <PasswordInput
                                label="Confirm New Password"
                                value={confirmPassword}
                                onChange={setConfirmPassword}
                                visible={showConfirm}
                                toggleVisibility={() => setShowConfirm(!showConfirm)}
                                placeholder="Confirm new password"
                            />
                            <div className="min-h-4 text-xs text-red-600" role="alert">
                                {confirmPassword && newPassword !== confirmPassword
                                    ? "Passwords do not match."
                                    : currentPassword && newPassword === currentPassword
                                      ? "New password must be different from current password."
                                      : ""}
                            </div>
                        </div>
                        <div className="flex flex-col gap-4">
                            <div className="bg-[#F5EFE8] p-4">
                                <p className="mb-3 text-[11px] uppercase tracking-widest text-[#171515]">
                                    Password Requirements
                                </p>

                                <div className="grid gap-2 sm:grid-cols-2">
                                    {passwordRequirements.map((requirement) => (
                                        <p
                                            key={requirement.label}
                                            className={`text-xs ${
                                                requirement.valid
                                                    ? "text-green-700"
                                                    : "text-gray-500"
                                            }`}
                                        >
                                            {requirement.valid ? "✓" : "○"}{" "}
                                            {requirement.label}
                                        </p>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <ShieldCheck
                                    size={17}
                                    className="mt-0.5 shrink-0 text-[#A8757B]"
                                />
                                <p className="text-xs leading-5 text-gray-500">
                                    For your security, you may need to log in again
                                    on other devices after changing your password.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    changePassword.isPending ||
                                    !currentPassword ||
                                    !isPasswordStrong ||
                                    newPassword !== confirmPassword ||
                                    newPassword === currentPassword
                                }
                                className="mt-auto w-full bg-[#171515] px-6 py-3.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#A8757B] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {changePassword.isPending
                                    ? "Updating Password..."
                                    : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ChangePasswordPage;
