import { createBrowserRouter } from "react-router-dom";
import LoginPage from "../app/auth/login/LoginPage";
import RegisterPage from "../app/auth/register/RegisterPage";
import VerifyEmailPage from "../app/auth/verify-email/VerifyEmailPage";
import NotFound from "../components/ui/NotFound";
import DashboardPage from "../app/dashboard/DashboardPage";
import AuthGuard from "../guard/AuthGuard";
import AdminLayout from "../components/layout/admin/AdminLayout";
import UnauthorizedPage from "../app/unauthorized/UnauthorizedPage";
import LegalPage from "../app/legal/LegalPage";
import HomePage from "../app/home/HomePage";
import ShopPage from "../app/shop/ShopPage";
import WishlistPage from "../app/wishlist/WishlistPage";
import CartPage from "../app/cart/CartPage";
import ProductDetailsPage from "../app/product-details/ProductDetailsPage";
import HistoryPage from "../app/history/HistoryPage";
import MyOrdersPage from "../app/order/MyOrdersPage";
import CheckoutPage from "../app/checkout/CheckoutPage";
import OrderConfirmationPage from "../app/order/OrderConfirmationPage";
import ProfilePage from "../app/profile/ProfilePage";
import ChangePasswordPage from "../app/profile/ChangePasswordPage";
import ForgotPasswordPage from "../app/auth/ForgotPasswordPage";
import ResetPasswordPage from "../app/auth/ResetPasswordPage";
import CollectionsPage from "../app/collection/CollectionsPage";
import AboutPage from "../app/about/AboutPage";
import ContactPage from "../app/contact/ContactPage";
import AdminOrdersPage from "../app/dashboard/orders/AdminOrdersPage";
import AdminProductsPage from "../app/dashboard/products/AdminProductsPage";
import AdminCustomersPage from "../app/dashboard/customers/AdminCustomersPage";
import AdminSupportPage from "../app/dashboard/support/AdminSupportPage";
import AdminCategoriesPage from "../app/dashboard/categories/AdminCategoriesPage";
import AdminNewsletterPage from "../app/dashboard/newsletter/AdminNewsletterPage";
import HelpSupportPage from "../help/HelpSupportPage";

import UnsubscribePage from "../app/newsletter/UnsubscribePage";
import AdminHeroPage from "../app/dashboard/hero/AdminHeroPage";
import AdminStoryPage from "../app/dashboard/story/AdminStoryPage";
import AdminCouponsPage from "../app/dashboard/coupons/AdminCouponsPage";
import AdminReviewsPage from "../app/dashboard/reviews/AdminReviewsPage";
import AdminReportsPage from "../app/dashboard/reports/AdminReportsPage";
const Router = createBrowserRouter([
    {
        path: "/login",
        element: <LoginPage />,
    },
    {
        path: "/register",
        element: <RegisterPage />,
    },
    {
        path: "/verify-email",
        element: <VerifyEmailPage />,
    },
    {
        element: <AuthGuard allowedRoles={["ADMIN"]} />,
        children: [
            {
                path: "/dashboard",
                element: <AdminLayout />,
                children: [
                    {
                        index: true,
                        element: <DashboardPage />,
                    },
                    { path: "orders", element: <AdminOrdersPage /> },
                    { path: "products", element: <AdminProductsPage /> },
                    { path: "categories", element: <AdminCategoriesPage /> },
                    { path: "customers", element: <AdminCustomersPage /> },
                    { path: "newsletter", element: <AdminNewsletterPage /> },
                    { path: "support", element: <AdminSupportPage /> },
                    { path: "hero", element: <AdminHeroPage /> },
                    { path: "story", element: <AdminStoryPage /> },
                    { path: "coupons", element: <AdminCouponsPage /> },
                    { path: "reviews", element: <AdminReviewsPage /> },
                    { path: "reports", element: <AdminReportsPage /> },
                ],
            },
        ],
    },
    {
        path: "/",
        element: <HomePage />,
    },
    {
        path: "/shop",
        element: <ShopPage />,
    },
    { path: "/collection", element: <CollectionsPage /> },
    { path: "/about", element: <AboutPage /> },
    { path: "/contact", element: <ContactPage /> },
    { path: "/privacy-policy", element: <LegalPage doc="privacy" /> },
    { path: "/terms", element: <LegalPage doc="terms" /> },
    { path: "/shipping-returns", element: <LegalPage doc="shipping" /> },
        { path: "/unsubscribe", element: <UnsubscribePage /> },
    {
        path: "/wishlist",
        element: <WishlistPage />,
    },
    {
        path: "/cart",
        element: <CartPage />,
    },
    {
        path: "/product/:id",
        element: <ProductDetailsPage />,
    },
    {
        path: "/history",
        element: <HistoryPage />,
    },
    {
        path:"/forgot-password",
        element:<ForgotPasswordPage/>
    },
    {
        path:"/reset-password",
        element:<ResetPasswordPage/>
    },
    {
        element: <AuthGuard allowedRoles={["USER"]} />,
        children: [
            {
                path: "/profile",
                element: <ProfilePage />,
            },
            {
                path:"/change-password",
                element:<ChangePasswordPage/>
            },
        ],
    },
    {
        path: "/orders",
        element: <MyOrdersPage />,
    },
    {
        path: "/checkout",
        element: <CheckoutPage />,
    },
    {
        path: "/order-confirmation",
        element: <OrderConfirmationPage />,
    },
    {
    path: "/help-support",
    element: <HelpSupportPage />,
},
    {
        path: "/unauthorized",
        element: <UnauthorizedPage />,
    },
    {
        path: "*",
        element: <NotFound />,
    },
]);

export default Router;
