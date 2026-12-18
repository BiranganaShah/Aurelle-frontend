import { CONTACT_EMAIL, CONTACT_HOURS } from "./contact";
import { NEPAL_RATE, WORLD_RATE, getDeliveryDays } from "./shipping";
import { formatMoney } from "../utils/format";

// Text of the Privacy Policy, Terms and Shipping & Returns pages.
// Change the dates, numbers and sentences here. No other file needs to be touched.

export const LEGAL_UPDATED = "December 10, 2026";
export const RETURN_WINDOW_DAYS = 7; // days after delivery in which a customer can ask for a return
export const REFUND_DAYS = "5-10 business days";

export interface LegalSection {
    id: string;
    title: string;
    paragraphs?: string[];
    bullets?: string[];
}

export interface LegalDoc {
    title: string;
    intro: string;
    sections: LegalSection[];
}

export type LegalKey = "privacy" | "terms" | "shipping";

export const LEGAL_LINKS: { key: LegalKey; label: string; to: string }[] = [
    { key: "privacy", label: "Privacy Policy", to: "/privacy-policy" },
    { key: "terms", label: "Terms of Service", to: "/terms" },
    { key: "shipping", label: "Shipping & Returns", to: "/shipping-returns" },
];

const nepalDays = getDeliveryDays("NP");
const worldDays = getDeliveryDays("US");

