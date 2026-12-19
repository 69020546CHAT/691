import { useState } from 'react';
import { PawPrint } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, alt, className = '' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-white text-neutral-600 p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <PawPrint className="w-8 h-8 mb-2 opacity-50" strokeWidth={1.4} aria-hidden="true" />
        <span className="text-[12.224px] text-center opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`grayscale ${className}`}
    />
  );
}
