import React from 'react';

interface ImageToggleProps {
  isEnabled: boolean;
  onToggle: (isEnabled: boolean) => void;
}

const ImageToggle: React.FC<ImageToggleProps> = ({ isEnabled, onToggle }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex items-center justify-between">
      <h3 className="text-lg font-semibold text-teal-400">
        Include AI Image?
        <span className="block text-sm font-normal text-gray-400 mt-1">
          Generates a relevant header image for the article.
        </span>
      </h3>
      <label htmlFor="image-toggle" className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          id="image-toggle"
          className="sr-only peer"
          checked={isEnabled}
          onChange={(e) => onToggle(e.target.checked)}
        />
        <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-teal-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
      </label>
    </div>
  );
};

export default ImageToggle;