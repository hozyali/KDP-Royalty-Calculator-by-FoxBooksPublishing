
import { GoogleGenAI, Type } from "@google/genai";
import type { FormData, RoyaltyCalculation, EbookRoyaltyCalculation } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const printResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            marketplaceUrl: { type: Type.STRING },
            currencySymbol: { type: Type.STRING },
            listPrice: { type: Type.NUMBER },
            royaltyRate: { type: Type.NUMBER },
            minListPrice: { type: Type.NUMBER },
            printingCost: { type: Type.NUMBER },
            estimatedRoyalty: { type: Type.NUMBER },
        },
        required: ['marketplaceUrl', 'currencySymbol', 'listPrice', 'royaltyRate', 'minListPrice', 'printingCost', 'estimatedRoyalty'],
    }
};

const ebookResponseSchema = {
    type: Type.OBJECT,
    properties: {
        estimatedRoyalty: { type: Type.NUMBER },
        currencySymbol: { type: Type.STRING },
        royaltyRate: { type: Type.NUMBER },
        deliveryCost: { type: Type.NUMBER },
        deliveryCostPerMB: { type: Type.NUMBER, nullable: true },
    },
    required: ['estimatedRoyalty', 'currencySymbol', 'royaltyRate', 'deliveryCost'],
};


const getPrintBookPrompt = (formData: FormData): string => {
    const { interiorType, trimSize, pageCount, marketplace, listPrice, customTrimWidth, customTrimHeight } = formData;
    const finalTrimSize = trimSize === 'Custom' ? `${customTrimWidth} x ${customTrimHeight} in` : trimSize;

    return `
        You are an Amazon KDP Printing Cost and Royalty Calculation Engine.
        Your task is to calculate the printing cost, minimum list price, and estimated royalty for a print book FOR ALL AMAZON MARKETPLACES.
        You MUST use the provided data tables and formulas exactly as specified. Do not use any external knowledge.

        Base Book Details:
        - Book Type: ${formData.bookType}
        - Interior & Paper Type: ${interiorType}
        - Trim Size: ${finalTrimSize}
        - Page Count: ${pageCount}
        - Primary Marketplace: ${marketplace.url}
        - List Price in Primary Marketplace: ${listPrice} ${marketplace.currency.code}

        --- CALCULATION STEPS & FORMULAS ---

        1.  **Estimate List Prices in Other Currencies**: The user provided a list price in ${marketplace.currency.code}. Use the exchange rates below to estimate the list price for all other marketplaces. Round the result to 2 decimal places (0 for JPY).
            -   Exchange Rates from ${marketplace.currency.code} to...
            -   USD: ${marketplace.currency.code === 'USD' ? 1 : '(calculate based on table below)'}
            -   GBP: ${marketplace.currency.code === 'GBP' ? 1 : '(calculate based on table below)'}
            -   EUR: ${marketplace.currency.code === 'EUR' ? 1 : '(calculate based on table below)'}
            -   PLN: ${marketplace.currency.code === 'PLN' ? 1 : '(calculate based on table below)'}
            -   SEK: ${marketplace.currency.code === 'SEK' ? 1 : '(calculate based on table below)'}
            -   JPY: ${marketplace.currency.code === 'JPY' ? 1 : '(calculate based on table below)'}
            -   CAD: ${marketplace.currency.code === 'CAD' ? 1 : '(calculate based on table below)'}
            -   AUD: ${marketplace.currency.code === 'AUD' ? 1 : '(calculate based on table below)'}
        
        2.  **For EACH Marketplace, Calculate Printing Cost:**
            -   Formula: Printing Cost = Fixed Cost + (Page Count * Per-Page Cost)
            -   Use the data tables below to find the Fixed Cost and Per-Page Cost.
            -   Ink Types: 'bw-white'/'bw-cream' use "Black Ink"; 'premium-color' uses "Premium Color"; 'standard-color' uses "Standard Color".

        3.  **For EACH Marketplace, Calculate Minimum List Price:**
            -   **SPECIAL RULE**: The formula depends on the marketplace.
            -   For Amazon.com.au: Minimum List Price = Printing Cost / 0.60
            -   For ALL OTHER marketplaces: Minimum List Price = Printing Cost / 0.50

        4.  **For EACH Marketplace, Calculate Estimated Royalty:**
            -   Formula: Estimated Royalty = (Marketplace List Price * 0.60) - Printing Cost

        --- BASE EXCHANGE RATES (Relative to 1 USD) ---
        -   1 USD = 0.79 GBP
        -   1 USD = 0.92 EUR
        -   1 USD = 3.96 PLN
        -   1 USD = 10.46 SEK
        -   1 USD = 157 JPY
        -   1 USD = 1.37 CAD
        -   1 USD = 1.51 AUD

        --- DATA TABLES (Fixed Cost / Per-Page Cost) ---

        **Marketplace: Amazon.com (USD)**
        - Black Ink: $1.00 / $0.012
        - Premium Color: $1.00 / $0.070
        - Standard Color: $1.00 / $0.036

        **Marketplace: Amazon.co.uk (GBP)**
        - Black Ink: £1.00 / £0.010
        - Premium Color: £1.00 / £0.055
        - Standard Color: £1.00 / £0.027

        **Marketplaces: Amazon.de, .es, .fr, .it, .nl (EUR)**
        - Black Ink: €1.00 / €0.011
        - Premium Color: €1.00 / €0.060
        - Standard Color: €1.00 / €0.030

        **Marketplace: Amazon.pl (PLN)**
        - Black Ink: 4.85 zł / 0.05 zł
        - Premium Color: 4.85 zł / 0.28 zł
        - Standard Color: 4.85 zł / 0.12 zł

        **Marketplace: Amazon.se (SEK)**
        - Black Ink: 12.00 kr / 0.12 kr
        - Premium Color: 12.00 kr / 0.68 kr
        - Standard Color: 12.00 kr / 0.30 kr

        **Marketplace: Amazon.ca (CAD)**
        - Black Ink: $1.30 / $0.014
        - Premium Color: $1.30 / $0.085
        - Standard Color: $1.30 / $0.040

        **Marketplace: Amazon.com.au (AUD)**
        - Black Ink: $1.65 / $0.016
        - Premium Color: $1.65 / $0.090
        - Standard Color: Not available in this marketplace.

        **Marketplace: Amazon.co.jp (JPY)**
        - Black Ink: ¥130 / ¥1.5
        - Premium Color: ¥130 / ¥7.0
        - Standard Color: Not available in this marketplace.
        
        --- OUTPUT ---
        Generate a JSON array where each object represents one marketplace and its calculated data.
        The royaltyRate for all print books is 60.
        Combine all EUR marketplaces into single rows with the same data but different marketplaceUrl (Amazon.de, Amazon.fr, etc.).
        Return ONLY the JSON array, matching the provided schema.
    `;
}

