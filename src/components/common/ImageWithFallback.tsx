import React, { useEffect, useState } from 'react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentColor?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Anatomical Visual',
  accentColor = '#FF1744',
}) => {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setErrored(false);
    setLoaded(false);
  }, [src]);

  if (!src || errored) {
    return (
      <div
        className="w-full h-full min-h-[200px] flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 35%, ${accentColor}22, transparent 70%)`,
        }}
      >
        <div
          className="w-10 h-10 rounded-xl border flex items-center justify-center mb-3"
          style={{ borderColor: accentColor, color: accentColor }}
        >
          <span className="font-mono text-xs font-bold">3D</span>
        </div>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{fallbackTitle}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setErrored(true)}
      className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-80'}`}
    />
  );
};
