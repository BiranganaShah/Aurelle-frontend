import { Link } from "react-router-dom";
import {UserRound,Mail,ShieldCheck, CalendarDays, ArrowLeft,} from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import useAuthStore from "../../store/authStore";

const ProfilePage = () => {
    const { user } = useAuthStore();

    if (!user) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />
                <div className="mx-auto max-w-3xl px-6 py-24 text-center">
                    <h1 className="font-serif text-3xl text-[#171515]">
                        Profile Not Available
                    </h1>
                    <p className="mt-3 text-sm text-gray-600">
                        Please log in to view your profile.
                    </p>
                    <Link
                        to="/login"
                        className="mt-6 inline-block bg-[#171515] px-8 py-3 text-xs uppercase tracking-widest text-white hover:bg-[#A8757B]"
                    >
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });

    return (
        <div className="flex min-h-screen flex-col bg-[#F5EFE8] lg:h-screen">
            <Navbar />

            <main className="flex flex-1 items-center justify-center px-5 py-8 lg:min-h-0 lg:overflow-y-auto lg:py-4">
                <div className="w-full max-w-5xl">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h1 className="font-serif text-3xl text-[#171515]">
                                My Profile
                            </h1>
                            <p className="mt-1 text-sm text-gray-600">
                                Manage your personal account information.
                            </p>
                        </div>

                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-gray-600 transition hover:text-[#A8757B]"
                        >
                            <ArrowLeft size={15} />
                            Back to Home
                        </Link>
                    </div>

                    <div className="grid gap-5 md:grid-cols-[260px_1fr]">
                        <div className="flex flex-col items-center justify-center bg-[#EADFD5] p-6 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EFE8]">
                                <UserRound
                                    size={36}
                                    strokeWidth={1.2}
                                    className="text-[#A8757B]"
                                />
                            </div>

                            <h2 className="mt-4 font-serif text-xl text-[#171515]">
                                {user.name}
                            </h2>

                            <p className="mt-1 break-all text-sm text-gray-600">
                                {user.email}
                            </p>

                            <div className="mt-4 inline-flex items-center gap-2 border border-[#A8757B]/40 px-3 py-1.5 text-[11px] uppercase tracking-widest text-[#171515]">
                                <ShieldCheck size={14} />
                                {user.isVerified ? "Verified Account" : "Not Verified"}
                            </div>
                        </div>
                        <div className="border border-[#EADFD5] bg-white p-6">
                            <h2 className="font-serif text-xl text-[#171515]">
                                Personal Information
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Your registered account details.
                            </p>

                            <div className="mt-4 divide-y divide-[#EADFD5]">
                                <div className="flex items-start gap-4 py-3">
                                    <UserRound className="mt-0.5 shrink-0 text-[#A8757B]" size={19} />
                                    <div>
                                        <p className="text-[11px] uppercase tracking-widest text-gray-500">
                                            Full Name
                                        </p>
                                        <p className="mt-1 text-sm text-[#171515]">
                                            {user.name}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 py-3">
                                    <Mail className="mt-0.5 shrink-0 text-[#A8757B]" size={19} />
                                    <div>
                                        <p className="text-[11px] uppercase tracking-widest text-gray-500">
                                            Email Address
                                        </p>
                                        <p className="mt-1 break-all text-sm text-[#171515]">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 py-3">
                                    <CalendarDays className="mt-0.5 shrink-0 text-[#A8757B]" size={19} />
                                    <div>
                                        <p className="text-[11px] uppercase tracking-widest text-gray-500">
                                            Member Since
                                        </p>
                                        <p className="mt-1 text-sm text-[#171515]">
                                            {formatDate(user.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EADFD5] pt-5">
                                <div>
                                    <h3 className="font-serif text-lg text-[#171515]">
                                        Account Security
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Keep your account secure by updating your password.
                                    </p>
                                </div>

                                <Link
                                    to="/change-password"
                                    className="border border-[#171515] px-5 py-3 text-xs uppercase tracking-widest text-[#171515] transition hover:bg-[#171515] hover:text-white"
                                >
                                    Change Password
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProfilePage;