const getEbookPrompt = (formData: FormData): string => {
    const { royaltyPlan, fileSizeMB, marketplace, listPrice } = formData;
    const deliveryCosts = {
        us: 0.15, ca: 0.15, uk: 0.10, de: 0.12, fr: 0.12, es: 0.12, it: 0.12, nl: 0.12,
        jp: 1, au: 0.15, pl: 0.45, se: 1.20
    };
    const deliveryCostPerMB = deliveryCosts[marketplace.id] || 0;

    return `
        You are an Amazon KDP Ebook Royalty Calculation Engine.
        Your task is to calculate the delivery cost and estimated royalty for an ebook based on the data and formulas provided below.
        You MUST use the provided data tables and formulas exactly as specified. Do not use any external knowledge.

        Ebook Details:
        - Royalty Plan: ${royaltyPlan}%
        - File Size: ${fileSizeMB} MB
        - Marketplace: ${marketplace.url} (${marketplace.currency.code})
        - List Price: ${listPrice} ${marketplace.currency.code}
        - Marketplace VAT Rate: ${marketplace.vatRate ? marketplace.vatRate * 100 : 0}%

        --- CALCULATION STEPS & FORMULAS ---

        1.  **Determine Delivery Cost:**
            -   Delivery cost only applies to the 70% royalty plan. For the 35% plan, it is 0.
            -   The delivery cost per MB for this marketplace is: ${deliveryCostPerMB} ${marketplace.currency.code}.
            -   Formula: Delivery Cost = File Size (MB) * ${deliveryCostPerMB}

        2.  **Determine Estimated Royalty:**
            -   First, calculate the List Price net of VAT if a VAT rate is present: List Price After VAT = List Price / (1 + VAT Rate as a decimal)
            -   (e.g., for 20% VAT, VAT rate is 0.20, so divide by 1.20)
            -   If no VAT rate, List Price After VAT = List Price.
            -   For 70% Plan: Estimated Royalty = (List Price After VAT * 0.70) - Delivery Cost
            -   For 35% Plan: Estimated Royalty = (List Price After VAT * 0.35)

        --- OUTPUT ---
        Return ONLY the JSON object with the calculated values, matching the provided schema.
        - The 'currencySymbol' must be ${marketplace.currency.symbol}.
        - The 'royaltyRate' must be the number ${royaltyPlan}.
        - The 'deliveryCostPerMB' must be ${deliveryCostPerMB}.
    `;
}

export async function calculateRoyalty(formData: FormData): Promise<RoyaltyCalculation[] | EbookRoyaltyCalculation> {
    const isPrintBook = formData.bookType === 'paperback' || formData.bookType === 'hardcover';
    const prompt = isPrintBook ? getPrintBookPrompt(formData) : getEbookPrompt(formData);
    const schema = isPrintBook ? printResponseSchema : ebookResponseSchema;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text.trim();
        if (!jsonText) {
             throw new Error("The AI returned an empty response. This might be due to an invalid combination of inputs.");
        }

        const parsedResult = JSON.parse(jsonText);
        
        // Basic validation
        if (isPrintBook && (!Array.isArray(parsedResult) || parsedResult.length === 0)) {
             throw new Error("AI response for print book was not a valid array.");
        }
         if (!isPrintBook && typeof (parsedResult as EbookRoyaltyCalculation).estimatedRoyalty !== 'number') {
            throw new Error("AI response did not match the expected data structure.");
        }


        return parsedResult;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to calculate royalties. The AI model may be temporarily unavailable or the input combination is invalid.");
    }
}
