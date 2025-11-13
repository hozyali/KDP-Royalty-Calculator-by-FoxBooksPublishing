
import React from 'react';
import type { RoyaltyCalculation, EbookRoyaltyCalculation, FormData } from '../types';
import { InfoIcon } from './InfoIcon';

interface RoyaltyResultProps {
    result: RoyaltyCalculation[] | EbookRoyaltyCalculation | null;
    isLoading: boolean;
    error: string | null;
    formData: FormData;
}

const ResultCard: React.FC<{ title: string; value: string | number; isPrimary?: boolean, children?: React.ReactNode }> = ({ title, value, isPrimary = false, children }) => (
    <div className={`p-4 rounded-lg ${isPrimary ? 'bg-orange-100' : 'bg-gray-100'}`}>
        <p className="text-sm text-gray-600">{title}</p>
        <p className={`text-2xl font-bold ${isPrimary ? 'text-orange-600' : 'text-gray-800'}`}>{value}</p>
        {children}
    </div>
);

const LoadingSkeleton: React.FC = () => (
    <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded-md w-3/4 mb-6"></div>
        <div className="space-y-2">
            <div className="h-10 bg-gray-200 rounded-md"></div>
            <div className="h-10 bg-gray-300 rounded-md"></div>
            <div className="h-10 bg-gray-200 rounded-md"></div>
            <div className="h-10 bg-gray-300 rounded-md"></div>
        </div>
    </div>
);


const formatCurrency = (amount: number, symbol: string, code: string) => {
    const precision = code === 'JPY' ? 0 : 2;
    return `${symbol}${amount.toLocaleString(undefined, {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
    })}`;
};


export const RoyaltyResult: React.FC<RoyaltyResultProps> = ({ result, isLoading, error, formData }) => {

    const renderContent = () => {
        if (isLoading) {
            return <LoadingSkeleton />;
        }

        if (error) {
            return (
                <div className="text-center p-8 bg-red-50 border border-red-200 rounded-lg">
                    <h3 className="text-lg font-semibold text-red-700">Calculation Error</h3>
                    <p className="text-red-600 mt-2">{error}</p>
                </div>
            );
        }

        if (result) {
            // Type guard to check if the result is for print books (an array)
            if (Array.isArray(result)) {
                const printResult = result as RoyaltyCalculation[];
                const headers = ["Marketplace", "List Price", "Royalty Rate", "Minimum List Price", "Printing Cost", "Estimated Royalty"];

                return (
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Royalty Estimations</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {headers.map(header => (
                                            <th key={header} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    {header}
                                                    <span className="ml-1.5 group relative">
                                                        <InfoIcon />
                                                    </span>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {printResult.map((row, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{row.marketplaceUrl}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatCurrency(row.listPrice, row.currencySymbol, row.currencySymbol === '¥' ? 'JPY' : '')}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{row.royaltyRate}%</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatCurrency(row.minListPrice, row.currencySymbol, row.currencySymbol === '¥' ? 'JPY' : '')}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatCurrency(row.printingCost, row.currencySymbol, row.currencySymbol === '¥' ? 'JPY' : '')}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-orange-600">{formatCurrency(row.estimatedRoyalty, row.currencySymbol, row.currencySymbol === '¥' ? 'JPY' : '')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            }

            // Render for Ebook
            const ebookResult = result as EbookRoyaltyCalculation;
            return (
                <div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-6">Royalty Estimation</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ResultCard title="Royalty Rate" value={`${ebookResult.royaltyRate}%`} />
                        {formData.royaltyPlan === '70' ? (
                            <ResultCard title="Delivery Cost" value={formatCurrency(ebookResult.deliveryCost, formData.marketplace.currency.symbol, formData.marketplace.currency.code)}>
                                {ebookResult.deliveryCostPerMB !== undefined && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        {formData.fileSizeMB} MB &times; {formatCurrency(ebookResult.deliveryCostPerMB, formData.marketplace.currency.symbol, formData.marketplace.currency.code)}/MB
                                    </p>
                                )}
                            </ResultCard>
                        ) : (
                            <ResultCard title="Delivery Cost" value={formatCurrency(0, formData.marketplace.currency.symbol, formData.marketplace.currency.code)} />
                        )}
                         <div className="md:col-span-2">
                            <ResultCard title="Estimated Royalty per Sale" value={formatCurrency(ebookResult.estimatedRoyalty, formData.marketplace.currency.symbol, formData.marketplace.currency.code)} isPrimary={true} />
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="text-center p-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg h-full flex flex-col justify-center items-center min-h-[400px]">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 14h.01M9 11h.01M12 11h.01M15 11h.01M5.75 3h12.5a2.25 2.25 0 012.25 2.25v13.5a2.25 2.25 0 01-2.25 2.25H5.75A2.25 2.25 0 013.5 18.75V5.25A2.25 2.25 0 015.75 3z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-700">Your results will appear here</h3>
                <p className="text-gray-500 mt-2">Fill out the form to see your royalty estimates across all marketplaces.</p>
            </div>
        );
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
            {renderContent()}
        </div>
    );
};
