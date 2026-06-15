import React from 'react';

export function Button({ className = '', variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger' }) {
  const baseStyle = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-hospital-blue disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-hospital-blue text-white hover:bg-opacity-90 shadow-sm",
    secondary: "bg-hospital-yellow text-[#050607] hover:bg-opacity-90 shadow-sm font-semibold",
    accent: "bg-hospital-green text-white hover:bg-opacity-90 shadow-sm",
    outline: "border border-slate-200 bg-white text-slate-700 hover:border-hospital-blue hover:text-hospital-blue",
    ghost: "hover:bg-slate-100 text-slate-600 hover:text-hospital-blue",
    danger: "bg-hospital-magenta text-white hover:bg-opacity-90 shadow-sm"
  };

  const styling = `${baseStyle} ${variants[variant]} h-9 py-2 px-4 ${className}`;
  return <button className={styling} {...props} />;
}

export function Label({ className = '', ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={`text-sm font-medium leading-none text-slate-700 ${className}`} {...props} />;
}

export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-hospital-blue/50 focus:border-hospital-blue transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70 shadow-sm ${className}`}
      {...props}
    />
  );
}

export function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-hospital-blue/50 focus:border-hospital-blue transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70 shadow-sm ${className}`}
      {...props}
    />
  );
}

export function Card({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`} {...props}>
      {children}
    </div>
  );
}
