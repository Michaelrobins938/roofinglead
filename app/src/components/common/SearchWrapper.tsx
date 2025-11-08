'use client';

import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';

type SearchWrapperProps = {
  placeholder?: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
};

export function SearchWrapper({
  placeholder = 'Search...', 
  className = '',
  value,
  onChange
}: SearchWrapperProps) {
  return (
    <div className={`relative ${className}`}>
      <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
      <Input
        type="search"
        placeholder={placeholder}
        className="pl-10"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
