import { forwardRef, useId } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    labelRight?: React.ReactNode; // Useful for "Forgot Password?" links
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ id: givenId, label, error, labelRight, className = "", ...props }, ref) => {
        const autoId = useId();
        const id = givenId ?? autoId;
        return (
            <div className="w-full">
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
                        {label}
                    </label>
                    {labelRight && <div>{labelRight}</div>}
                </div>

                <input
                    id={id}
                    ref={ref}
                    className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                        error
                            ? "border-red-500 focus:ring-red-200"
                            : "border-slate-300 focus:ring-blue-200"
                    } ${className}`}
                    {...props}
                />

                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";