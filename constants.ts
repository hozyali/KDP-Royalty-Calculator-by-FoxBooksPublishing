
import type { Marketplace } from './types';

// VAT rates are approximations and can change. For 70% royalty, Amazon uses the rate of the customer's country. This is an average for the store.
export const MARKETPLACES: Marketplace[] = [
    { id: 'us', url: 'Amazon.com', currency: { code: 'USD', symbol: '$' } },
    { id: 'uk', url: 'Amazon.co.uk', currency: { code: 'GBP', symbol: '£' }, vatRate: 0.20 },
    { id: 'de', url: 'Amazon.de', currency: { code: 'EUR', symbol: '€' }, vatRate: 0.19 }, // Germany VAT
    { id: 'fr', url: 'Amazon.fr', currency: { code: 'EUR', symbol: '€' }, vatRate: 0.20 }, // France VAT
    { id: 'es', url: 'Amazon.es', currency: { code: 'EUR', symbol: '€' }, vatRate: 0.21 }, // Spain VAT
    { id: 'it', url: 'Amazon.it', currency: { code: 'EUR', symbol: '€' }, vatRate: 0.22 }, // Italy VAT
    { id: 'nl', url: 'Amazon.nl', currency: { code: 'EUR', symbol: '€' }, vatRate: 0.21 }, // Netherlands VAT
    { id: 'pl', url: 'Amazon.pl', currency: { code: 'PLN', symbol: 'zł' }, vatRate: 0.23 },
    { id: 'se', url: 'Amazon.se', currency: { code: 'SEK', symbol: 'kr' }, vatRate: 0.25 },
    { id: 'jp', url: 'Amazon.co.jp', currency: { code: 'JPY', symbol: '¥' } },
    { id: 'ca', url: 'Amazon.ca', currency: { code: 'CAD', symbol: '$' } },
    { id: 'au', url: 'Amazon.com.au', currency: { code: 'AUD', symbol: '$' } },
];

export const INTERIOR_TYPES: { [key in 'paperback' | 'hardcover']: {value: string, label: string}[] } = {
    paperback: [
        { value: 'bw-white', label: 'Black & white interior with white paper' },
        { value: 'bw-cream', label: 'Black & white interior with cream paper' },
        { value: 'premium-color', label: 'Premium color interior with white paper' },
        { value: 'standard-color', label: 'Standard color interior with white paper' },
    ],
    hardcover: [
        { value: 'bw-white', label: 'Black & white interior with white paper' },
        { value: 'bw-cream', label: 'Black & white interior with cream paper' },
        { value: 'premium-color', label: 'Premium color interior with white paper' },
    ]
};

export const TRIM_SIZES: { [key in 'paperback' | 'hardcover']: string[] } = {
    paperback: [
        "5 x 8 in",
        "5.25 x 8 in",
        "5.5 x 8.5 in",
        "6 x 9 in",
        "5.06 x 7.81 in",
        "6.14 x 9.21 in",
        "6.69 x 9.61 in",
        "7 x 10 in",
        "7.44 x 9.69 in",
        "7.5 x 9.25 in",
        "8 x 10 in",
        "8.5 x 11 in",
        "8.25 x 6 in",
        "8.25 x 8.25 in",
        "8.5 x 8.5 in",
        "Custom",
    ],
    hardcover: [
        "5.5 x 8.5 in",
        "6 x 9 in",
        "6.14 x 9.21 in",
        "7 x 10 in",
        "8.25 x 11 in",
    ]
};
