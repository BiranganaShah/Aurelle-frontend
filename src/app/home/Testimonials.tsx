import Reveal from "../../components/ui/Reveal";
import { useHomeReviews } from "../../hook/api/useHome";

const Stars = ({ rating }: { rating: number }) => (
    <p className="mb-5 tracking-widest text-[#A8757B]" aria-label={`${rating} out of 5 stars`}>
        {"★".repeat(rating)}
        <span className="text-[#D6C8BD]">{"★".repeat(5 - rating)}</span>
    </p>
);

const Testimonials = () => {
    const { data: reviews = [] } = useHomeReviews(3);
    if (reviews.length === 0) {
        return null;
    }
 return (
        <section className="bg-[#F5EFE8] px-8 py-16 md:px-16">
            <Reveal className="mb-12 text-center">
                <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Customer Experiences</p>
                <h2 className="font-serif text-4xl text-[#171515]">What Our Customers Say</h2>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {reviews.map((item, index) => (
                    <Reveal key={item._id} delay={index * 120}>
                        <div className="flex h-full flex-col bg-[#EADFD5] p-8 text-center transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_14px_30px_-18px_rgba(23,21,21,0.35)] motion-reduce:transition-none">
                            <Stars rating={item.rating} />

                            <p className="mb-6 flex-1 text-sm leading-7 text-gray-600">"{item.comment}"</p>

                            <h3 className="font-serif text-xl text-[#171515]">{item.name}</h3>

                            <p className="mt-2 text-xs uppercase tracking-widest text-gray-500">on {item.product_name}</p>
                        </div>
                    </Reveal>
                ))}
            </div>
        </section>
    );
};

export default Testimonials;

