
import React, { useState, useCallback, useMemo } from 'react';
import { CalculatorForm } from './components/CalculatorForm';
import { RoyaltyResult } from './components/RoyaltyResult';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { calculateRoyalty } from './services/geminiService';
import type { FormData, RoyaltyCalculation, EbookRoyaltyCalculation, Marketplace } from './types';
import { MARKETPLACES, INTERIOR_TYPES, TRIM_SIZES } from './constants';

const App: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        bookType: 'paperback',
        interiorType: 'bw-white',
        trimSize: '6.00 x 9.00 in',
        pageCount: 300,
        marketplace: MARKETPLACES[0],
        listPrice: 15.99,
        customTrimWidth: 6,
        customTrimHeight: 9,
        royaltyPlan: '70',
        fileSizeMB: 5,
    });
    const [result, setResult] = useState<RoyaltyCalculation[] | EbookRoyaltyCalculation | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFormChange = useCallback((field: keyof FormData, value: string | number | Marketplace) => {
        setFormData(prev => {
            const newState: FormData = { ...prev, [field]: value };

            if (field === 'bookType') {
                const bookType = value as 'paperback' | 'hardcover' | 'ebook';
                if (bookType === 'paperback' || bookType === 'hardcover') {
                    // Reset interior and trim size to valid defaults for the new book type
                    const validInteriors = INTERIOR_TYPES[bookType];
                    if (!validInteriors.some(i => i.value === newState.interiorType)) {
                        newState.interiorType = validInteriors[0].value;
                    }
                    const validTrims = TRIM_SIZES[bookType];
                    if (!validTrims.includes(newState.trimSize)) {
                        newState.trimSize = validTrims[0];
                    }
                }
            }

            if(field === 'marketplace') {
                const marketplace = value as Marketplace;
                if(marketplace.id === 'au' || marketplace.id === 'jp' || marketplace.id === 'ca') {
                    if (newState.bookType === 'hardcover') {
                        newState.bookType = 'paperback';
                    }
                }
            }

            return newState;
        });
        setResult(null);
        setError(null);
    }, []);

    const handleSubmit = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setResult(null);

        if (formData.listPrice <= 0) {
            setError('List price must be greater than zero.');
            setIsLoading(false);
            return;
        }
        if ((formData.bookType === 'paperback' || formData.bookType === 'hardcover') && formData.pageCount <= 0) {
             setError('Page count must be greater than zero.');
            setIsLoading(false);
            return;
        }
         if (formData.bookType === 'ebook' && formData.fileSizeMB <= 0) {
             setError('File size must be greater than zero.');
            setIsLoading(false);
            return;
        }

        try {
            const calculationResult = await calculateRoyalty(formData);
            setResult(calculationResult);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [formData]);

    const currencySymbol = useMemo(() => formData.marketplace.currency.symbol, [formData.marketplace]);

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
            <Header />
            <main className="flex-grow w-full max-w-6xl mx-auto px-4 py-8 md:py-12">
                <div className="text-center mb-8 md:mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">Printing Cost & Royalty Calculator</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
                        Estimate your printing cost and royalty earnings for your ebook, paperback, and hardcover books across Amazon marketplaces.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                    <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
                        <CalculatorForm 
                            formData={formData}
                            onFormChange={handleFormChange}
                            onSubmit={handleSubmit}
                            isLoading={isLoading}
                            currencySymbol={currencySymbol}
                        />
                    </div>
                    <div className="lg:col-span-3">
                        <RoyaltyResult 
                            result={result}
                            isLoading={isLoading}
                            error={error}
                            formData={formData}
                        />
                    </div>
                </div>
                 <div className="mt-12 text-center text-sm text-gray-500">
                    <p><span className="font-semibold">Disclaimer:</span> Figures generated by this tool are for estimation purposes only and may not reflect the exact final values.</p>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default App;
