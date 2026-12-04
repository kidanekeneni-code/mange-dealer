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
          background:
            "radial-gradient(circle at 16% 14%, rgba(226, 34, 39, 0.20) 0%, transparent 46%), radial-gradient(circle at 86% 82%, rgba(199, 8, 12, 0.18) 0%, transparent 52%), radial-gradient(circle at 82% 22%, rgba(85, 96, 110, 0.14) 0%, transparent 48%), linear-gradient(135deg, #08080a 0%, #222831 52%, #440101 100%)",
        }}
      />
      <video
        ref={videoRef}
        src="/videos/about-motion.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="h-full w-full object-cover opacity-30 mix-blend-screen"
      />
      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/92 via-[#222831]/60 to-[#6C0102]/78" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#08080a]" />
      <div className="motion-bg absolute -left-24 top-16 h-64 w-64 rounded-full bg-[rgba(226,34,39,0.18)] blur-3xl" />
      <div className="motion-bg absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-[rgba(199,8,12,0.16)] blur-3xl" />
    </div>
  );
}