import React from 'react';

const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
    const sizeClasses = {
        sm: 'h-5 w-5',
        md: 'h-8 w-8',
        lg: 'h-12 w-12',
    };
    return (
        <div className={`animate-spin rounded-full border-4 border-t-blue-500 border-gray-200 ${sizeClasses[size]}`} />
    );
};

export const FullPageSpinner: React.FC = () => (
    <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
    </div>
);

export default Spinner;
