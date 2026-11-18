"use client";

import { useEffect, useRef } from "react";

export default function AboutVideoBackground() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.4;
    }
  }, []);

  return (
    <>
      <div
        className="absolute inset-0 motion-bg"
        style={{
          background: `
            radial-gradient(circle at 15% 25%, rgba(226,34,39,0.20), transparent 30%),
            radial-gradient(circle at 85% 15%, rgba(199,8,12,0.18), transparent 30%),
            radial-gradient(circle at 78% 85%, rgba(85,96,110,0.14), transparent 32%),
            linear-gradient(135deg, #08080a 0%, #222831 52%, #440101 100%)
          `,
        }}
      />

      <div className="absolute inset-0 overflow-hidden">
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

        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-[#08080a]" />
      </div>

      <div
        className="absolute left-[8%] top-[18%] h-72 w-72 rounded-full blur-3xl motion-bg"
        style={{ backgroundColor: "rgba(226,34,39,0.18)" }}
      />

      <div
        className="absolute right-[10%] top-[8%] h-80 w-80 rounded-full blur-3xl motion-bg"
        style={{ backgroundColor: "rgba(199,8,12,0.16)" }}
      />
    </>
  );
}