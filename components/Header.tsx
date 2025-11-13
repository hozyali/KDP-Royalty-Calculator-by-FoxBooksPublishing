
import React from 'react';
import { BookIcon } from './BookIcon';

export const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-md">
            <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <BookIcon />
                    <span className="text-xl font-bold text-gray-800">KDP Royalty Calculator</span>
                </div>
                <nav className="hidden md:flex items-center space-x-6">
                    <a href="https://kdp.amazon.com/en_US/help" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-orange-500 font-medium transition-colors">Help</a>
                    <a href="https://kdp.amazon.com/en_US/community" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-orange-500 font-medium transition-colors">Community</a>
                    <a href="https://kdp.amazon.com/en_US/signin" target="_blank" rel="noopener noreferrer" className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors">
                        Sign In
                    </a>
                </nav>
            </div>
        </header>
    );
};
