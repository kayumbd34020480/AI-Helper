
import React from 'react';
import { LanguageOption } from '../types';

interface LanguageSelectorProps {
  selectedLanguage: LanguageOption;
  onLanguageChange: (language: LanguageOption) => void;
}

const languageOptions = [
  { value: LanguageOption.English, label: 'English' },
  { value: LanguageOption.Bengali, label: 'Bengali' },
  { value: LanguageOption.Mixed, label: 'Mixed (Benglish)' },
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onLanguageChange }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold text-teal-400 mb-4">Choose Output Language</h3>
      <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
        {languageOptions.map((option) => (
          <label
            key={option.value}
            className={`flex-1 cursor-pointer p-3 text-center border-2 rounded-lg transition-all duration-200 ${
              selectedLanguage === option.value
                ? 'bg-teal-600 border-teal-500 text-white font-bold'
                : 'bg-gray-700 border-gray-600 hover:border-teal-500'
            }`}
          >
            <input
              type="radio"
              name="language"
              value={option.value}
              checked={selectedLanguage === option.value}
              onChange={() => onLanguageChange(option.value)}
              className="sr-only" 
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelector;
