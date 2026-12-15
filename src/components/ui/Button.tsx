import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'dark' | 'outline' | 'ghost';
type Size = 'md' | 'lg';

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

function classes({ variant = 'primary', size = 'md', className }: Common): string {
  return ['btn', `btn--${variant}`, size === 'lg' ? 'btn--lg' : '', className ?? '']
    .filter(Boolean)
    .join(' ');
}

/** Pill button. With `href` it is a link (client navigation); otherwise a real button. */
export function Button(
  props: Common &
    ({ href: string } | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)),
) {
  if ('href' in props && props.href !== undefined) {
    const { href, children } = props;
    return (
      <Link href={href} className={classes(props)}>
        {children}
      </Link>
    );
  }
  const {
    variant,
    size,
    className,
    children,
    type = 'button',
    ...rest
  } = props as Common & ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button {...rest} type={type} className={classes({ variant, size, className, children })}>
      {children}
    </button>
  );
}