export const LEGAL_DOCS: Record<LegalKey, LegalDoc> = {
    // ------------------------------------------------------------------ PRIVACY
    privacy: {
        title: "Privacy Policy",
        intro:
            "Your privacy matters to us. This page explains what personal information AURELLE collects, why we collect it, who we share it with and what choices you have.",
        sections: [
            {
                id: "who-we-are",
                title: "Who we are",
                paragraphs: [
                    "AURELLE is an online fashion store run from Nepal. When this policy says \"we\", \"us\" or \"our\", it means AURELLE.",
                    `If you have any question about your information, write to us at ${CONTACT_EMAIL}.`,
                ],
            },
            {
                id: "information-we-collect",
                title: "Information we collect",
                bullets: [
                    "Account details: your name, email address and a password (we store only a scrambled version of the password, never the password itself).",
                    "Order details: the items you buy, your delivery name, address, country, postal code and email, and your order history.",
                    "Messages: what you send us through the contact form, help & support and product reviews, including any photos you add.",
                    "Newsletter: your email address if you subscribe.",
                    "Technical data: sign-in tokens kept in your browser so you stay logged in, and basic information needed to keep the website secure.",
                ],
                paragraphs: [
                    "Payments are handled by Stripe. We never see or store your full card number.",
                ],
            },
            {
                id: "how-we-use-it",
                title: "How we use your information",
                bullets: [
                    "To create and protect your account and verify your email.",
                    "To take, pack, ship and deliver your orders, and to send order updates by email.",
                    "To give refunds and answer your support messages.",
                    "To send our newsletter, only if you subscribed. You can unsubscribe at any time from any email or from the Unsubscribe page.",
                    "To prevent fraud and keep the website working properly.",
                ],
            },
            {
                id: "who-we-share-with",
                title: "Who we share it with",
                paragraphs: [
                    "We do not sell your personal information. We share only what is needed with companies that help us run the store:",
                ],
                bullets: [
                    "Stripe, to take payments and send refunds.",
                    "Delivery companies, who receive your name, address and phone or email to deliver your parcel.",
                    "Our email service, to send verification, order and password reset emails.",
                    "Our image hosting service, which stores product and review photos.",
                ],
            },
            {
                id: "how-long",
                title: "How long we keep it",
                paragraphs: [
                    "We keep your account and order information while your account is open and for as long as we need it for accounting, refunds and legal reasons. Password reset codes expire after 10 minutes and are deleted automatically.",
                ],
            },
            {
                id: "security",
                title: "How we protect it",
                paragraphs: [
                    "Passwords are stored in a scrambled form, the website uses secure connections, and only you can see your own orders. Reset codes and verification links expire quickly. No website can promise perfect security, but we work hard to keep your information safe.",
                ],
            },
            {
                id: "your-choices",
                title: "Your choices and rights",
                bullets: [
                    "See and update your name and details from your profile page.",
                    "Change your password at any time from your account.",
                    "Unsubscribe from marketing emails at any time.",
                    `Ask us to give you a copy of your data or to delete your account by emailing ${CONTACT_EMAIL}. We may need to keep some order records where the law requires it.`,
                ],
            },
            {
                id: "cookies",
                title: "Cookies and similar storage",
                paragraphs: [
                    "We use small files in your browser only to keep you signed in and to remember things like your bag. We do not use them to sell advertising.",
                ],
            },
            {
                id: "children",
                title: "Children",
                paragraphs: [
                    "AURELLE is meant for adults. We do not knowingly collect information from children. If you think a child has given us their information, please tell us and we will delete it.",
                ],
            },
            {
                id: "changes",
                title: "Changes to this policy",
                paragraphs: [
                    "If we change this policy we will update the date at the top of this page. For important changes we will also tell you by email.",
                ],
            },
        ],
    },

    // ------------------------------------------------------------------- TERMS
    terms: {
        title: "Terms of Service",
        intro:
            "These terms explain the rules for using the AURELLE website and buying from us. By creating an account or placing an order you agree to them.",
        sections: [
            {
                id: "using-the-site",
                title: "Using our website",
                paragraphs: [
                    "You may use AURELLE only for lawful purposes and in line with these terms. Please do not try to break into the website, copy it automatically, or disturb other customers.",
                ],
            },
            {
                id: "your-account",
                title: "Your account",
                bullets: [
                    "You must give correct information and verify your email address.",
                    "You are responsible for keeping your password private and for everything done through your account.",
                    "Tell us straight away if you think someone else has used your account.",
                ],
            },
            {
                id: "orders",
                title: "Orders",
                paragraphs: [
                    "An order is confirmed only after your payment succeeds. We then email you the details. Stock is reserved at that moment, so an unpaid order never blocks a product.",
                    "If a product sells out while you are paying, we will cancel that order and refund you in full, and we will email you about it. We may also cancel an order if we cannot deliver to your address or we suspect fraud, again with a full refund.",
                ],
            },
            {
                id: "prices-and-payment",
                title: "Prices and payment",
                bullets: [
                    "All prices are in US dollars (USD).",
                    "The delivery charge is shown before you pay. See Shipping & Returns for the amounts.",
                    "Payment is taken securely online through Stripe.",
                    "For orders outside Nepal, your country may charge import duties or taxes. These are not included in our prices and are your responsibility.",
                    "We try to keep prices and product details correct. If we find a clear mistake we will contact you before shipping and you may choose to continue or cancel with a full refund.",
                ],
            },
            {
                id: "coupons",
                title: "Coupons and offers",
                paragraphs: [
                    "Coupon codes are valid only for the dates and conditions shown with them, such as a minimum order amount. One coupon can be used per order, and coupons have no cash value.",
                ],
            },
            {
                id: "delivery-returns",
                title: "Delivery, cancellations and returns",
                paragraphs: [
                    "Delivery times, cancellations, returns and refunds are explained on our Shipping & Returns page, which is part of these terms.",
                ],
            },
            {
                id: "reviews",
                title: "Reviews and messages",
                paragraphs: [
                    "You can review only products you have bought. Reviews must be honest and must not contain hate, threats, private information or anything unlawful. By posting a review or photo you allow AURELLE to show it on the website. We may remove content that breaks these rules.",
                ],
            },
            {
                id: "intellectual-property",
                title: "Our content",
                paragraphs: [
                    "The AURELLE name, logo, photos, text and design belong to AURELLE or are used with permission. Please do not copy or reuse them without asking us first.",
                ],
            },
            {
                id: "liability",
                title: "Our responsibility",
                paragraphs: [
                    "We work to keep the website available and accurate, but we cannot promise it will always be free from errors or interruptions. To the extent the law allows, AURELLE is not responsible for indirect losses, and our responsibility for any order is limited to the amount you paid for it. Nothing in these terms limits your rights under the law that cannot be limited.",
                ],
            },
            {
                id: "law",
                title: "Governing law",
                paragraphs: [
                    "These terms are governed by the laws of Nepal. Any dispute that we cannot settle together will be handled by the courts of Nepal.",
                ],
            },
            {
                id: "changes",
                title: "Changes and contact",
                paragraphs: [
                    `We may update these terms from time to time. The date at the top shows the latest version. Questions? Email ${CONTACT_EMAIL}.`,
                ],
            },
        ],
    },

    // ---------------------------------------------------------------- SHIPPING
    shipping: {
        title: "Shipping & Returns",
        intro:
            "We deliver to Nepal and to many other countries. Here is how delivery, cancellations, returns and refunds work at AURELLE.",
        sections: [
            {
                id: "delivery-charges",
                title: "Delivery charges and time",
                paragraphs: [
                    "The delivery charge depends on your country and is always shown at checkout before you pay.",
                ],
                bullets: [
                    `Nepal: ${formatMoney(NEPAL_RATE)} delivery, about ${nepalDays} days.`,
                    `All other countries: ${formatMoney(WORLD_RATE)} delivery, about ${worldDays} days.`,
                    "Delivery times are estimates and start after your order is confirmed. Delays can happen during holidays, bad weather or customs checks.",
                ],
            },
            {
                id: "processing",
                title: "Order processing",
                paragraphs: [
                    "After payment your order goes through these steps, and we email you at each one: Placed, Confirmed, Processing, Shipped, Out for delivery and Delivered.",
                    "When your order ships, the email includes the courier name and tracking number so you can follow your parcel.",
                ],
            },
            {
                id: "customs",
                title: "Customs, duties and taxes",
                paragraphs: [
                    "For orders outside Nepal, the customs office of your country may ask you to pay import duties or taxes when the parcel arrives. These charges are set by your country and are not controlled or collected by AURELLE.",
                ],
            },
            {
                id: "address",
                title: "Delivery address",
                paragraphs: [
                    "Please check your address, country and postal code before paying. If a parcel comes back to us because of a wrong or incomplete address, we will contact you, and re-sending may need an extra delivery charge.",
                ],
            },
            {
                id: "cancel",
                title: "Cancelling an order",
                bullets: [
                    "You can cancel an order yourself from My Orders while its status is Placed or Confirmed.",
                    "After the order moves to Processing, please contact support. We will help if the parcel has not left yet.",
                    "A paid order that is cancelled is refunded in full to your original payment method.",
                ],
            },
            {
                id: "returns",
                title: "Returns",
                paragraphs: [
                    `If something is not right, you can ask for a return within ${RETURN_WINDOW_DAYS} days after delivery. To start, contact our support team with your order number and the reason.`,
                ],
                bullets: [
                    "Items must be unworn, unwashed and in their original condition with tags attached.",
                    "Please wait for our reply before sending anything back, so we can give you the right return address.",
                    "If the item is faulty, damaged or not what you ordered, send us a photo and we will arrange a replacement or refund.",
                ],
            },
            {
                id: "refunds",
                title: "Refunds",
                paragraphs: [
                    `Approved refunds go back to your original payment method. They usually appear within ${REFUND_DAYS}, depending on your bank.`,
                    "If only some items of an order are returned, we refund the price of those items. If we cancel your order because a product sold out, you receive a full refund and an email.",
                ],
            },
            {
                id: "help",
                title: "Need help?",
                paragraphs: [
                    `Email ${CONTACT_EMAIL} or use Help & Support. Our team is available ${CONTACT_HOURS}.`,
                ],
            },
        ],
    },
};
