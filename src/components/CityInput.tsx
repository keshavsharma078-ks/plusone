"use client";
import { useState } from "react";
import { CITIES } from "@/lib/types";

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

// Custom dropdown: opens on focus/click, filters as you type.
export default function CityInput({ value, onChange, placeholder, className = "inp", required }: Props) {
  const [open, setOpen] = useState(false);
  const list = CITIES.filter((c) => c.toLowerCase().includes(value.trim().toLowerCase()));
  return (
    <div className="relative">
      <input
        className={className}
        value={value}
        required={required}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      />
      {open && list.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-56 overflow-auto rounded-2xl border border-bd bg-bg p-1.5 text-ink shadow-2xl">
          {list.map((c) => (
            <li
              key={c}
              role="option"
              aria-selected={c === value}
              className="cursor-pointer rounded-xl px-3 py-2 hover:bg-violet-500/25"
              onPointerDown={(e) => { e.preventDefault(); onChange(c); setOpen(false); }}
            >
              {c}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
