import type { ReactNode } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';

/** Section title with an optional handwritten eyebrow and a "view all" link. `level` keeps one h1 per page. */
export function SectionHeader({
  title,
  eyebrow,
  id,
  level = 2,
  link,
  children,
}: {
  title: string;
  eyebrow?: string;
  id?: string;
  level?: 2 | 3;
  link?: { href: string; label: string };
  children?: ReactNode;
}) {
  const Heading = level === 3 ? 'h3' : 'h2';
  return (
    <div className="section-header">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <Heading id={id}>{title}</Heading>
        {children}
      </div>
      {link ? (
        <Button href={link.href} variant="outline">
          {link.label}
          <Icon name="arrow" size={18} />
        </Button>
      ) : null}
    </div>
  );
}
