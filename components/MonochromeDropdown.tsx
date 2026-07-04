'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { clsx } from 'clsx';

type Item = {
  value: string;
  label: string;
};

type MonochromeDropdownProps = {
  items: Item[];
  selected?: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function MonochromeDropdown({
  items,
  selected,
  onChange,
  placeholder = 'Select…',
}: MonochromeDropdownProps) {
  const [open, setOpen] = useState(false);
  const selectedItem = items.find((i) => i.value === selected);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block w-48" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={clsx(
          'flex w-full items-center justify-between rounded-xl border border-neutral-800 bg-black px-4 py-2 text-left text-[13px]',
          'text-neutral-400 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-700',
          'transition-colors duration-150',
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={clsx(selected ? 'text-white' : 'text-neutral-400', 'truncate')}>
          {selectedItem?.label ?? placeholder}
        </span>
        <ChevronDown size={14} className="text-neutral-400 flex-shrink-0 ml-2" />
      </button>

      {open && (
        <ul
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-neutral-800 bg-neutral-900 py-1 shadow-2xl"
          role="listbox"
        >
          {items.map((item) => {
            const isSelected = item.value === selected;
            return (
              <li
                key={item.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(item.value);
                  setOpen(false);
                }}
                className={clsx(
                  'relative cursor-pointer select-none py-2 pl-4 pr-9 text-[13px]',
                  isSelected
                    ? 'bg-neutral-800 text-white'
                    : 'text-neutral-400 hover:bg-neutral-800 hover:text-white',
                )}
              >
                <span className="block truncate">{item.label}</span>
                {isSelected && (
                  <span className="absolute inset-y-0 right-3 flex items-center">
                    <Check size={14} className="text-white" />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
