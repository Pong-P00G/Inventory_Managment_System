import React from 'react';

const TextAreaGroup = ({ 
  label, 
  id, 
  value, 
  onChange, 
  error, 
  rows = 4, 
  placeholder, 
  className = "",
  ...props 
}) => (
  <div className={`mb-4 ${className}`}>
    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={id}>
      {label}
    </label>
    <textarea
      id={id}
      name={id}
      value={value ?? ''}
      onChange={onChange}
      rows={rows}
      className={`block w-full rounded-lg border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors py-2 px-3 ${
        error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
      }`}
      placeholder={placeholder}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default TextAreaGroup;
