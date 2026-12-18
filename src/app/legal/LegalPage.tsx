import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import { CONTACT_EMAIL } from "../../constants/contact";
import { LEGAL_DOCS, LEGAL_LINKS, LEGAL_UPDATED, type LegalKey } from "../../constants/legal";

const LegalPage = ({ doc: key }: { doc: LegalKey }) => {
    const doc = LEGAL_DOCS[key];

    useEffect(() => {
        document.title = `${doc.title} | AURELLE`;
        window.scrollTo({ top: 0 });
    }, [doc.title]);

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />
            <header className="border-b border-[#E3D5CA] bg-[#EADFD5]">
                <div className="mx-auto max-w-[1100px] px-6 py-14 sm:px-8 sm:py-16">
                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Legal</p>
                    <h1 className="font-serif text-4xl sm:text-5xl">{doc.title}</h1>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-[#766D66]">{doc.intro}</p>
                    <p className="mt-4 text-xs uppercase tracking-wider text-[#766D66]">Last updated: {LEGAL_UPDATED}</p>
                </div>
            </header>

            <main className="mx-auto grid max-w-[1100px] gap-10 px-6 py-12 sm:px-8 lg:grid-cols-[240px_1fr]">
                <aside className="hidden lg:block">
                    <div className="sticky top-28">
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em]">On this page</p>
                        <ul className="space-y-2.5 border-l border-[#DDCCC0] text-sm">
                            {doc.sections.map((section, index) => (
                                <li key={section.id}>
                                    <a
                                        href={`#${section.id}`}
                                        className="-ml-px block border-l border-transparent pl-4 text-[#766D66] transition-colors hover:border-[#A8757B] hover:text-[#171515]"
                                    >
                                        {index + 1}. {section.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                <article className="min-w-0">
                    <div className="rounded-lg border border-[#E3D5CA] bg-white/60 p-6 sm:p-10">
                        {doc.sections.map((section, index) => (
                            <section
                                key={section.id}
                                id={section.id}
                                className="scroll-mt-28 border-b border-[#EEE3DA] py-7 first:pt-0 last:border-b-0 last:pb-0"
                            >
                                <h2 className="mb-3 font-serif text-2xl">
                                    {index + 1}. {section.title}
                                </h2>
                                {section.paragraphs?.map((text) => (
                                    <p key={text} className="mb-3 text-sm leading-7 text-[#4E4741]">{text}</p>
                                ))}
                                {section.bullets && (
                                    <ul className="space-y-2 pl-1">
                                        {section.bullets.map((text) => (
                                            <li key={text} className="flex gap-3 text-sm leading-7 text-[#4E4741]">
                                                <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8757B]" />
                                                <span>{text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>
                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                        {LEGAL_LINKS.filter((link) => link.key !== key).map((link) => (
                            <Link
                                key={link.key}
                                to={link.to}
                                className="group flex items-center justify-between rounded-lg border border-[#E3D5CA] bg-white/60 px-5 py-4 text-sm transition-colors hover:border-[#A8757B]"
                            >
                                {link.label}
                                <ArrowRight size={16} className="text-[#A8757B] transition-transform group-hover:translate-x-1" />
                            </Link>
                        ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-[#171515] p-6 text-[#F5EFE8]">
                        <div>
                            <p className="font-serif text-xl">Still have a question?</p>
                            <p className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                                <Mail size={15} /> {CONTACT_EMAIL}
                            </p>
                        </div>
                        <Link to="/contact" className="bg-white px-7 py-3 text-xs tracking-[0.2em] text-[#171515] transition-colors hover:bg-[#A8757B] hover:text-white">
                            CONTACT US
                        </Link>
                    </div>
                </article>
            </main>

            <Footer />
        </div>
    );
};

export default LegalPage;
