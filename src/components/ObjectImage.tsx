import React, { useEffect, useState } from 'react';

interface ObjectImageProps {
  /** Image URL, or null when no asset exists for this object. */
  src: string | null;
  /** Rendered when src is null or the image fails to load (the old emoji/text). */
  fallback: React.ReactNode;
  /** Square display size in CSS px. */
  size: number;
  /** Class for the fallback wrapper's text size, matching the old emoji styling. */
  fallbackClassName?: string;
}

/**
 * Decorative object icon. alt is empty because every place that uses this
 * renders the Hebrew name as live text next to it, which is the accessible name.
 */
export const ObjectImage: React.FC<ObjectImageProps> = ({
  src,
  fallback,
  size,
  fallbackClassName = 'text-2xl',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span
        className={`${fallbackClassName} flex-shrink-0 inline-flex items-center justify-center`}
        style={{ minWidth: size, minHeight: size }}
      >
        {fallback}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      className="flex-shrink-0 object-contain select-none"
      style={{ width: size, height: size }}
    />
  );
};
