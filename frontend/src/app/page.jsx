'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sticker data with initial positioning, rotations, drifting classes, and halo glow colors
  const stickers = [
    {
      id: 1,
      name: 'Visa Sticker',
      src: '/images/stickers/sticker1.png',
      className: 'top-[12%] left-[10%] w-[180px] md:w-[220px]',
      driftClass: 'sticker-drift-1',
      glowClass: 'glow-visa',
      style: { transform: 'rotate(-10deg)' },
    },
    {
      id: 2,
      name: 'Stablecoin Tag',
      src: '/images/stickers/sticker2.png',
      className: 'top-[8%] right-[12%] w-[120px] md:w-[150px]',
      driftClass: 'sticker-drift-2',
      glowClass: 'glow-pink',
      style: { transform: 'rotate(15deg)' },
    },
    {
      id: 3,
      name: 'Butterfly / Keycard',
      src: '/images/stickers/sticker3.png',
      className: 'top-[42%] left-[6%] w-[130px] md:w-[160px]',
      driftClass: 'sticker-drift-3',
      glowClass: 'glow-blue',
      style: { transform: 'rotate(-25deg)' },
    },
    {
      id: 4,
      name: 'Look! Uglycash',
      src: '/images/stickers/sticker4.png',
      className: 'top-[22%] right-[28%] w-[110px] md:w-[130px]',
      driftClass: 'sticker-drift-4',
      glowClass: 'glow-green',
      style: { transform: 'rotate(8deg)' },
    },
    {
      id: 5,
      name: 'Star Sticker',
      src: '/images/stickers/sticker5.png',
      className: 'bottom-[12%] left-[14%] w-[170px] md:w-[200px]',
      driftClass: 'sticker-drift-5',
      glowClass: 'glow-orange',
      style: { transform: 'rotate(12deg)' },
    },
    {
      id: 6,
      name: 'Yellow Ticket',
      src: '/images/stickers/sticker6.png',
      className: 'bottom-[10%] right-[10%] w-[160px] md:w-[185px]',
      driftClass: 'sticker-drift-6',
      glowClass: 'glow-yellow',
      style: { transform: 'rotate(-8deg)' },
    },
  ];

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    alert(`RetroLoaded Demo Login Attempt:\nEmail: ${email}\n(Backend logic bypassed as requested!)`);
    setIsModalOpen(false);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden flex flex-col items-center justify-between py-12 px-6">
      
      {/* 1. Clouds Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/bg_clouds.png"
          alt="Clouds Background"
          fill
          priority
          className="object-cover object-center scale-105 select-none pointer-events-none"
        />
        {/* Soft color overlays for depth and a premium look */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-300/10 via-transparent to-pink-300/10 pointer-events-none" />
      </div>

      {/* 2. Top Left Corner: Brand Badge with Logo and Name "RetroLoaded" */}
      <header className="absolute top-6 left-6 z-20 flex items-center">
        <div className="glass-panel px-4 py-2 rounded-2xl flex items-center gap-3 border border-white/50 shadow-lg select-none">
          <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-white/40">
            <Image
              src="/images/logo.png"
              alt="RetroLoaded Logo"
              fill
              className="object-contain"
            />
          </div>
          <span className="text-retroBlack font-display font-extrabold text-xl tracking-tight uppercase">
            RetroLoaded
          </span>
        </div>
      </header>

      {/* 3. Floating Interactive Stickers */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {stickers.map((sticker) => (
          <div
            key={sticker.id}
            className={`absolute ${sticker.className} sticker-container pointer-events-auto`}
          >
            {/* Hover halo glowing plate */}
            <div className={`halo-plate ${sticker.glowClass}`} />
            
            {/* The sticker itself with slow drift & hover wiggle effects */}
            <div className={`relative aspect-square sticker-drift-${sticker.id} sticker-interactive`}>
              <Image
                src={sticker.src}
                alt={sticker.name}
                fill
                priority
                sizes="(max-width: 768px) 150px, 250px"
                className="object-contain select-none pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.15)]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* 4. Center Typography: Huge Premium Impact Header */}
      <div className="flex-1 flex flex-col items-center justify-center z-10 select-none text-center">
        <h1 className="text-retroBlack font-display font-black text-5xl md:text-8xl tracking-tight uppercase leading-[0.9] max-w-2xl drop-shadow-[0_2px_8px_rgba(255,255,255,0.4)]">
          YOUR CLOSET<br />
          <span className="text-retroBlack font-light italic">WON'T DO</span><br />
          THIS
        </h1>
      </div>

      {/* 5. Bottom Center: Premium "Ready to Thrift" Button */}
      <div className="z-20 w-full flex justify-center pb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-thrift bg-retroBlack text-white hover:bg-neutral-900 px-10 py-5 rounded-full font-display font-bold text-lg tracking-wide shadow-2xl flex items-center gap-3 border border-white/10"
        >
          <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          READY TO THRIFT
          <ArrowRight className="w-5 h-5 text-neutral-400" />
        </button>
      </div>

      {/* 6. Glossy Glassmorphic Login Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur Overlay */}
          <div 
            className="absolute inset-0 bg-neutral-900/40 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal content plate */}
          <div className="relative w-full max-w-md glass-panel rounded-3xl p-8 border border-white/60 shadow-2xl z-10 flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header / Close button */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="relative w-6 h-6 rounded bg-neutral-900/10 overflow-hidden">
                  <Image
                    src="/images/logo.png"
                    alt="Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-display font-bold text-sm uppercase tracking-wide">RetroLoaded</span>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-retroBlack/5 hover:bg-retroBlack/10 transition-colors"
              >
                <X className="w-4 h-4 text-retroBlack" />
              </button>
            </div>

            {/* Typography */}
            <div>
              <h2 className="text-3xl font-display font-black text-retroBlack leading-none">SIGN UP TO THRIFT</h2>
              <p className="text-sm text-neutral-600 mt-2 font-medium">Join the premium vintage drifting marketplace.</p>
            </div>

            {/* Login form */}
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              
              {/* Email field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-white/40 bg-white/40 focus:bg-white/80 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 transition-all font-medium text-sm outline-none"
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center pl-1">
                  <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Password</label>
                  <a href="#" className="text-xs font-bold text-neutral-500 hover:text-retroBlack transition-colors">Forgot?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-white/40 bg-white/40 focus:bg-white/80 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 transition-all font-medium text-sm outline-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-retroBlack hover:bg-neutral-900 text-white py-4 rounded-2xl font-display font-bold text-sm tracking-wider shadow-lg transition-transform active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
              >
                LOG IN & START DRIFTING
              </button>
            </form>

            <div className="relative flex items-center justify-center my-1 select-none">
              <div className="absolute w-full h-[1px] bg-white/30" />
              <span className="relative px-3 bg-transparent text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Or continue with</span>
            </div>

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => alert('OAuth Google Clicked (Demo)')}
                className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/50 bg-white/20 hover:bg-white/50 transition-colors font-bold text-xs tracking-wider"
              >
                {/* SVG for Google logo */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.137 4.114-3.23 0-5.85-2.619-5.85-5.85s2.62-5.85 5.85-5.85c1.47 0 2.81.55 3.84 1.45l3.05-3.05C18.96 3.33 15.83 2.1 12.24 2.1c-5.91 0-10.7 4.79-10.7 10.7s4.79 10.7 10.7 10.7c6.12 0 11.05-4.8 11.05-11.05 0-.6-.05-1.19-.15-1.765H12.24z"/>
                </svg>
                GOOGLE
              </button>
              <button 
                onClick={() => alert('OAuth Apple Clicked (Demo)')}
                className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/50 bg-white/20 hover:bg-white/50 transition-colors font-bold text-xs tracking-wider"
              >
                {/* SVG for Apple logo */}
                <svg className="w-4 h-4 fill-retroBlack" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.22.67-2.94 1.51-.63.73-1.18 1.87-1.03 2.98 1.12.09 2.27-.57 2.98-1.43z"/>
                </svg>
                APPLE
              </button>
            </div>

            {/* Sign Up Redirect link */}
            <p className="text-center text-xs font-bold text-neutral-500 mt-2 select-none">
              NEW TO RETROLOADED?{' '}
              <a href="#" onClick={() => alert('Sign Up Form (Demo)')} className="text-retroBlack hover:underline">CREATE ACCOUNT</a>
            </p>

          </div>
        </div>
      )}

    </main>
  );
}
