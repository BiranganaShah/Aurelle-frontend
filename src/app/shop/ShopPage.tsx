import { Link, useSearchParams } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import {useWishlist,useAddToWishlist,useRemoveFromWishlist} from "../../hook/api/useWishlist";
import toast from "react-hot-toast";
import { useProducts } from "../../hook/api/useProduct";
import { useCategories } from "../../hook/api/useCategory";
import { useEffect, useState } from "react";
import { useAddToCart } from "../../hook/api/useCart";
import Navbar from "../../components/layout/user/Navbar";
import ProductOffer from "../../components/ProductOffer";
import { formatMoney } from "../../utils/format";

const PER_PAGE = 16;

type Variant = {
    _id: string;
    color_name?: string;
    color_code?: string;
    size?: string;
    stock_quantity: number;
};

type Extra = {
    variants?: Variant[];
    createdAt?: string;
};


const unique = (values: (string | undefined)[]) =>
    [...new Set(values.filter((v): v is string => !!v))];

const toggle = (list: string[], value: string) =>
    list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];

const box =
    "w-full rounded-md border border-[#DDCCC0] bg-white/60 px-3 py-2 text-xs outline-none focus:border-[#A8757B]";

const getCategoryTagline = (name: string) => {
    switch (name.toLowerCase()) {
        case "clothing":
            return "Explore Tailoring";
        case "accessories":
            return "Crafted Details";
        case "footwear":
            return "Grounded Luxury";
        default:
            return `Explore ${name}`;
    }
};

