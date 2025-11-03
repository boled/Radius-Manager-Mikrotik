
import React from 'react';

interface PlaceholderPageProps {
    title: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
    return (
        <div className="flex items-center justify-center h-full bg-white rounded-xl shadow-sm dark:bg-slate-800">
            <div className="text-center p-12">
                <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-300">{title}</h1>
                <p className="mt-2 text-gray-500 dark:text-gray-400">This page is under construction.</p>
                <div className="mt-6">
                    <svg className="mx-auto h-24 w-24 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.49 19.49L21 21m-1.51-1.51L18 18M4.51 19.49L3 21m1.51-1.51L6 18m12-12L21 3m-1.51 1.51L18 6M4.51 4.51L3 3m1.51 1.51L6 6" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default PlaceholderPage;