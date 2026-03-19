import React from 'react';

export default function AnimatedBackground() {
  return (
    <>
      <div className="fixed inset-0 z-[-2] bg-slate-950/80"></div>
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-[-1] opacity-60 mix-blend-overlay"
      >
        <source src="/assets/bg-video.mp4" type="video/mp4" />
        {/* Fallback pattern gradiente animado por CSS si el video falla */}
      </video>
      <div className="fixed inset-0 z-[-1] bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-[100px]"></div>
    </>
  );
}
