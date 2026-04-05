import React, { useState } from 'react';

const MultiSelectGroup = ({ 
  label, 
  id, 
  options = [], 
  value = [], 
  onChange, 
  error, 
  placeholder = "Select options", 
  className = "" 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (optionId) => {
    const newValue = value.includes(optionId)
      ? value.filter(v => v !== optionId)
      : [...value, optionId];
    onChange(newValue);
  };

  return (
    <div className={`mb-4 relative ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={id}>
        {label}
      </label>
      {isOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
      )}
      <div
        className={`w-full rounded-lg border-gray-300 shadow-sm border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors py-2 px-3 bg-white cursor-pointer min-h-[42px] flex flex-wrap gap-1 ${
          error ? 'border-red-500 ring-1 ring-red-500' : ''
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {value.length > 0
          ? options.filter(o => value.includes(o.id)).map(o => (
            <span key={o.id} className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2 py-0.5 rounded flex items-center gap-1">
              {o.name}
              <button 
                type="button" 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleOption(o.id);
                }}
                className="hover:text-indigo-600"
              >
                &times;
              </button>
            </span>
          ))
          : <span className="text-gray-400 self-center">{placeholder}</span>
        }
      </div>

      {isOpen && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto py-1">
          {options.length > 0 ? (
            options.map((opt) => (
              <div
                key={opt.id}
                className={`flex items-center px-4 py-2 hover:bg-indigo-50 cursor-pointer transition-colors ${
                  value.includes(opt.id) ? 'bg-indigo-50/50' : ''
                }`}
                onClick={() => toggleOption(opt.id)}
              >
                <input
                  type="checkbox"
                  checked={value.includes(opt.id)}
                  readOnly
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <span className={`ml-3 block truncate text-sm ${
                  value.includes(opt.id) ? 'text-indigo-700 font-semibold' : 'text-gray-700 font-medium'
                }`}>
                  {opt.name}
                </span>
              </div>
            ))
          ) : (
            <div className="px-4 py-2 text-sm text-gray-500">No options available</div>
          )}
        </div>
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default MultiSelectGroup;
