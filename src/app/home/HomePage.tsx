import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import Marquee from "../../components/ui/Marquee";
import HeroSection from "./HeroSection";
import WhyShop from "./WhyShop";
import FeaturedCategories from "./FeaturedCategories";
import FeaturedPieces from "./FeaturedPieces";
import PromoBanner from "./PromoBanner";
import NewArrivals from "./NewArrivals";
import BrandStory from "./BrandStory";
import Testimonials from "./Testimonials";
import InstagramGallery from "./InstagramGallery";
import Newsletter from "./NewsLetter";
import CouponBar from "../../components/CouponBar";
import NewsletterModal from "../../components/NewsletterModal";

const HomePage = () => {
    return (
        <div className="min-h-screen bg-[#F5EFE8]">
            <CouponBar />
            <Navbar />
            <HeroSection />
            <WhyShop />
            <FeaturedCategories />
            <FeaturedPieces />
            <PromoBanner />
            <NewArrivals />
            <BrandStory />
            <Testimonials />
            <InstagramGallery />
            <Newsletter />
            <Marquee items={["New collection", "Worldwide shipping", "Secure payment", "Crafted with care"]} />
            <Footer />
            <NewsletterModal />
        </div>
    );
};

export default HomePage;
