import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type AuthLayoutProps = {
    image: string;
    // extra classes for the card, e.g. its horizontal position on large screens
    cardClassName?: string;
    // max width of the card, e.g. "max-w-[330px]"
    cardWidth?: string;
    children: ReactNode;
};

// Background image + top bar + card, shared by login, register, forgot and reset password pages
const AuthLayout = ({ image, cardClassName = "", cardWidth = "max-w-[285px]", children }: AuthLayoutProps) => (
    <div
        className="relative flex min-h-screen items-center justify-center bg-cover bg-[position:20%_top] px-4 py-20 md:py-24 lg:bg-top lg:bg-[length:100%_100%]"
        style={{ backgroundImage: `url(${image})` }}
    >
        <header className="absolute inset-x-0 top-0 flex h-20 items-center justify-between gap-3 px-5 md:px-6">
            <Link
                to="/"
                className="font-serif text-xl tracking-[0.12em] text-[#171515] md:text-2xl"
            >
                AURELLE
            </Link>

            <div className="flex items-center gap-3">
                <p className="text-[12px] uppercase tracking-[0.2em] text-[#171515] md:text-xs md:tracking-[0.35em]">
                    Discover Your Style
                </p>
                <span className="hidden h-px w-24 bg-[#171515]/50 md:block" />
            </div>
        </header>

        <div
            className={`w-full ${cardWidth} rounded-lg bg-[#EFE1D7]/90 px-5 py-4 shadow-lg backdrop-blur-md ${cardClassName}`}
        >
            {children}
        </div>
    </div>
);

export default AuthLayout;
