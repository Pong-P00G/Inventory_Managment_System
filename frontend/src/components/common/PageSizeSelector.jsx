import React from 'react';
import PropTypes from 'prop-types';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const PageSizeSelector = ({ value, onChange, options = PAGE_SIZE_OPTIONS, label = 'Rows per page' }) => {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-medium text-slate-500 whitespace-nowrap">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-xl border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 cursor-pointer hover:bg-white"
      >
        {options.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </div>
  );
};

PageSizeSelector.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(PropTypes.number),
  label: PropTypes.string,
};

export default PageSizeSelector;
