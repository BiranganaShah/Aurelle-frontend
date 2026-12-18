import { validate } from "postal-codes-js";

// Some countries have no postal code system (for example UAE, Qatar, Hong Kong).
// The library accepts any text for them, so the field is optional there.
export const hasPostalCodeFormat = (countryCode: string): boolean =>
    validate(countryCode, "@@@ ###") !== true;

// returns an error message, or null when the postal code is fine
export const checkPostalCode = (
    countryCode: string,
    postalCode: string,
    countryName = "this country"
): string | null => {
    if (!countryCode || !hasPostalCodeFormat(countryCode)) return null;

    const value = postalCode.trim();

    if (!value) return "Please enter your postal code.";

    if (validate(countryCode, value) !== true) {
        return `Please enter a valid postal code for ${countryName}.`;
    }

    return null;
};
