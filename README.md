<div align="center">

# AURELLE: Frontend

**The online store and admin panel of AURELLE, a full-stack fashion e-commerce project.**
Fast, responsive shopping experience for customers and a complete dashboard for the store owner.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack%20Query-5-FF4154)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

> **Topics:** `ecommerce` `fashion-store` `react` `typescript` `vite` `tailwindcss` `react-query` `zustand` `react-hook-form` `zod` `stripe` `admin-dashboard` `responsive`

This repository is the website. It needs the **AURELLE Backend** API to be running.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Scripts](#scripts)
7. [Routes](#routes)
8. [Project Structure](#project-structure)
9. [Customising the Site](#customising-the-site)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)
12. [License](#license)

---

## Features

### Customer website

| Area | What the customer can do |
| --- | --- |
| **Home** | Hero section controlled by the admin (festival and sale banners), "Watch our story" popup with video, new arrivals, categories, top bar coupon |
| **Shop** | Search, sort, category, price, in-stock and on-sale filters, pagination, colour and size picker when adding to the cart |
| **Product page** | Photo gallery, variants and stock, ratings and reviews with photos, offer badge with the coupon code |
| **Cart and checkout** | Coupon check, delivery charge by country, postal code check, secure card payment with Stripe |
| **Orders** | My orders with live status, pay again for an unpaid order, cancel while the order is Placed or Confirmed, shopping history and invoice print |
| **Account** | Register with email verification, login, profile, change password, forgot password with a 6 digit email code (OTP) |
| **Extras** | Wishlist, newsletter popup, help and support messages, contact, about |
| **Legal** | Privacy Policy, Terms of Service, Shipping and Returns pages |

### Admin panel (`/dashboard`)

| Page | What the admin can do |
| --- | --- |
| **Dashboard** | Sales, orders to process, open messages, 7 day chart, recent orders, best sellers, low stock, refresh button |
| **Orders** | Update status, courier and tracking number, check payment with Stripe, print invoice |
| **Products and categories** | Create and edit products with photos, colour and size variants and stock, bulk discount |
| **Customers and reviews** | Customer list with orders, hide or delete reviews |
| **Support** | Read and reply to customer messages |
| **Coupons** | Percent or fixed, dates, usage limit, selected products, subscribers only, email to subscribers |
| **Hero banners** | Schedule banners for New Year, Dashain, Tihar or any sale with an optional coupon |
| **Our story** | Add, edit and delete stories with a photo or an uploaded video |
| **Newsletter and reports** | Subscribers (CSV export), sales reports with charts, date ranges, CSV export and print |

## Tech Stack

| Purpose | Library |
| --- | --- |
| UI | React 19, TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| Server data | TanStack Query 5, Axios |
| Charts | Recharts 3 |
| App state | Zustand |
| Forms and validation | React Hook Form, Zod |
| Icons and messages | Lucide React, React Hot Toast |
| Quality | ESLint, TypeScript strict checks |




## Getting Started

### Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 20.19 or newer |
| Yarn | 1.x |
| AURELLE Backend | Running on `http://localhost:4000` (see its README) |

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/BiranganaShah/Aurelle-frontend.git
cd Aurelle-frontend

# 2. Install the packages
yarn install

# 3. Create the .env file (see the next section)

# 4. Start the website
yarn dev
```

Open **http://localhost:5173**.

## Environment Variables

Create a file named `.env` in the project root:

| Variable | Required | Description | Example |
| --- | :---: | --- | --- |
| `VITE_API_URL` | Yes for production | Address of the backend API | `http://localhost:4000/api` |

```env
VITE_API_URL=http://localhost:4000/api
```

> Vite only passes variables that start with `VITE_` to the browser. In `src/config/environments.ts` the value must be read as `import.meta.env.VITE_API_URL`.
>
> The value is written into the files when you run `yarn build`. Set it **before** building.

## Scripts

| Command | Description |
| --- | --- |
| `yarn dev` | Start the development server with hot reload |
| `yarn build` | Type-check and create the production build in `dist/` |
| `yarn preview` | Serve the production build locally |
| `yarn lint` | Run ESLint |

## Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/shop`, `/collection`, `/product/:id` | Shop, collections, product page | Public |
| `/about`, `/contact`, `/help-support` | Information and support | Public |
| `/privacy-policy`, `/terms`, `/shipping-returns` | Legal pages | Public |
| `/login`, `/register`, `/verify-email` | Account | Public |
| `/forgot-password`, `/reset-password` | Password reset with an email code | Public |
| `/unsubscribe` | Newsletter unsubscribe | Public |
| `/cart`, `/checkout`, `/order-confirmation` | Buying | Logged in |
| `/orders`, `/history` | My orders, shopping history | Logged in |
| `/wishlist`, `/profile`, `/change-password` | Account | Logged in |
| `/dashboard` and its pages | Admin panel | Admin only |

## Project Structure

```
src/
├── app/               pages, one folder per area (shop, cart, checkout, dashboard...)
├── components/
│   ├── admin/         admin building blocks (cards, tables, modals, pickers)
│   ├── layout/        navbar, footer, admin sidebar and header
│   └── forms/         shared form styles
├── config/            environment settings
├── constants/         texts and settings (contact, shipping, legal, menu)
├── guard/             route protection (login, admin role)
├── helper/            Axios instance with automatic token refresh
├── hook/
│   ├── api/           data hooks (TanStack Query)
│   └── queries/       small read and write hooks
├── routes/            router configuration
├── schemas/           Zod form validation
├── services/          API calls
├── store/             login state (Zustand)
├── types/             TypeScript types
└── utils/             helpers (money and date formatting, invoice print)
```

## Customising the Site

| What to change | Where |
| --- | --- |
| Privacy, Terms and Shipping and Returns text | `src/constants/legal.ts` |
| Shipping prices and delivery days | `src/constants/shipping.tsx` |
| Phone, email and opening hours | `src/constants/contact.ts` |
| Hero banners, stories and coupons | Admin panel (no code needed) |
| Text size of the whole site | `src/index.css` |
| Colours of the admin panel | `src/components/admin/ui.tsx` |
| Admin sidebar menu | `src/constants/menu.tsx` |

## Deployment

1. Set `VITE_API_URL` to the live backend address, for example `https://api.yourshop.com/api`.
2. Run `yarn build`.
3. Upload the `dist/` folder to a static host such as Vercel or Netlify.
4. Configure the host to send every path to `index.html`, so pages such as `/shop` work after a refresh. On Netlify add a `public/_redirects` file with `/*  /index.html  200`. On Vercel add a `vercel.json` rewrite.
5. In the backend `.env` set `FRONTEND_URL` and `FRONTEND_VERIFY_URL` to the live website address.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| The live site calls `localhost:4000` | `VITE_API_URL` was not set before `yarn build`, or the code still reads `import.meta.env.API_URL` |
| A page shows "Not found" after refresh on the live site | The host does not send all paths to `index.html` |
| CORS error in the browser | The backend must allow the website address |
| `yarn build` fails on types | Run `npx tsc -b` to see the exact file and line |
| Login page opens by itself | The session ended (the refresh token expired). Log in again |

## License

Released under the [MIT License](LICENSE).
