import { Camera } from "lucide-react";
import Reveal from "../../components/ui/Reveal";
import { useProducts } from "../../hook/api/useProduct";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../../constants/home";

const InstagramGallery = () => {
    const { data: products = [] } = useProducts();
    const photos = products.map((p) => ({ id: p._id, url: p.images?.[0]?.url, name: p.name })).filter((p) => p.url).slice(0, 6);
    if (photos.length < 3) return null;

    const link = INSTAGRAM_URL || "/shop";
    const external = Boolean(INSTAGRAM_URL);

    return (
        <section className="bg-[#F5EFE8] px-8 py-16 md:px-16">
            <Reveal className="mb-8 text-center">
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Follow along</p>
                <h2 className="font-serif text-3xl md:text-4xl">{INSTAGRAM_HANDLE}</h2>
            </Reveal>

            <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
                {photos.map((p) => (
                    <a
                        key={p.id}
                        href={link}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group relative block aspect-square overflow-hidden bg-[#EADFD5]"
                        aria-label={`${p.name} on Instagram`}
                    >
                        <img src={p.url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#171515]/0 text-white opacity-0 transition-all duration-300 group-hover:bg-[#171515]/40 group-hover:opacity-100">
                            <Camera size={20} />
                        </span>
                    </a>
                ))}
            </div>
        </section>
    );
};

export default InstagramGallery;