import { Link } from "react-router-dom";
import { Globe2, Lock, Mail, MapPin, Shirt, Truck } from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import Reveal from "../../components/ui/Reveal";
import CountUp from "../../components/ui/CountUp";
import { useHomeStats } from "../../hook/api/useHome";
import { formatMoney } from "../../utils/format";
import { getDeliveryDays, getShippingCharge } from "../../constants/shipping";
const SECURITY = [
    { icon: Lock, title: "Secure online payment", text: "Pay safely online. Your card details are never kept on our website." },
    { icon: Mail, title: "Email at every step", text: "You get an email when your order is placed, shipped and delivered, so you always know where it is." },
    { icon: Shirt, title: "Private account", text: "Your account is protected with your password, and only you can see your orders." },
];
const STEPS = [
    "Choose your pieces and add them to the bag.",
    "Enter your delivery address and select your country.",
    "Pay securely online. The order is confirmed only after payment succeeds.",
    "We pack it, ship it and email you the updates until it arrives.",
];
const AboutPage = () => {
    const { data: stats } = useHomeStats();
    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />
                <main className="mx-auto max-w-[960px] px-4 py-12 sm:px-8 sm:py-16">
                {/* who we are */}
                <Reveal>
                    <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Who we are</p>
                    <h1 className="mb-5 font-serif text-3xl sm:text-5xl">AURELLE is a fashion brand from Nepal</h1>
                    <div className="space-y-3 text-sm leading-7 text-[#766D66]">
                        <p>
                            AURELLE is an online fashion store designed and run from Nepal. We sell clothing, accessories
                            footwear and other products, and we deliver to Nepal and to customers in other countries as well.
                        </p>
                        <p>
                            Our idea is simple: timeless pieces that look refined, feel comfortable and are easy to buy
                            from anywhere. We keep the collection small and focused, show clear photos, sizes and
                            prices in US dollars, and tell you the delivery charge before you pay.
                        </p>
                    </div>
                    <p className="mt-4 flex items-center gap-2 text-sm text-[#171515]">
                        <MapPin size={14} className="text-[#A8757B]" /> Based in Nepal &nbsp;•&nbsp;
                        <Globe2 size={14} className="text-[#A8757B]" /> Shipping worldwide
                    </p>
                </Reveal>
               {stats && (
                    <Reveal className="my-10 grid grid-cols-3 border-y border-[#DDCCC0] py-6 text-center">
                        {[
                            { label: "Products", value: stats.products },
                            { label: "Happy customers", value: stats.customers },
                            { label: "Countries", value: stats.countries },
                        ].map((s) => (
                            <div key={s.label}>
                                <p className="font-serif text-3xl sm:text-4xl"><CountUp end={s.value ?? 0} /></p>
                                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#766D66]">{s.label}</p>
                            </div>
                        ))}
                    </Reveal>
                )}
                {/* is it safe? */}
                <section className="mt-12">
                    <Reveal>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Is it safe to shop here?</p>
                        <h2 className="mb-6 font-serif text-2xl sm:text-4xl">Yes. Here is how we protect you</h2>
                    </Reveal>
                    <div className="grid gap-4 sm:grid-cols-3">
                        {SECURITY.map((item, i) => (
                            <Reveal key={item.title} delay={i * 80}>
                                <div className="h-full border border-[#DDCCC0] bg-[#FFFCF9]/60 p-5">
                                    <item.icon size={20} strokeWidth={1.5} className="mb-3 text-[#A8757B]" />
                                    <h3 className="mb-1.5 text-base font-medium">{item.title}</h3>
                                    <p className="text-sm leading-6 text-[#766D66]">{item.text}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </section>
               {/* how it works + delivery */}
                <section className="mt-14 grid gap-10 md:grid-cols-2">
                    <Reveal>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">How ordering works</p>
                        <ol className="mt-4 space-y-3">
                            {STEPS.map((step, i) => (
                                <li key={step} className="flex gap-3 text-sm leading-7 text-[#766D66]">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#171515] text-xs text-white">{i + 1}</span>
                                    {step}
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                    <Reveal delay={120}>
                        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Delivery</p>
                        <div className="mt-4 space-y-3">
                            {[
                                { place: "Nepal", code: "NP" },
                                { place: "All other countries", code: "ZZ" },
                            ].map((row) => (
                                <div key={row.code} className="flex items-center justify-between border border-[#DDCCC0] bg-[#FFFCF9]/60 px-4 py-3.5 text-sm">
                                    <span className="flex items-center gap-2"><Truck size={14} className="text-[#A8757B]" />{row.place}</span>
                                    <span className="text-[#766D66]">
                                        {formatMoney(getShippingCharge(row.code))} &nbsp;•&nbsp; about {getDeliveryDays(row.code)} days
                                    </span>
                                </div>
                            ))}
                        </div>
                        <p className="mt-3 text-xs text-[#766D66]">The exact charge is shown at checkout before you pay.</p>
                    </Reveal>
                </section>
                <Reveal className="mt-14 text-center">
                    <p className="mb-4 text-sm text-[#766D66]">Questions before you order?</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Link to="/shop" className="bg-[#171515] px-8 py-3 text-xs tracking-[0.15em] text-white hover:bg-[#A8757B]">START SHOPPING</Link>
                        <Link to="/contact" className="border border-[#171515] px-8 py-3 text-xs tracking-[0.15em] hover:bg-[#171515] hover:text-white">CONTACT US</Link>
                    </div>
                </Reveal>
            </main>
            <Footer />
        </div>
    );
};
export default AboutPage;
