'use client';

import { useState } from 'react';
import Image from 'next/image';

const GOLD = '#C9973A';
const GOLD_LIGHT = '#E8B84B';

type ChurchLogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
};

/** Logo officiel ÉPUC Nkoabang avec repli discret si l’image manque. */
export default function ChurchLogo({ size = 40, className = '', priority = false }: ChurchLogoProps) {
  const [err, setErr] = useState(false);

  if (err) {
    return (
      <div
        className={`rounded-full flex items-center justify-center flex-shrink-0 font-heading font-bold text-[#1C1917] ${className}`}
        style={{
          width: size,
          height: size,
          fontSize: size * 0.28,
          background: `linear-gradient(135deg,${GOLD},${GOLD_LIGHT})`,
        }}
        aria-hidden
      >
        É
      </div>
    );
  }

  return (
    <Image
      src="/yaounde-church-logo.png"
      alt="ÉPUC Nkoabang"
      width={size}
      height={size}
      className={`flex-shrink-0 object-cover ${className || 'rounded-full'}`}
      onError={() => setErr(true)}
      priority={priority}
    />
  );
}