const ShopPage = () => {
    const [searchParams] = useSearchParams();

    // Dynamic categories from backend
    const {
        data: categoryData = [],
        isLoading: categoriesLoading,
        isError: categoriesError,
    } = useCategories();

    const categoryOptions = categoryData
        .filter((category) => category.is_active !== false)
        .map((category) => ({
            name: category.name,
            tagline: getCategoryTagline(category.name),
        }));

    const [categories, setCategories] = useState<string[]>(() => {
        const wanted = searchParams.get("category");
        return wanted ? [wanted] : [];
    });

    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState(
        () => searchParams.get("max") ?? ""
    );
    const [inStockOnly, setInStockOnly] = useState(false);
    const [onSaleOnly, setOnSaleOnly] = useState(
        () => searchParams.get("sale") === "1"
    );
    const [showFilters, setShowFilters] = useState(false);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState(
        () => searchParams.get("search") ?? ""
    );
    const [sortOption, setSortOption] = useState("newest");

    // Update filters when URL search parameters change
    useEffect(() => {
        setSearchTerm(searchParams.get("search") ?? "");
        setOnSaleOnly(searchParams.get("sale") === "1");
        setMaxPrice(searchParams.get("max") ?? "");

        const wanted = searchParams.get("category");
        setCategories(wanted ? [wanted] : []);

        setPage(1);
    }, [searchParams]);

    const [now] = useState(() => Date.now());

    // Products
    const {
        data: products = [],
        isLoading,
        isError,
    } = useProducts(
        searchTerm,
        sortOption === "newest" ? undefined : sortOption
    );

    // Authentication
    const { user } = useAuthStore();
    const isLoggedIn = Boolean(user);

    // Cart
    const addToCart = useAddToCart();

    const [picking, setPicking] = useState<{
        id: string;
        name: string;
        variants: Variant[];
    } | null>(null);

    const [variantId, setVariantId] = useState("");

    const addItem = (
        productId: string,
        selectedVariant: string | null
    ) => {
        addToCart.mutate(
            {
                productId,
                variantId: selectedVariant,
                quantity: 1,
            },
            {
                onSuccess: () => {
                    toast.success("Added to cart");
                    setPicking(null);
                },
                onError: (error) => {
                    const { response } = error as {
                        response?: {
                            data?: {
                                message?: string;
                            };
                        };
                    };

                    toast.error(
                        response?.data?.message ??
                            "Unable to add to cart"
                    );
                },
            }
        );
    };

    const handleAddToCart = (
        id: string,
        name: string,
        variants: Variant[]
    ) => {
        if (!isLoggedIn) {
            toast.error(
                "Please login to add items to your cart."
            );
            return;
        }

        if (variants.length) {
            setVariantId("");
            setPicking({
                id,
                name,
                variants,
            });
        } else {
            addItem(id, null);
        }
    };

    // Wishlist
    const { data: wishlist } = useWishlist(isLoggedIn);
    const addToWishlist = useAddToWishlist();
    const removeFromWishlist = useRemoveFromWishlist();

    // Check whether product is in wishlist
    const isWishlisted = (productId: string) => {
        return (
            wishlist?.products?.some(
                (item) => item._id === productId
            ) ?? false
        );
    };

    // Toggle wishlist
    const handleWishlist = (productId: string) => {
        if (!isLoggedIn) {
            toast.error(
                "Please login to use your wishlist."
            );
            return;
        }

        if (isWishlisted(productId)) {
            removeFromWishlist.mutate(productId, {
                onSuccess: () => {
                    toast.success("Removed from wishlist");
                },
                onError: () => {
                    toast.error(
                        "Unable to remove from wishlist"
                    );
                },
            });
        } else {
            addToWishlist.mutate(productId, {
                onSuccess: () => {
                    toast.success("Added to wishlist");
                },
                onError: () => {
                    toast.error(
                        "Unable to add to wishlist"
                    );
                },
            });
        }
    };

    // Prepare product data
    const items = products.map((product) => {
        const {
            variants = [],
            createdAt,
        } = product as unknown as Extra;

        const stock = variants.length
            ? variants.reduce(
                  (total, v) => total + v.stock_quantity,
                  0
              )
            : product.stock_quantity;

        return {
            product,
            variants,
            stock,
            price:
                product.discount_price ?? product.price,
            onSale:
                product.discount_price != null &&
                product.discount_price < product.price,
            isNew:
                !!createdAt &&
                now - new Date(createdAt).getTime() <
                    30 * 24 * 60 * 60 * 1000,
        };
    });

    // Filter products
    const filtered = items.filter(
        (i) =>
            (!categories.length ||
                categories.includes(
                    i.product.category_id?.name ?? ""
                )) &&
            (!minPrice ||
                i.price >= Number(minPrice)) &&
            (!maxPrice ||
                i.price <= Number(maxPrice)) &&
            (!inStockOnly || i.stock > 0) &&
            (!onSaleOnly || i.onSale)
    );

    // Color codes
    const colorCodes = new Map(
        items.flatMap((i) =>
            i.variants.map(
                (v) =>
                    [v.color_name, v.color_code] as const
            )
        )
    );

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filtered.length / PER_PAGE)
    );

    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PER_PAGE;

    const visible = filtered.slice(
        start,
        start + PER_PAGE
    );

    // Active filters
    const activeFilters = [
        ...categories,
        ...(minPrice
            ? [`From ${formatMoney(Number(minPrice))}`]
            : []),
        ...(maxPrice
            ? [`Up to ${formatMoney(Number(maxPrice))}`]
            : []),
        ...(inStockOnly ? ["In stock"] : []),
        ...(onSaleOnly ? ["On sale"] : []),
    ];

    // Clear filters
    const clearAll = () => {
        setCategories([]);
        setMinPrice("");
        setMaxPrice("");
        setInStockOnly(false);
        setOnSaleOnly(false);
        setPage(1);
    };

    // Scroll to products
    const scrollToProducts = () =>
        document
            .getElementById("products")
            ?.scrollIntoView({
                behavior: "smooth",
            });

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />

            {/* Hero */}
            <section className="border-b border-[#E8DCD2] bg-gradient-to-r from-[#F2E9E0] to-[#EADDD1]">
                <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-8 lg:grid-cols-[1fr_1.3fr]">
                    <div>
                        <h1 className="font-serif text-3xl uppercase leading-tight md:text-4xl">
                            The New Form
                            <br />
                            Discipline of Style
                        </h1>

                        <p className="mt-3 max-w-sm text-sm leading-6 text-[#5F5650]">
                            A study in natural textures,
                            understated silhouettes and
                            artisanal craft. Curated for the
                            modern wardrobe.
                        </p>

                        <button
                            type="button"
                            onClick={scrollToProducts}
                            className="mt-5 rounded-md bg-[#A8757B] px-5 py-2.5 text-xs uppercase tracking-wider text-white hover:bg-[#8F6067]"
                        >
                            Shop Now
                        </button>
                    </div>

                    {/* Dynamic Category Cards */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {categoriesLoading ? (
                            Array.from({ length: 3 }).map(
                                (_, index) => (
                                    <div
                                        key={index}
                                        className="animate-pulse rounded-lg border border-[#DDCCC0] bg-[#EFE1D7] p-2"
                                    >
                                        <div className="aspect-square rounded-md bg-[#E4D5C9]" />
                                        <div className="mt-3 h-3 w-2/3 rounded bg-[#DDCCC0]" />
                                    </div>
                                )
                            )
                        ) : categoriesError ? (
                            <p className="col-span-full text-xs text-red-600">
                                Unable to load categories.
                            </p>
                        ) : categoryOptions.length === 0 ? (
                            <p className="col-span-full text-xs text-[#766D66]">
                                No categories available.
                            </p>
                        ) : (
                            categoryOptions.map((category) => {
                                const image = items.find(
                                    (i) =>
                                        i.product.category_id?.name ===
                                        category.name
                                )?.product.images?.[0]?.url;

                                return (
                                    <button
                                        key={category.name}
                                        type="button"
                                        onClick={() => {
                                            setCategories([
                                                category.name,
                                            ]);
                                            setPage(1);
                                            scrollToProducts();
                                        }}
                                        className="rounded-lg border border-[#DDCCC0] bg-[#EFE1D7] p-2 text-left transition hover:border-[#A8757B]"
                                    >
                                        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-[#E4D5C9]">
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={category.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span className="px-2 text-center font-serif text-sm text-[#8A716D]">
                                                    {category.name}
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-2 text-[12px] font-semibold uppercase sm:text-xs">
                                            {category.name}
                                        </p>

                                        <p className="hidden text-[12px] text-[#766D66] sm:block">
                                            {category.tagline} →
                                        </p>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            </section>

            <main
                id="products"
                className="mx-auto max-w-6xl px-5 py-6"
            >
                <p className="text-xs text-[#766D66]">
                    <Link to="/">Home</Link> / Shop • Showing{" "}
                    {filtered.length ? start + 1 : 0}–
                    {start + visible.length} of{" "}
                    {filtered.length} products
                </p>

                {/* Toolbar */}
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search collection..."
                        aria-label="Search products"
                        className={`${box} sm:max-w-xs`}
                    />

                    <button
                        type="button"
                        onClick={() =>
                            setShowFilters(!showFilters)
                        }
                        className={`${box} lg:hidden`}
                    >
                        {showFilters
                            ? "Hide Filters"
                            : "Show Filters"}
                    </button>

                    <select
                        value={sortOption}
                        onChange={(e) => {
                            setSortOption(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Sort products"
                        className={`${box} sm:ml-auto sm:w-48`}
                    >
                        <option value="newest">
                            Sort by: Newest
                        </option>
                        <option value="price_low">
                            Price: Low to High
                        </option>
                        <option value="price_high">
                            Price: High to Low
                        </option>
                    </select>
                </div>

                {/* Active Filters */}
                {activeFilters.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                        <span className="rounded-md border border-[#DDCCC0] px-2 py-1">
                            {activeFilters.join(" • ")}
                        </span>

                        <button
                            type="button"
                            onClick={clearAll}
                            className="text-[#A8757B]"
                        >
                            Clear All (✕)
                        </button>
                    </div>
                )}

                <div className="mt-5 grid items-start gap-4 lg:grid-cols-[190px_1fr]">
                    {/* Filters */}
                    <aside
                        className={`${
                            showFilters ? "block" : "hidden"
                        } space-y-5 rounded-lg border border-[#DDCCC0] p-4 lg:block`}
                    >
                        <h2 className="border-b border-[#DDCCC0] pb-3 text-xs font-semibold uppercase">
                            Filters
                        </h2>

                        {/* Dynamic Category Filter */}
                        <fieldset>
                            <legend className="mb-2 text-xs font-semibold">
                                Category
                            </legend>

                            {categoriesLoading ? (
                                <p className="text-xs text-[#766D66]">
                                    Loading categories...
                                </p>
                            ) : categoryOptions.length === 0 ? (
                                <p className="text-xs text-[#766D66]">
                                    No categories available.
                                </p>
                            ) : (
                                categoryOptions.map((c) => (
                                    <label
                                        key={c.name}
                                        className="mb-1.5 flex items-center gap-2 text-xs"
                                    >
                                        <input
                                            type="checkbox"
                                            className="accent-[#A8757B]"
                                            checked={categories.includes(
                                                c.name
                                            )}
                                            onChange={() => {
                                                setCategories(
                                                    toggle(
                                                        categories,
                                                        c.name
                                                    )
                                                );
                                                setPage(1);
                                            }}
                                        />

                                        {c.name}
                                    </label>
                                ))
                            )}
                        </fieldset>

                        {/* Price Range */}
                        <fieldset>
                            <legend className="mb-2 text-xs font-semibold">
                                Price Range
                            </legend>

                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    value={minPrice}
                                    onChange={(e) => {
                                        setMinPrice(
                                            e.target.value
                                        );
                                        setPage(1);
                                    }}
                                    placeholder="Min"
                                    aria-label="Minimum price"
                                    className={box}
                                />

                                <input
                                    type="number"
                                    min="0"
                                    value={maxPrice}
                                    onChange={(e) => {
                                        setMaxPrice(
                                            e.target.value
                                        );
                                        setPage(1);
                                    }}
                                    placeholder="Max"
                                    aria-label="Maximum price"
                                    className={box}
                                />
                            </div>
                        </fieldset>

                        {/* Stock Filter */}
                        <label className="flex items-center justify-between text-xs font-semibold">
                            In Stock Only

                            <input
                                type="checkbox"
                                className="accent-[#A8757B]"
                                checked={inStockOnly}
                                onChange={(e) => {
                                    setInStockOnly(
                                        e.target.checked
                                    );
                                    setPage(1);
                                }}
                            />
                        </label>

                        {/* Sale Filter */}
                        <label className="flex items-center justify-between text-xs font-semibold">
                            On Sale

                            <input
                                type="checkbox"
                                className="accent-[#A8757B]"
                                checked={onSaleOnly}
                                onChange={(e) => {
                                    setOnSaleOnly(
                                        e.target.checked
                                    );
                                    setPage(1);
                                }}
                            />
                        </label>
                    </aside>

                    {/* Products */}
                    <section>
                        {isLoading ? (
                            <p className="py-20 text-center text-sm tracking-widest text-[#A8757B]">
                                LOADING COLLECTION...
                            </p>
                        ) : isError ? (
                            <p className="py-20 text-center text-sm text-red-600">
                                Unable to load products.
                                Please try again.
                            </p>
                        ) : visible.length === 0 ? (
                            <div className="py-20 text-center">
                                <p className="font-serif text-2xl">
                                    No Products Found
                                </p>

                                <p className="mt-2 text-sm text-[#766D66]">
                                    Try another search or clear
                                    the filters.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                                {visible.map(
                                    ({
                                        product,
                                        variants,
                                        stock,
                                        onSale,
                                        isNew,
                                    }) => (
                                        <article
                                            key={product._id}
                                            className="flex flex-col rounded-lg border border-[#DDCCC0] bg-[#F1E7DE] p-2"
                                        >
                                            <Link
                                                to={`/product/${product._id}`}
                                                className="group relative block aspect-[4/3] overflow-hidden rounded-md bg-[#EADFD5]"
                                            >
                                                {product.images?.[0]
                                                    ?.url && (
                                                    <img
                                                        src={
                                                            product
                                                                .images[0]
                                                                .url
                                                        }
                                                        alt={product.name}
                                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                )}

                                                {(stock === 0 ||
                                                    onSale ||
                                                    isNew) && (
                                                    <span
                                                        className={`absolute right-2 top-2 rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                                                            stock === 0
                                                                ? "bg-[#171515] text-white"
                                                                : "bg-[#F5EFE8]"
                                                        }`}
                                                    >
                                                        {stock === 0
                                                            ? "Out of Stock"
                                                            : isNew
                                                              ? "New"
                                                              : "Sale"}
                                                    </span>
                                                )}
                                            </Link>

                                            <div className="mt-2 flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-[12px] text-[#766D66]">
                                                        {
                                                            product
                                                                .category_id
                                                                ?.name
                                                        }
                                                    </p>

                                                    <Link
                                                        to={`/product/${product._id}`}
                                                        className="block text-xs font-medium hover:text-[#A8757B]"
                                                    >
                                                        {product.name}
                                                    </Link>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleWishlist(
                                                            product._id
                                                        )
                                                    }
                                                    disabled={
                                                        addToWishlist.isPending ||
                                                        removeFromWishlist.isPending
                                                    }
                                                    aria-label={
                                                        isWishlisted(
                                                            product._id
                                                        )
                                                            ? "Remove from wishlist"
                                                            : "Add to wishlist"
                                                    }
                                                    className={`text-lg leading-none ${
                                                        isWishlisted(
                                                            product._id
                                                        )
                                                            ? "text-[#A8757B]"
                                                            : ""
                                                    }`}
                                                >
                                                    {isWishlisted(
                                                        product._id
                                                    )
                                                        ? "♥"
                                                        : "♡"}
                                                </button>
                                            </div>

                                            {/* Price */}
                                            <p className="mt-1 flex flex-wrap items-baseline gap-1.5 text-xs">
                                                {onSale ? (
                                                    <>
                                                        <strong>
                                                            {formatMoney(
                                                                product.discount_price!
                                                            )}
                                                        </strong>

                                                        <s className="text-[12px] text-[#8A7C72]">
                                                            {formatMoney(
                                                                product.price
                                                            )}
                                                        </s>

                                                        <span className="text-[11px] text-[#A8757B]">
                                                            {Math.round(
                                                                (1 -
                                                                    product.discount_price! /
                                                                        product.price) *
                                                                    100
                                                            )}
                                                            % OFF
                                                        </span>
                                                    </>
                                                ) : (
                                                    <strong>
                                                        {formatMoney(
                                                            product.discount_price ??
                                                                product.price
                                                        )}
                                                    </strong>
                                                )}
                                            </p>
                                            <ProductOffer productId={product._id} price={product.discount_price ?? product.price} />

                                            {/* Colors */}
                                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                {unique(
                                                    variants.map(
                                                        (v) =>
                                                            v.color_name
                                                    )
                                                ).map((color) => (
                                                    <span
                                                        key={color}
                                                        title={color}
                                                        aria-label={color}
                                                        className="h-3.5 w-3.5 rounded-full border border-black/20"
                                                        style={{
                                                            backgroundColor:
                                                                colorCodes.get(
                                                                    color
                                                                ) ??
                                                                "#D9C7B8",
                                                        }}
                                                    />
                                                ))}
                                            </div>

                                            {/* Sizes */}
                                            <div className="mt-1.5 flex flex-wrap gap-1">
                                                {unique(
                                                    variants.map(
                                                        (v) => v.size
                                                    )
                                                ).map((size) => (
                                                    <span
                                                        key={size}
                                                        className="rounded border border-[#DDCCC0] px-1.5 text-[11px]"
                                                    >
                                                        {size}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Add to Cart */}
                                            <div className="mt-auto pt-2">
                                                <button
                                                    type="button"
                                                    disabled={
                                                        stock === 0 ||
                                                        addToCart.isPending
                                                    }
                                                    onClick={() =>
                                                        handleAddToCart(
                                                            product._id,
                                                            product.name,
                                                            variants
                                                        )
                                                    }
                                                    className="w-full rounded-md border border-[#CDBBAF] py-1.5 text-xs hover:bg-[#171515] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-[#171515]"
                                                >
                                                    {stock === 0
                                                        ? "Out of Stock"
                                                        : "Add to Cart"}
                                                </button>
                                            </div>
                                        </article>
                                    )
                                )}
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-6 flex items-center justify-center gap-4 text-xs">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => {
                                        setPage(currentPage - 1);
                                        scrollToProducts();
                                    }}
                                    className="disabled:opacity-40"
                                >
                                    Prev
                                </button>

                                <span className="font-semibold">
                                    {currentPage} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={
                                        currentPage === totalPages
                                    }
                                    onClick={() => {
                                        setPage(currentPage + 1);
                                        scrollToProducts();
                                    }}
                                    className="disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            {/* Choose Size and Color Modal */}
            {picking && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
                    onClick={() => setPicking(null)}
                    onKeyDown={(e) =>
                        e.key === "Escape" &&
                        setPicking(null)
                    }
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="pick-title"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm rounded-xl bg-[#F5EFE8] p-6 shadow-2xl"
                    >
                        <h2
                            id="pick-title"
                            className="font-serif text-xl"
                        >
                            {picking.name}
                        </h2>

                        <p className="mt-1 text-xs text-[#766D66]">
                            Choose color and size
                        </p>

                        <div className="mt-4 max-h-60 space-y-2 overflow-y-auto">
                            {picking.variants.map((v) => (
                                <label
                                    key={v._id}
                                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs ${
                                        variantId === v._id
                                            ? "border-[#171515]"
                                            : "border-[#DDCCC0]"
                                    } ${
                                        v.stock_quantity === 0
                                            ? "opacity-50"
                                            : "cursor-pointer"
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="variant"
                                        className="accent-[#171515]"
                                        disabled={
                                            v.stock_quantity === 0
                                        }
                                        checked={
                                            variantId === v._id
                                        }
                                        onChange={() =>
                                            setVariantId(v._id)
                                        }
                                    />

                                    <span
                                        className="h-3.5 w-3.5 rounded-full border border-black/20"
                                        style={{
                                            backgroundColor:
                                                v.color_code,
                                        }}
                                    />

                                    {v.color_name} • Size {v.size}

                                    {v.stock_quantity === 0 && (
                                        <span className="ml-auto">
                                            Out of stock
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setPicking(null)}
                                className="rounded-md border border-[#DDCCC0] py-2.5 text-sm"
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                disabled={
                                    !variantId ||
                                    addToCart.isPending
                                }
                                onClick={() =>
                                    addItem(
                                        picking.id,
                                        variantId
                                    )
                                }
                                className="rounded-md bg-[#171515] py-2.5 text-sm text-white disabled:opacity-50"
                            >
                                {addToCart.isPending
                                    ? "Adding..."
                                    : "Add to Cart"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShopPage;

