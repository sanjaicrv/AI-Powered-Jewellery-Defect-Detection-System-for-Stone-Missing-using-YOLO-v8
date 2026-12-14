import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  icon?: React.ElementType;
  isPassword?: boolean;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  id,
  icon: IconComponent,
  isPassword = false,
  error,
  type = 'text',
  value,
  onChange,
  disabled,
  placeholder,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const isFilled = value !== undefined && value !== null && String(value).length > 0;

  return (
    <div className="w-full font-sans">
      <div className="relative group">
        
        {/* Leading Icon */}
        {IconComponent && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors pointer-events-none z-10">
            <IconComponent className="w-4 h-4" />
          </div>
        )}

        {/* Input Control */}
        <input
          {...props}
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder || ' '}
          className={`w-full ${
            IconComponent ? 'pl-10' : 'pl-4'
          } ${
            isPassword ? 'pr-10' : 'pr-4'
          } pt-5 pb-2.5 text-sm font-semibold text-slate-900 bg-slate-50/80 hover:bg-slate-100/80 border rounded-2xl outline-none transition-all duration-200 ${
            error
              ? 'border-rose-400 focus:border-rose-600 focus:ring-4 focus:ring-rose-500/10'
              : 'border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        />

        {/* Floating Label */}
        <label
          htmlFor={id}
          className={`absolute pointer-events-none text-xs font-bold transition-all duration-200 ${
            IconComponent ? 'left-10' : 'left-4'
          } ${
            isFocused || isFilled
              ? 'top-2 text-[10px] uppercase tracking-wider text-indigo-600 font-extrabold'
              : 'top-1/2 -translate-y-1/2 text-slate-400'
          }`}
        >
          {label}
        </label>

        {/* Password Show / Hide Toggle */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer z-10"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-1.5 text-xs font-semibold text-rose-600 pl-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default InputField;
