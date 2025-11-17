import React from 'react';
import clsx from 'clsx';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'custom' | 'blue';
    size?: 'default' | 'sm' | 'lg' | 'icon';
};

const buttonBase =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

const variantClasses: Record<string, string> = {
    default: 'bg-[#0D2134] text-white hover:bg-[#1A3A4F]',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50',
    secondary: 'bg-gray-100 text-[#0D2134] hover:bg-gray-200',
    ghost: 'bg-transparent hover:bg-gray-100',
    link: 'text-[#0D2134] underline-offset-4 hover:underline',
    custom: 'bg-slate-500 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors',
    blue: 'bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors',
};

const sizeClasses = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 px-3',
    lg: 'h-11 px-8',
    icon: 'h-10 w-10',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'custom', size = 'default', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={clsx(
                    buttonBase,
                    variantClasses[variant],
                    sizeClasses[size],
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = 'Button';
