import React, { useEffect, useRef, useState } from 'react';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
};

const BASE_PREFIX = (import.meta.env.BASE_URL || './').replace(/\/?$/, '/');
export const FINITE_LOGO_SRC = `${BASE_PREFIX}assets/aistudio/WhatsApp_Image_2026-12-10_at_11.52.05_AM_93308e56.jpeg`;

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-xl overflow-hidden bg-[#09090B] border border-white/25 shadow-sm shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      {!failed ? (
        <img
          ref={imgRef}
          src={FINITE_LOGO_SRC}
          alt="Finite Tattoo Studio Logo"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setLoaded(true);
            }
          }}
          onError={() => setFailed(true)}
          className={`w-full h-full object-contain transition-opacity duration-150 ${
            loaded ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
          draggable={false}
        />
      ) : (
        <span className="font-display text-xs font-bold tracking-wider text-white">
          F
        </span>
      )}
    </span>
  );
};
