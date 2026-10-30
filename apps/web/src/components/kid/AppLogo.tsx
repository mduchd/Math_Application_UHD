import Image from 'next/image';
import React from 'react';

const APP_LOGO_ASSET = '/assets/mascot/owl-pastel.png';

export interface AppLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'icon' | 'full' | 'horizontal' | 'badge';
  withSubtitle?: boolean;
  className?: string;
  /** Kept for backwards compatibility while the shared logo uses its complete mascot mark. */
  showAccessories?: {
    cap?: boolean;
    glasses?: boolean;
    starAi?: boolean;
    symbols?: boolean;
  };
}

const iconDimensions = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 64,
  xl: 96,
  '2xl': 140,
} as const;

const textStyles = {
  xs: { title: 'text-sm', sub: 'text-[9px]' },
  sm: { title: 'text-base', sub: 'text-[10px]' },
  md: { title: 'text-lg md:text-xl', sub: 'text-[11px]' },
  lg: { title: 'text-2xl md:text-3xl', sub: 'text-xs' },
  xl: { title: 'text-3xl md:text-4xl', sub: 'text-sm' },
  '2xl': { title: 'text-4xl md:text-5xl', sub: 'text-base' },
} as const;

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  variant = 'full',
  withSubtitle = true,
  className = '',
}) => {
  const iconSize = iconDimensions[size];
  const styles = textStyles[size];

  const renderIconMark = (decorative: boolean) => (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: iconSize, height: iconSize }}
    >
      <Image
        src={APP_LOGO_ASSET}
        alt={decorative ? '' : 'Logo Toán Vui'}
        aria-hidden={decorative || undefined}
        width={192}
        height={192}
        sizes={`${iconSize}px`}
        className="h-full w-full object-contain transition-transform duration-200 hover:scale-105"
      />
    </span>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center justify-center ${className}`}>{renderIconMark(false)}</div>;
  }

  return (
    <div className={`inline-flex select-none items-center gap-3 ${className}`}>
      {renderIconMark(true)}
      <div className="flex flex-col text-left">
        <span
          className={`leading-none font-black tracking-tight text-slate-800 ${styles.title}`}
          style={{ fontFamily: 'var(--font-plus-jakarta-sans), system-ui, sans-serif' }}
        >
          Toán Vui
        </span>
        {withSubtitle && (
          <span className={`mt-1 leading-none font-extrabold uppercase tracking-wider text-amber-700 ${styles.sub}`}>
            Toán Tiểu Học Lớp 1 - 5
          </span>
        )}
      </div>
    </div>
  );
};
