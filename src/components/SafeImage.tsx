import React, {useState} from 'react';
import {sanitizeImageUrl} from '../utils/format';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  style,
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);
  const cleanSrc = sanitizeImageUrl(src);

  if (!cleanSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1C1C] via-[#141414] to-[#0A0A0A] text-[#A3A3A3] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#D4D4D4]"
        >
          <path
            d="M12 7L18 11L24 7L29 12L25 16V29H11V16L7 12L12 7Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-display text-lg text-white text-center leading-tight">
          {fallbackTitle || alt}
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3] mt-1">
          SO Store
        </span>
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
      loading="lazy"
    />
  );
};
