import { BookOpen, FolderTree, LayoutTemplate, LayoutDashboard, Mail, MessageSquare, Package, ShoppingBag, Star, Tag, TrendingUp, Users } from "lucide-react";
import type { ReactNode } from "react";

export interface MenuItem {
    label: string;
    path: string;
    icon: ReactNode;
    group: string; // heading shown above the item in the sidebar
    badge?: "orders" | "support"; // number shown next to the name
    end?: boolean;
}

const icon = (Icon: typeof Users) => <Icon size={18} strokeWidth={1.6} />;

export const MENU_ITEMS: MenuItem[] = [
    { label: "Dashboard", path: "/dashboard", icon: icon(LayoutDashboard), group: "Overview", end: true },
    { label: "Reports", path: "/dashboard/reports", icon: icon(TrendingUp), group: "Overview" },

    { label: "Orders", path: "/dashboard/orders", icon: icon(ShoppingBag), group: "Store", badge: "orders" },
    { label: "Products", path: "/dashboard/products", icon: icon(Package), group: "Store" },
    { label: "Categories", path: "/dashboard/categories", icon: icon(FolderTree), group: "Store" },

    { label: "Customers", path: "/dashboard/customers", icon: icon(Users), group: "Customers" },
    { label: "Reviews", path: "/dashboard/reviews", icon: icon(Star), group: "Customers" },
    { label: "Support", path: "/dashboard/support", icon: icon(MessageSquare), group: "Customers", badge: "support" },

    { label: "Hero Banners", path: "/dashboard/hero", icon: icon(LayoutTemplate), group: "Marketing" },
    { label: "Our Story", path: "/dashboard/story", icon: icon(BookOpen), group: "Marketing" },
    { label: "Coupons", path: "/dashboard/coupons", icon: icon(Tag), group: "Marketing" },
    { label: "Newsletter", path: "/dashboard/newsletter", icon: icon(Mail), group: "Marketing" },
];
