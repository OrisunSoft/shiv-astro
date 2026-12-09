import { ReactNode } from 'react';

export function Heading({
  as = 'h2',
  locale,
  className = '',
  children
}: {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  locale: string;
  className?: string;
  children: ReactNode;
}) {
  const Tag = as;
  const fontClass = locale === 'hi' ? 'font-serifHi' : 'font-serifEn';
  return <Tag className={`${fontClass} text-navy ${className}`}>{children}</Tag>;
}
