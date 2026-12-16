"use client";

import { useState } from "react";

type Props = {
  id: string;
  name: string;
  required?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
  className?: string;
  autoComplete?: string;
};

export function PasswordInput({
  id,
  name,
  required,
  autoFocus,
  placeholder,
  className,
  autoComplete,
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        required={required}
        autoFocus={autoFocus}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={className}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        title={visible ? "Hide password" : "Show password"}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58A2 2 0 0012 14a2 2 0 001.42-.58M9.88 5.09A9.77 9.77 0 0112 4.9c4.5 0 8.27 2.91 9.54 7-0.46 1.48-1.25 2.82-2.3 3.95M6.61 6.61C4.62 7.86 3.14 9.74 2.46 11.9c1.27 4.09 5.04 7 9.54 7 1.32 0 2.6-.25 3.78-.71" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.46 12C3.73 7.91 7.5 5 12 5s8.27 2.91 9.54 7c-1.27 4.09-5.04 7-9.54 7S3.73 16.09 2.46 12z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
        )}
      </button>
    </div>
  );
}
