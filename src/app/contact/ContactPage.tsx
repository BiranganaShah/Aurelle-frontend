import { Link } from "react-router-dom";
import { Clock3, Mail, MessageCircle, Phone } from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import Reveal from "../../components/ui/Reveal";
import SupportForm from "../../components/SupportForm";
import useAuthStore from "../../store/authStore";
import { CONTACT_EMAIL, CONTACT_HOURS, CONTACT_PHONE } from "../../constants/contact";

const ContactPage = () => {
    const { user } = useAuthStore();

    const info = [
        { icon: Phone, title: "Call us", text: CONTACT_PHONE, href: `tel:${CONTACT_PHONE.replace(/\s+/g, "")}` },
        { icon: Mail, title: "Email", text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
        { icon: Clock3, title: "Phone hours", text: CONTACT_HOURS },
    ];

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />
            <main className="mx-auto grid max-w-[1000px] gap-10 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-[1fr_1.4fr]">
                <Reveal>
                    <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Contact us</p>
                    <h1 className="mb-3 font-serif text-3xl sm:text-4xl">We would love to hear from you</h1>
                    <p className="mb-6 text-sm leading-7 text-[#766D66]">
                        Call us or send a message about your order, sizing or delivery. We reply by email.
                    </p>

                    <div className="space-y-3">
                        {info.map((item) => {
                            const body = (
                                <>
                                    <item.icon size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[#A8757B]" />
                                    <div>
                                        <p className="text-sm font-medium">{item.title}</p>
                                        <p className="mt-0.5 text-sm text-[#766D66]">{item.text}</p>
                                    </div>
                                </>
                            );
                            const box = "flex items-start gap-3 border border-[#DDCCC0] bg-[#FFFCF9]/60 p-4";
                            return item.href ? (
                                <a key={item.title} href={item.href} className={`${box} transition-colors hover:border-[#A8757B]`}>{body}</a>
                            ) : (
                                <div key={item.title} className={box}>{body}</div>
                            );
                        })}
                    </div>

                    <Link to="/help-support" className="mt-5 flex items-center gap-2 text-sm text-[#A8757B] hover:underline">
                        <MessageCircle size={15} /> FAQs and your previous messages
                    </Link>
                </Reveal>

                <Reveal delay={120}>
                    {user ? (
                        <SupportForm defaultName={user.name} defaultEmail={user.email} />
                    ) : (
                        <div className="border border-[#E3D5CA] bg-[#FAF7F3] p-8 text-center">
                            <p className="font-serif text-2xl">Please log in to send a message</p>
                            <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-[#766D66]">
                                Logging in lets us link your message to your orders. You can also call us on the number shown.
                            </p>
                            <Link to="/login" className="mt-5 inline-block bg-[#171515] px-8 py-3 text-xs tracking-[0.15em] text-white hover:bg-[#A8757B]">
                                LOGIN
                            </Link>
                        </div>
                    )}
                </Reveal>
            </main>

            <Footer />
        </div>
    );
};

export default ContactPage;
