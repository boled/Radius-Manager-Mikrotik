import React from 'react';

interface ToggleSwitchProps {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    size?: 'sm' | 'md';
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ enabled, onChange, size = 'md' }) => {
    const sizeClasses = {
        sm: { container: 'h-5 w-9', circle: 'h-3.5 w-3.5', translate: 'translate-x-4' },
        md: { container: 'h-6 w-11', circle: 'h-5 w-5', translate: 'translate-x-5' },
    };
    const currentSize = sizeClasses[size];

    return (
        <button
            type="button"
            className={`${enabled ? 'bg-blue-600' : 'bg-gray-300'} 
            relative inline-flex flex-shrink-0 items-center ${currentSize.container} border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            role="switch"
            aria-checked={enabled}
            onClick={() => onChange(!enabled)}
        >
            <span
                aria-hidden="true"
                className={`${enabled ? currentSize.translate : 'translate-x-0.5'} 
                pointer-events-none inline-block ${currentSize.circle} rounded-full bg-white shadow-lg transform ring-0 transition ease-in-out duration-200`}
            />
        </button>
    );
};

export default ToggleSwitch;
