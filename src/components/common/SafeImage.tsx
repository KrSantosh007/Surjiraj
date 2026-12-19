import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { isValidDisplayImageUrl } from '../../lib/api';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = isValidDisplayImageUrl(src) ? src! : null;
  const showFallback = !safeSrc || failedSrc === safeSrc;

  if (showFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3B0B12] via-[#5A0815] to-[#26050B] text-amber-200/80 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-6 h-6 mb-1.5 text-[#C99A3A]" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">
          {fallbackLabel || alt || 'Image unavailable'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(safeSrc)}
      className={className}
    />
  );
};
