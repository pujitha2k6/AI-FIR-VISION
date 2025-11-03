import React from 'react';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';

interface HeaderProps {
  onGoToHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onGoToHome }) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ShieldCheckIcon className="h-8 w-8 text-primary-blue" />
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">AI-FIR Vision</h1>
        </div>
        <button 
          onClick={onGoToHome}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg transition duration-300 text-sm"
        >
          Back to Home
        </button>
      </div>
    </header>
  );
};