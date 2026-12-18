// Delivery charge in US dollars.
// IMPORTANT: keep these numbers the same as backend  src/config/shipping.js
// (the backend always calculates the real charge, this file only shows the estimate).

const DEFAULT_RATE = 15;
const DEFAULT_DAYS = 10;

const RATES: Record<string, number> = {
    NP: 3,
};

const DAYS: Record<string, number> = {
    NP: 5,
};

export const getShippingCharge = (countryCode: string): number =>
    RATES[countryCode] ?? DEFAULT_RATE;

export const getDeliveryDays = (countryCode: string): number =>
    DAYS[countryCode] ?? DEFAULT_DAYS;

export const NEPAL_RATE = RATES.NP;
export const WORLD_RATE = DEFAULT_RATE;
