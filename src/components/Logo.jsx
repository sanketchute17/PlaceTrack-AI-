export default function Logo({ size = 'md', showText = true, className = '' }) {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-3xl'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* PLACE TRACK AI LOGO MARK: a location pin connected to an upward placement path */}
      <div className={`relative ${iconSizes[size]} flex items-center justify-center shrink-0`}>
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 rounded-2xl blur-sm opacity-60"></div>

        <div className="relative w-full h-full bg-[#111827] border border-white/15 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:6px_6px] opacity-20"></div>

          <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[68%] h-[68%] relative z-10 drop-shadow-[0_0_8px_rgba(96,165,250,0.75)]" aria-label="PlaceTrack AI logo">
            <defs>
              <linearGradient id="place_track_logo_stroke" x1="7" y1="33" x2="32" y2="6" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22D3EE" />
                <stop offset="0.55" stopColor="#60A5FA" />
                <stop offset="1" stopColor="#A78BFA" />
              </linearGradient>
              <linearGradient id="place_track_logo_fill" x1="11" y1="31" x2="29" y2="8" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0EA5E9" />
                <stop offset="1" stopColor="#6366F1" />
              </linearGradient>
            </defs>

            <path d="M8 31.5C12.5 27.5 14.5 24.5 17.5 21.5C20.5 18.5 22.5 18.5 25 15.5C27 13.1 28.5 10.5 31.5 7.5" stroke="url(#place_track_logo_stroke)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M25.5 7.5H31.5V13.5" stroke="url(#place_track_logo_stroke)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 10.5C6.8 10.5 4.5 13 4.5 16.1C4.5 20.4 10 25 10 25C10 25 15.5 20.4 15.5 16.1C15.5 13 13.2 10.5 10 10.5Z" fill="url(#place_track_logo_fill)" stroke="#E0F2FE" strokeWidth="1.2" />
            <circle cx="10" cy="16" r="2.1" fill="#F8FAFC" />
            <circle cx="8" cy="31.5" r="2" fill="#22D3EE" />
            <circle cx="17.5" cy="21.5" r="2" fill="#60A5FA" />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-black text-white tracking-tight ${textSizes[size]}`}>
            Place<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400">Track</span>
          </span>
          <span className="px-1.5 py-0.5 bg-blue-500/10 border border-blue-400/30 text-blue-300 font-extrabold text-[10px] rounded uppercase tracking-wider shadow-sm">
            AI
          </span>
        </div>
      )}
    </div>
  );
}
