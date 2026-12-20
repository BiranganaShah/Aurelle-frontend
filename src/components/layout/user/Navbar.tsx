import { useEffect, useRef, useState } from "react";
import { Cookies } from "react-cookie";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    Search,
    Heart,
    ShoppingBag,
    UserRound,
    ChevronDown,
    Clock3,
    MessageCircle,
    Menu,
    X,
    LogOut,
} from "lucide-react";

import useAuthStore from "../../../store/authStore";
import { TOKEN_NAMES } from "../../../constants/tokenName";
import { useLogout } from "../../../hook/api/useAuth";
import { useCart } from "../../../hook/api/useCart";
import { useProducts } from "../../../hook/api/useProduct";
import { useCategories } from "../../../hook/api/useCategory";
import { formatMoney } from "../../../utils/format";

const COLLECTION_LINKS = [
    { name: "New Arrivals", to: "/shop" },
    { name: "On Sale", to: "/shop?sale=1" },
    { name: "All Collections", to: "/collection" },
];

const iconBtn =
    "relative flex h-9 w-9 items-center justify-center rounded-full text-[#171515] transition-colors hover:bg-[#171515]/5 hover:text-[#A8757B]";

const menuItem =
    "flex items-center gap-2.5 px-4 py-2 text-sm text-[#171515] transition-colors hover:bg-[#F5EFE8] hover:text-[#A8757B]";

const cookies = new Cookies();

