"use client";

import Image from "next/image";

type BrandLogoProps = {
  alt?: string;
  sizes: string;
  priority?: boolean;
  alignLeftOnDesktop?: boolean;
  className?: string;
};

export default function BrandLogo({
  alt = "Mengistu logo",
  sizes,
  priority = false,
  alignLeftOnDesktop = false,
  className = "p-1 drop-shadow-[0_0_14px_rgba(226,34,39,0.75)]",
}: BrandLogoProps) {
  return (
    <>
      <Image
        src="/images/mengistu-logo-big.png"
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={`brand-logo-original object-contain ${
          alignLeftOnDesktop ? "object-center md:object-left" : "object-center"
        } ${className}`}
      />
      <span
        role="img"
        aria-label={alt}
        className={`brand-logo-masked theme-brand-mask absolute inset-1 ${
          alignLeftOnDesktop ? "theme-brand-mask--left" : ""
        }`}
      />
    </>
  );
}
