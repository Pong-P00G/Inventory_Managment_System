import React from 'react';
import PropTypes from 'prop-types';

const SelectGroup = ({ 
  label, 
  id, 
  name,
  options = [], 
  value, 
  onChange, 
  error, 
  placeholder = "Select option", 
  className = "",
  ...props 
}) => (
  <div className={`mb-4 ${className}`}>
    <label className="block text-sm font-medium mb-1" htmlFor={id}>
      {label}
    </label>
    <select
      id={id}
      name={name || id}
      value={value ?? ''}
      onChange={onChange}
      className={`input-field ${
        error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
      }`}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options && options.map((opt) => {
        const optionValue = opt.value ?? opt.id;
        const optionLabel = opt.label ?? opt.name;
        return (
          <option key={optionValue ?? optionLabel} value={optionValue}>
            {optionLabel}
          </option>
        );
      })}
    </select>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default SelectGroup;

SelectGroup.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string,
  name: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string,
    })
  ),
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  error: PropTypes.string,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};
