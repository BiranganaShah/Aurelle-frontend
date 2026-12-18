import { Link } from "react-router-dom";
import Reveal from "../../components/ui/Reveal";
import { useProducts } from "../../hook/api/useProduct";
import { useCategories } from "../../hook/api/useCategory";

const CATEGORY_TEXT: Record<string, string> = {
    Clothing: "Explore tailoring",
    Accessories: "Crafted details",
    Footwear: "Grounded luxury",
};

const FeaturedCategories = () => {
    const { data: products = [], isLoading: productsLoading } = useProducts();
    const { data: categories = [], isLoading: categoriesLoading } = useCategories();

    const isLoading = productsLoading || categoriesLoading;
const cards = categories
    .filter((category) => category.is_active !== false)
    .map((category) => {
        const inCategory = products.filter(
            (product) => product.category_id?._id === category._id
        );

        return {
            id: category._id,
            name: category.name,
            text: CATEGORY_TEXT[category.name] || `Explore ${category.name}`,
            image: inCategory[0]?.images?.[0]?.url,
            count: inCategory.length,
        };
    });
    if (!isLoading && cards.length === 0) {
        return null;
    }
 return (
        <section className="bg-[#F5EFE8] px-8 py-16 md:px-16">
            <Reveal className="mb-10 text-center">
                <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#A8757B]">
                    Explore AURELLE
                </p>
                <h2 className="font-serif text-4xl text-[#171515]">
                    The AURELLE Edit
                </h2>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                {isLoading
                    ? Array.from({ length: 3 }).map((_, index) => (
                          <div
                              key={index}
                              className="h-[300px] animate-pulse bg-[#EADFD5] sm:h-[340px] lg:h-[380px]"
                          />
                      ))
                    : cards.map((card, index) => (
                          <Reveal key={card.id} delay={index * 120}>
                              <Link
                                  to={`/shop?category=${encodeURIComponent(card.name)}`}
                                  className="group relative block overflow-hidden bg-[#EADFD5]"
                              >
                                <div className="relative h-[300px] w-full overflow-hidden bg-[#EADFD5] sm:h-[340px] lg:h-[380px]">
    {card.image ? (
        <img
            src={card.image}
            alt={card.name}
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
        />
    ) : (
        <div className="flex h-full items-center justify-center">
            <span className="font-serif text-4xl text-[#A8757B]">
                {card.name}
            </span>
        </div>
    )}
</div>
<div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
<div className="absolute inset-x-0 bottom-0 p-6 text-white">
    <h3 className="font-serif text-2xl">
    {card.name}
    </h3>

                                      <p className="mt-1 text-xs text-white/85">
                                          {card.count}{" "}
                                          {card.count === 1 ? "product" : "products"}
                                      </p>

                                      <div className="grid grid-rows-[0fr] transition-all duration-500 ease-out group-hover:grid-rows-[1fr] motion-reduce:transition-none">
                                          <div className="overflow-hidden">
                                              <p className="pt-1 text-xs text-white/85">
                                                  {card.text}
                                              </p>
                                              <p className="pt-3 text-[12px] uppercase tracking-[0.25em]">
                                                  Shop now →
                                              </p>
                                          </div>
                                      </div>
                                  </div>
                              </Link>
                          </Reveal>
                      ))}
            </div>
        </section>
    );
};

export default FeaturedCategories;
