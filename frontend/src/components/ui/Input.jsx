// Komponen Input dengan label, error, dan helper text
const Input = ({
  label,
  error,
  helper,
  type = 'text',
  required = false,
  className = '',
  inputClassName = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        className={`w-full px-3 py-2 text-sm border rounded-lg outline-none transition-all duration-200
          ${error
            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50'
            : 'border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
          }
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${inputClassName}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {helper && !error && <p className="text-xs text-gray-500">{helper}</p>}
    </div>
  );
};

// Komponen Select dengan label dan error
export const Select = ({
  label,
  error,
  helper,
  required = false,
  className = '',
  selectClassName = '',
  children,
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        className={`w-full px-3 py-2 text-sm border rounded-lg outline-none transition-all duration-200
          ${error
            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50'
            : 'border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
          }
          disabled:bg-gray-100 disabled:cursor-not-allowed bg-white
          ${selectClassName}
        `}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {helper && !error && <p className="text-xs text-gray-500">{helper}</p>}
    </div>
  );
};

// Komponen Textarea dengan label dan error
export const Textarea = ({
  label,
  error,
  helper,
  required = false,
  rows = 3,
  className = '',
  textareaClassName = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        rows={rows}
        className={`w-full px-3 py-2 text-sm border rounded-lg outline-none transition-all duration-200 resize-none
          ${error
            ? 'border-red-500 focus:ring-2 focus:ring-red-200 bg-red-50'
            : 'border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
          }
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${textareaClassName}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {helper && !error && <p className="text-xs text-gray-500">{helper}</p>}
    </div>
  );
};

export default Input;
