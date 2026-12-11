"use client";

import { useEffect, useRef } from "react";

export default function AboutVideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = 0.4;
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: "var(--theme-hero-bg-alt)",
        }}
      />
      <video
        ref={videoRef}
        src="/videos/about-motion.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="theme-ambient-video h-full w-full object-cover opacity-30 mix-blend-screen"
      />
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--theme-scrim-overlay)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/92 via-[#222831]/60 to-[#6C0102]/78" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#08080a]" />
      <div className="motion-bg absolute -left-24 top-16 h-64 w-64 rounded-full bg-[rgba(226,34,39,0.18)] blur-3xl" />
      <div className="motion-bg absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-[rgba(199,8,12,0.16)] blur-3xl" />
    </div>
  );
}