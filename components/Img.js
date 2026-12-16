'use client';
import { useState } from 'react';
import { optimize } from '@/lib/utils';

export default function Img({ src, alt = '', w = 800, className = '', style, loading = 'lazy', ...rest }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return <div className={`img-ph ${className}`} style={style} aria-hidden={!alt || undefined} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={optimize(src, w)}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setErrored(true)}
      className={`img-fade ${loaded ? 'is-loaded' : ''} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
}
