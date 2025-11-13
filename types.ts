export interface Currency {
    code: string;
    symbol: string;
}

export interface Marketplace {
    id: string;
    url: string;
    currency: Currency;
    vatRate?: number; // VAT rate as a decimal, e.g., 0.20 for 20%
}

export interface FormData {
    bookType: 'paperback' | 'hardcover' | 'ebook';
    // Print specific
    interiorType: string;
    trimSize: string;
    pageCount: number;
    customTrimWidth: number;
    customTrimHeight: number;
    // Ebook specific
    royaltyPlan: '35' | '70';
    fileSizeMB: number;
    // Common
    marketplace: Marketplace;
    listPrice: number;
}

// For the print book result table
export interface RoyaltyCalculation {
    marketplaceUrl: string;
    currencySymbol: string;
    listPrice: number;
    royaltyRate: number;
    minListPrice: number;
    printingCost: number;
    estimatedRoyalty: number;
}

// For the ebook result cards
export interface EbookRoyaltyCalculation {
    estimatedRoyalty: number;
    currencySymbol: string;
    royaltyRate: number;
    deliveryCost: number;
    deliveryCostPerMB?: number;
}
