import { forwardRef, useId } from "react";

interface SelectOption {
    value: string | number;
    label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
    options: SelectOption[];
    placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ id: givenId, label, error, options, placeholder = "Select an option", className = "", ...props }, ref) => {
        const autoId = useId();
        const id = givenId ?? autoId;
        return (
            <div className="w-full">
                <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
                    {label}
                </label>

                <select
                    id={id}
                    ref={ref}
                    className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                        error
                            ? "border-red-500 focus:ring-red-200"
                            : "border-slate-300 focus:ring-blue-200"
                    } ${className}`}
                    {...props}
                >
                    <option value="" disabled className="text-slate-500">
                        {placeholder}
                    </option>
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value} className="text-slate-900">
                            {opt.label}
                        </option>
                    ))}
                </select>

                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>
        );
    }
);

Select.displayName = "Select";