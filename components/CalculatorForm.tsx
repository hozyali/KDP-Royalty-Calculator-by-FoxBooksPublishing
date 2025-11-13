
import React from 'react';
import type { FormData, Marketplace } from '../types';
import { MARKETPLACES, INTERIOR_TYPES, TRIM_SIZES } from '../constants';
import { InfoIcon } from './InfoIcon';

interface CalculatorFormProps {
    formData: FormData;
    onFormChange: (field: keyof FormData, value: string | number | Marketplace) => void;
    onSubmit: () => void;
    isLoading: boolean;
    currencySymbol: string;
}

const FormRow: React.FC<{ label: string; tooltip?: string; children: React.ReactNode }> = ({ label, tooltip, children }) => (
    <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            {label}
            {tooltip && (
                <span className="ml-2 group relative">
                    <InfoIcon />
                    <span className="absolute bottom-full mb-2 w-64 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 left-1/2 -translate-x-1/2 z-10">
                        {tooltip}
                    </span>
                </span>
            )}
        </label>
        {children}
    </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className={`w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 ${props.className || ''}`}>
        {props.children}
    </select>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className={`w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 ${props.className || ''}`} />
);

export const CalculatorForm: React.FC<CalculatorFormProps> = ({ formData, onFormChange, onSubmit, isLoading, currencySymbol }) => {
    
    const availableHardcoverMarketplaces = ['au', 'jp', 'ca'];
    const availableStandardColorMarketplaces = ['au', 'jp'];
    const isPrintBook = formData.bookType === 'paperback' || formData.bookType === 'hardcover';

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Enter Book Details</h2>

            <FormRow label="Book Type">
                <div className="flex space-x-2">
                    {(['ebook', 'paperback', 'hardcover'] as const).map(type => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => onFormChange('bookType', type)}
                            disabled={type === 'hardcover' && availableHardcoverMarketplaces.includes(formData.marketplace.id)}
                            className={`w-full py-2 px-2 rounded-lg border-2 transition-all duration-200 text-center font-semibold text-sm ${formData.bookType === type ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-gray-300 hover:border-orange-400 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </FormRow>

            {isPrintBook ? (
                <>
                    <FormRow label="Interior & Paper Type">
                        <Select
                            value={formData.interiorType}
                            onChange={(e) => onFormChange('interiorType', e.target.value)}
                            disabled={
                                (formData.interiorType === 'standard-color' && availableStandardColorMarketplaces.includes(formData.marketplace.id)) ||
                                (formData.bookType === 'hardcover' && formData.interiorType === 'standard-color')
                            }
                        >
                            {INTERIOR_TYPES[formData.bookType].map(option => (
                                <option key={option.value} value={option.value} disabled={
                                (option.value === 'standard-color' && availableStandardColorMarketplaces.includes(formData.marketplace.id)) ||
                                (formData.bookType === 'hardcover' && option.value === 'standard-color')
                                }>
                                    {option.label}
                                </option>
                            ))}
                        </Select>
                    </FormRow>

                    <FormRow label="Trim Size">
                        <Select
                            value={formData.trimSize}
                            onChange={(e) => onFormChange('trimSize', e.target.value)}
                        >
                            {TRIM_SIZES[formData.bookType].map(size => <option key={size} value={size}>{size}</option>)}
                        </Select>
                    </FormRow>

                    {formData.trimSize === 'Custom' && formData.bookType === 'paperback' && (
                        <div className="grid grid-cols-2 gap-4 mb-6 -mt-2 p-4 bg-gray-100 rounded-lg">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Width (in)</label>
                                <Input type="number" value={formData.customTrimWidth} onChange={(e) => onFormChange('customTrimWidth', parseFloat(e.target.value))} step="0.01" min="4" max="8.5" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Height (in)</label>
                                <Input type="number" value={formData.customTrimHeight} onChange={(e) => onFormChange('customTrimHeight', parseFloat(e.target.value))} step="0.01" min="6" max="11.69" />
                            </div>
                        </div>
                    )}
                    
                    <FormRow label="Page Count" tooltip="Min 24, Max 828 for most paperbacks. Min 75, Max 550 for hardcovers. Varies by ink type.">
                        <Input type="number" value={formData.pageCount} onChange={(e) => onFormChange('pageCount', parseInt(e.target.value, 10) || 0)} min="24" />
                    </FormRow>
                </>
            ) : (
                <>
                    <FormRow label="Royalty Plan">
                         <div className="flex space-x-4">
                            {(['35', '70'] as const).map(plan => (
                                <button
                                    key={plan}
                                    type="button"
                                    onClick={() => onFormChange('royaltyPlan', plan)}
                                    className={`w-full py-2 px-4 rounded-lg border-2 transition-all duration-200 text-center font-semibold ${formData.royaltyPlan === plan ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white border-gray-300 hover:border-orange-400'}`}
                                >
                                    {plan}% Royalty
                                </button>
                            ))}
                        </div>
                    </FormRow>
                    {formData.royaltyPlan === '70' && (
                        <FormRow label="File Size (MB)" tooltip="Enter your ebook's file size in megabytes to calculate delivery costs for the 70% royalty plan.">
                             <Input type="number" value={formData.fileSizeMB} onChange={(e) => onFormChange('fileSizeMB', parseFloat(e.target.value) || 0)} step="0.1" min="0" />
                        </FormRow>
                    )}
                </>
            )}

            <FormRow label="Marketplace" tooltip="Choose where you expect most of your sales.">
                <Select
                    value={formData.marketplace.id}
                    onChange={(e) => {
                        const newMarketplace = MARKETPLACES.find(m => m.id === e.target.value) || MARKETPLACES[0];
                        onFormChange('marketplace', newMarketplace);
                    }}
                >
                    {MARKETPLACES.map(m => <option key={m.id} value={m.id}>{m.url}</option>)}
                </Select>
            </FormRow>

             <FormRow label="List Price" tooltip="The price for your book, excluding tax.">
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">{currencySymbol}</span>
                    <Input type="number" value={formData.listPrice} onChange={(e) => onFormChange('listPrice', parseFloat(e.target.value) || 0)} step="0.01" min="0" className="pl-8" />
                </div>
            </FormRow>

            <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-wait flex items-center justify-center"
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Calculating...
                    </>
                ) : 'Calculate Royalty'}
            </button>
        </form>
    );
};