const Navbar = () => {
    const { user, setUser } = useAuthStore();
    
    const hasToken = Boolean(cookies.get(TOKEN_NAMES.ACCESS_TOKEN));
    const isLoggedIn = Boolean(user) && hasToken;


    useEffect(() => {
        if (user && !hasToken) setUser(null);
    }, [user, hasToken, setUser]);
    const logout = useLogout();
    const navigate = useNavigate();
    const location = useLocation();

    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [term, setTerm] = useState("");
    const [debounced, setDebounced] = useState("");

    const accountRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Dynamic categories from backend
    const {
        data: categoryData = [],
        isLoading: categoriesLoading,
    } = useCategories();

    const categoryLinks = categoryData
        .filter((category) => category.is_active !== false)
        .map((category) => ({
            name: category.name,
            to: `/shop?category=${encodeURIComponent(category.name)}`,
        }));

    // Navbar links
    const links = [
        { name: "Home", to: "/" },
        {
            name: "Shop",
            to: "/shop",
            menu: categoryLinks,
        },
        {
            name: "Collections",
            to: "/collection",
            menu: COLLECTION_LINKS,
        },
        { name: "About", to: "/about" },
        { name: "Contact", to: "/contact" },
    ];

    // Cart number
    const { data: cart } = useCart(isLoggedIn);

    const cartCount =
        cart?.items?.reduce(
            (sum, item) => sum + item.quantity,
            0
        ) ?? 0;

    // Search suggestions
    useEffect(() => {
        const timer = setTimeout(
            () => setDebounced(term.trim()),
            250
        );

        return () => clearTimeout(timer);
    }, [term]);

    const { data: found = [], isFetching } = useProducts(
        debounced.length >= 2 ? debounced : "zzzz-none"
    );

    const suggestions =
        debounced.length >= 2 ? found.slice(0, 5) : [];

    // Scroll shadow
    useEffect(() => {
        const onScroll = () =>
            setScrolled(window.scrollY > 8);

        onScroll();

        window.addEventListener("scroll", onScroll, {
            passive: true,
        });

        return () =>
            window.removeEventListener("scroll", onScroll);
    }, []);

    // Close menus when page changes
    useEffect(() => {
        setMobileOpen(false);
        setAccountOpen(false);
        setSearchOpen(false);
    }, [location.pathname, location.search]);

    // Close on outside click
    useEffect(() => {
        const onDown = (event: MouseEvent) => {
            const target = event.target as Node;

            if (
                accountRef.current &&
                !accountRef.current.contains(target)
            ) {
                setAccountOpen(false);
            }

            if (
                searchRef.current &&
                !searchRef.current.contains(target)
            ) {
                setSearchOpen(false);
            }
        };

        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setSearchOpen(false);
                setAccountOpen(false);
                setMobileOpen(false);
            }
        };

        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);

        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    // Focus search input
    useEffect(() => {
        if (searchOpen) inputRef.current?.focus();
    }, [searchOpen]);

    // Search submit
    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();

        const value = term.trim();
        if (!value) return;

        setSearchOpen(false);
        navigate(
            `/shop?search=${encodeURIComponent(value)}`
        );
    };

    return (
        <>
            <header
                className={`sticky top-0 z-40 border-b border-[#DDCCC0]/70 bg-[#F1E4DA]/95 backdrop-blur transition-shadow duration-300 ${
                    scrolled
                        ? "shadow-[0_6px_20px_-12px_rgba(23,21,21,0.35)]"
                        : ""
                }`}
            >
                {/* Top strip */}
                <div className="hidden bg-[#171515] py-1.5 text-center text-[11px] uppercase tracking-[0.25em] text-[#F5EFE8] sm:block">
                    Elevate Your Style &nbsp;•&nbsp; Discover The Latest Trends
                </div>

                <nav className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">

                    {/* Mobile menu button */}
                    <button
                        type="button"
                        aria-label="Open menu"
                        onClick={() => setMobileOpen(true)}
                        className={`${iconBtn} -ml-2 lg:hidden`}
                    >
                        <Menu size={20} strokeWidth={1.6} />
                    </button>

                    {/* Brand */}
                    <Link
                        to="/"
                        className="shrink-0 font-serif text-2xl font-medium tracking-[0.16em] text-[#171515] transition-colors hover:text-[#A8757B]"
                    >
                        AURELLE
                    </Link>

                    {/* Desktop links */}
                    <div className="hidden items-center gap-7 lg:flex">
                        {links.map((item) => (
                            <div
                                key={item.name}
                                className="group relative"
                            >
                                <NavLink
                                    to={item.to}
                                    end={
                                        item.to === "/" ||
                                        Boolean(item.menu)
                                    }
                                    className={({ isActive }) =>
                                        `relative flex items-center gap-1 py-4 text-[15px] font-medium tracking-wide transition-colors hover:text-[#A8757B] ${
                                            isActive && !location.search
                                                ? "text-[#A8757B]"
                                                : "text-[#171515]"
                                        }`
                                    }
                                >
                                    {item.name}

                                    {item.menu && (
                                        <ChevronDown
                                            size={14}
                                            className="transition-transform duration-200 group-hover:rotate-180"
                                        />
                                    )}

                                    <span className="absolute bottom-2.5 left-0 h-px w-0 bg-[#A8757B] transition-all duration-300 group-hover:w-full" />
                                </NavLink>

                                {/* Dropdown */}
                                {item.menu && (
                                    <div className="invisible absolute left-1/2 top-full z-50 w-48 -translate-x-1/2 translate-y-1 border border-[#DDCCC0] bg-[#FFFCF9] py-1.5 opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                                        {item.name === "Shop" &&
                                        categoriesLoading ? (
                                            <p className="px-4 py-2 text-sm text-[#766D66]">
                                                Loading categories...
                                            </p>
                                        ) : item.menu.length > 0 ? (
                                            item.menu.map((sub) => (
                                                <Link
                                                    key={sub.name}
                                                    to={sub.to}
                                                    className={menuItem}
                                                >
                                                    {sub.name}
                                                </Link>
                                            ))
                                        ) : (
                                            <p className="px-4 py-2 text-sm text-[#766D66]">
                                                No categories available
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-0.5">

                        {/* Search */}
                        <div
                            ref={searchRef}
                            className="relative"
                        >
                            <button
                                type="button"
                                aria-label="Search products"
                                onClick={() =>
                                    setSearchOpen((open) => !open)
                                }
                                className={iconBtn}
                            >
                                <Search
                                    size={19}
                                    strokeWidth={1.6}
                                />
                            </button>

                            {searchOpen && (
                                <div className="fixed left-4 right-4 top-16 z-50 border border-[#DDCCC0] bg-[#FFFCF9] shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-[340px]">
                                    <form
                                        onSubmit={submitSearch}
                                        className="flex items-center gap-2 border-b border-[#EEE7E0] px-3 py-2.5"
                                    >
                                        <Search
                                            size={16}
                                            className="text-[#766D66]"
                                        />

                                        <input
                                            ref={inputRef}
                                            value={term}
                                            onChange={(e) =>
                                                setTerm(e.target.value)
                                            }
                                            placeholder="Search dresses, bags, shoes..."
                                            aria-label="Search"
                                            className="w-full bg-transparent text-sm text-[#171515] outline-none placeholder:text-[#766D66]"
                                        />

                                        {term && (
                                            <button
                                                type="button"
                                                aria-label="Clear"
                                                onClick={() => setTerm("")}
                                            >
                                                <X
                                                    size={16}
                                                    className="text-[#766D66]"
                                                />
                                            </button>
                                        )}
                                    </form>

                                    {debounced.length < 2 ? (
                                        <div className="px-4 py-3">
                                            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#766D66]">
                                                Popular
                                            </p>

                                            <div className="flex flex-wrap gap-1.5">
                                                {[
                                                    "Dress",
                                                    "Shirt",
                                                    "Bag",
                                                    "Shoes",
                                                ].map((word) => (
                                                    <Link
                                                        key={word}
                                                        to={`/shop?search=${word}`}
                                                        className="rounded-full border border-[#DDCCC0] px-2.5 py-1 text-xs hover:border-[#A8757B] hover:text-[#A8757B]"
                                                    >
                                                        {word}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    ) : suggestions.length === 0 ? (
                                        <p className="px-4 py-4 text-sm text-[#766D66]">
                                            {isFetching
                                                ? "Searching..."
                                                : `No products found for "${debounced}"`}
                                        </p>
                                    ) : (
                                        <div>
                                            {suggestions.map((product) => (
                                                <Link
                                                    key={product._id}
                                                    to={`/product/${product._id}`}
                                                    className="flex items-center gap-3 px-3 py-2 hover:bg-[#F5EFE8]"
                                                >
                                                    <img
                                                        src={
                                                            product.images?.[0]?.url
                                                        }
                                                        alt=""
                                                        className="h-11 w-9 bg-[#EADFD5] object-cover"
                                                    />

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm text-[#171515]">
                                                            {product.name}
                                                        </p>

                                                        <p className="text-xs text-[#766D66]">
                                                            {formatMoney(
                                                                product.discount_price ??
                                                                    product.price
                                                            )}
                                                        </p>
                                                    </div>
                                                </Link>
                                            ))}

                                            <button
                                                type="button"
                                                onClick={submitSearch}
                                                className="w-full border-t border-[#EEE7E0] px-4 py-2.5 text-left text-sm text-[#A8757B] hover:bg-[#F5EFE8]"
                                            >
                                                See all results for "{debounced}"
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Wishlist */}
                        <Link
                            to="/wishlist"
                            aria-label="Wishlist"
                            className={`${iconBtn} hidden sm:flex`}
                        >
                            <Heart
                                size={19}
                                strokeWidth={1.6}
                            />
                        </Link>

                        {/* Cart */}
                        <Link
                            to="/cart"
                            aria-label="Shopping bag"
                            className={iconBtn}
                        >
                            <ShoppingBag
                                size={19}
                                strokeWidth={1.6}
                            />

                            {cartCount > 0 && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A8757B] px-1 text-[11px] font-medium text-white">
                                    {cartCount > 9 ? "9+" : cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Account */}
                        {user && hasToken ? (
                            <div
                                ref={accountRef}
                                className="relative"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAccountOpen((open) => !open)
                                    }
                                    aria-label="My account"
                                    aria-expanded={accountOpen}
                                    className={iconBtn}
                                >
                                    <UserRound
                                        size={19}
                                        strokeWidth={1.6}
                                    />
                                </button>

                                {accountOpen && (
                                    <div className="absolute right-0 top-11 z-50 w-56 overflow-hidden border border-[#DDCCC0] bg-[#FFFCF9] shadow-xl">
                                        <div className="border-b border-[#EEE7E0] bg-[#F5EFE8] px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.2em] text-[#766D66]">
                                                Welcome back
                                            </p>

                                            <p className="mt-0.5 truncate text-sm font-medium text-[#171515]">
                                                {user.name}
                                            </p>
                                        </div>

                                        <div className="py-1.5">
                                            <Link
                                                to="/profile"
                                                className={menuItem}
                                            >
                                                <UserRound size={16} />
                                                My Profile
                                            </Link>

                                            <Link
                                                to="/orders"
                                                className={menuItem}
                                            >
                                                <ShoppingBag size={16} />
                                                My Orders
                                            </Link>

                                            <Link
                                                to="/history"
                                                className={menuItem}
                                            >
                                                <Clock3 size={16} />
                                                Shopping History
                                            </Link>

                                            <Link
                                                to="/wishlist"
                                                className={menuItem}
                                            >
                                                <Heart size={16} />
                                                Wishlist
                                            </Link>

                                            <Link
                                                to="/change-password"
                                                className={menuItem}
                                            >
                                                <UserRound size={16} />
                                                Change Password
                                            </Link>

                                            <Link
                                                to="/help-support"
                                                className={menuItem}
                                            >
                                                <MessageCircle size={16} />
                                                Help &amp; Support
                                            </Link>
                                        </div>

                                        <div className="border-t border-[#EEE7E0] py-1.5">
                                            <button
                                                type="button"
                                                onClick={() => logout.mutate()}
                                                disabled={logout.isPending}
                                                className={`${menuItem} w-full text-red-600 hover:text-red-700`}
                                            >
                                                <LogOut size={16} />

                                                {logout.isPending
                                                    ? "Logging out..."
                                                    : "Logout"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="ml-2 rounded-full bg-[#171515] px-4 py-1.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#A8757B]"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </nav>
            </header>

            {/* Mobile drawer */}
            <div
                className={`fixed inset-0 z-50 lg:hidden ${
                    mobileOpen ? "visible" : "invisible"
                }`}
                aria-hidden={!mobileOpen}
            >
                <div
                    onClick={() => setMobileOpen(false)}
                    className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
                        mobileOpen ? "opacity-100" : "opacity-0"
                    }`}
                />

                <aside
                    className={`absolute left-0 top-0 flex h-full w-72 max-w-[85%] flex-col bg-[#FFFCF9] transition-transform duration-300 ${
                        mobileOpen
                            ? "translate-x-0"
                            : "-translate-x-full"
                    }`}
                >
                    <div className="flex h-14 items-center justify-between border-b border-[#EEE7E0] px-4">
                        <span className="font-serif text-xl tracking-[0.16em]">
                            AURELLE
                        </span>

                        <button
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setMobileOpen(false)}
                            className={iconBtn}
                        >
                            <X
                                size={20}
                                strokeWidth={1.6}
                            />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto px-4 py-3">
                        {links.map((item) => (
                            <div
                                key={item.name}
                                className="border-b border-[#EEE7E0] py-2.5"
                            >
                                <Link
                                    to={item.to}
                                    className="text-base font-medium text-[#171515]"
                                >
                                    {item.name}
                                </Link>

                                {item.menu && (
                                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 pl-0.5">
                                        {item.name === "Shop" &&
                                        categoriesLoading ? (
                                            <span className="text-sm text-[#766D66]">
                                                Loading categories...
                                            </span>
                                        ) : (
                                            item.menu.map((sub) => (
                                                <Link
                                                    key={sub.name}
                                                    to={sub.to}
                                                    className="text-sm text-[#766D66] hover:text-[#A8757B]"
                                                >
                                                    {sub.name}
                                                </Link>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        <Link
                            to="/wishlist"
                            className="block border-b border-[#EEE7E0] py-2.5 text-base font-medium text-[#171515]"
                        >
                            Wishlist
                        </Link>
                    </div>
                </aside>
            </div>
        </>
    );
};

export default Navbar;
