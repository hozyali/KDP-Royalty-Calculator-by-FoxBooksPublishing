
import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="max-w-6xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} KDP Royalty Calculator. An independent tool built by FoxBookPublishing.com</p>
                <p className="mt-2">
                    <a href="https://kdp.amazon.com/en_US/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 transition-colors">KDP Terms</a>
                    <span className="mx-2">|</span>
                    <a href="https://www.amazon.com/gp/help/customer/display.html?ie=UTF8&nodeId=468496" target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 transition-colors">Privacy Notice</a>
                </p>
            </div>
        </footer>
    );
};