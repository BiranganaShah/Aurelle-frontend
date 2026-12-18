import { Globe, Lock, Mail, Headphones } from "lucide-react";
import Reveal from "../../components/ui/Reveal";

const reasons = [
    { icon: Globe, title: "Worldwide shipping", text: "We deliver to many countries" },
    { icon: Lock, title: "Secure payment", text: "Pay safely with your card via Stripe" },
    { icon: Mail, title: "Order updates", text: "Email at every step of your order" },
    { icon: Headphones, title: "Friendly support", text: "We are here to help you" },
];

const WhyShop = () => {
    return (
        <section className="bg-[#F5EFE8] px-8 py-14 md:px-16">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                {reasons.map((item, index) => (
                    <Reveal key={item.title} delay={index * 100} className="text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#DDCCC0] text-[#A8757B] transition-all duration-300 hover:-translate-y-1 hover:border-[#A8757B] hover:bg-[#A8757B] hover:text-white motion-reduce:transition-none">
                            <item.icon size={20} strokeWidth={1.5} />
                        </div>
                        <h3 className="text-sm font-medium text-[#171515]">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-5 text-gray-500">{item.text}</p>
                    </Reveal>
                ))}
            </div>
        </section>
    );
};

export default WhyShop;
