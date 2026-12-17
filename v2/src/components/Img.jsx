import { useState } from 'react';
import { img, srcSet } from '../lib/media';

export default function Img({ id, alt = '', sizes = '(max-width: 820px) 50vw, 25vw', eager = false, className = '', ...rest }) {
  const [ok, setOk] = useState(false);
  return (
    <img
      className={`pimg ${ok ? 'is-in' : ''} ${className}`}
      src={img(id)}
      srcSet={srcSet(id)}
      sizes={sizes}
      alt={alt}
      width="1000"
      height="1000"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onLoad={() => setOk(true)}
      draggable="false"
      {...rest}
    />
  );
}
