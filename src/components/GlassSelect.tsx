import React, { useState, useEffect, useRef, useCallback } from 'react';

export type GlassOption = { value: string; label: React.ReactNode };

interface Props {
  options: GlassOption[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

export default function GlassSelect({ options, value, onChange, placeholder = 'Select', className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const handleDocumentClick = useCallback((e: MouseEvent) => {
    if (!ref.current) return;
    if (!ref.current.contains(e.target as Node)) setOpen(false);
  }, []);

  useEffect(() => {
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [handleDocumentClick]);

  const selected = options.find((o) => o.value === value) || null;

  const glassStyle: React.CSSProperties = {
    background: 'linear-gradient(150deg, rgba(255,255,255,0.06), rgba(255,255,255,0.08))',
    backdropFilter: 'blur(10px) saturate(120%)',
    WebkitBackdropFilter: 'blur(10px) saturate(120%)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    color: 'inherit'
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-4 h-12 text-left"
        style={glassStyle}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={`truncate ${selected ? 'text-current' : 'text-muted-foreground'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg className="ml-3 h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          tabIndex={-1}
          className="absolute z-50 mt-2 w-full max-h-56 overflow-auto rounded-xl p-2"
          style={{
            padding: 4,
            background: glassStyle.background,
            backdropFilter: String(glassStyle.backdropFilter),
            WebkitBackdropFilter: String((glassStyle as any).WebkitBackdropFilter),
            border: String(glassStyle.border),
            borderRadius: 12,
            boxShadow: '0 8px 30px rgba(2,6,23,0.08)'
          }}
        >
          {options.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`cursor-pointer select-none rounded-md px-3 py-2 text-sm hover:bg-white/10 dark:hover:bg-white/6 ${
                opt.value === value ? 'font-semibold text-indigo-400' : 'text-current'
              }`}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}

      {/* Native select for accessibility (visually hidden) */}
      <select aria-hidden="true" value={value} onChange={(e) => onChange(e.target.value)} className="sr-only">
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {typeof opt.label === 'string' ? opt.label : String(opt.value)}
          </option>
        ))}
      </select>
    </div>
  );
}
