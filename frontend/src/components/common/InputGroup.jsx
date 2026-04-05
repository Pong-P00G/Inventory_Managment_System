import React from 'react';
import PropTypes from 'prop-types';

const InputGroup = ({
  label,
  id,
  type = "text",
  error,
  className = "",
  value,
  ...props
}) => (
  <div className={`mb-4 ${className}`}>
    <label className="block text-sm font-medium mb-1" htmlFor={id}>
      {label}
    </label>
    <input
      type={type}
      id={id}
      value={value ?? ''}
      className={`input-field ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
        }`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

InputGroup.propTypes = {
  label: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
  type: PropTypes.string,
  error: PropTypes.string,
  className: PropTypes.string
};

export default InputGroup;
