import React, { useState, useEffect } from 'react';

interface LogoINSNProps {
  variant?: 'full' | 'compact' | 'print' | 'icon';
  className?: string;
  logoSize?: 'sm' | 'md' | 'lg';
}

export function LogoINSN({ variant = 'full', className = '', logoSize = 'md' }: LogoINSNProps) {
  const [customLogo, setCustomLogo] = useState<string | null>(null);

  useEffect(() => {
    const loadLogo = () => {
      try {
        const stored = localStorage.getItem('insn_custom_logo');
        if (stored && stored.startsWith('data:image/')) {
          setCustomLogo(stored);
        } else {
          setCustomLogo(null);
        }
      } catch (err) {
        console.warn('No se pudo leer el logotipo personalizado de localStorage:', err);
      }
    };

    loadLogo();

    // Listen for custom branding update events or localStorage updates
    window.addEventListener('storage', loadLogo);
    window.addEventListener('insn-brand-updated', loadLogo);

    return () => {
      window.removeEventListener('storage', loadLogo);
      window.removeEventListener('insn-brand-updated', loadLogo);
    };
  }, []);

  // Size dimensions for the logo graphic
  const sizes = {
    sm: { width: 120, height: 48, iconWidth: 40, iconHeight: 36 },
    md: { width: 220, height: 80, iconWidth: 64, iconHeight: 56 },
    lg: { width: 340, height: 120, iconWidth: 96, iconHeight: 84 },
  };

  const dim = sizes[logoSize];

  // Colors based on the colorful pediatric palette of INSN
  const colors = {
    blue: '#1E3A8A',    // Deep slate blue
    purple: '#7C3AED',  // Violet/purple
    magenta: '#EC4899', // Pink magenta
    green: '#10B981',   // Emerald green
    yellow: '#F59E0B',  // Warm amber yellow
    orange: '#EF4444',  // Coral orange
  };

  // SVGPatients face component path & vector letters
  const renderLogoGraphic = (isPrint: boolean) => {
    return (
      <svg
        viewBox="0 0 320 180"
        className={`select-none ${variant === 'icon' ? 'w-full h-full' : 'h-full'}`}
        style={{ contentVisibility: 'auto' }}
      >
        <g id="insn-brand-logo">
          {/* 1. CHIBI SMILEY BOY HEAD (Top Left, over the first letter 'i') */}
          <g id="child-head" transform="translate(10, 5)">
            {/* Hair back fill */}
            <path
              d="M 37 42 C 20 42, 10 32, 10 24 C 10 12, 24 5, 42 5 C 60 5, 74 12, 74 24 C 74 32, 64 42, 47 42"
              fill={isPrint ? "#f8fafc" : "#ffffff"}
            />
            {/* Skin head fill */}
            <ellipse cx="42" cy="28"/>
            <path
              d="M 22 26 C 22 36, 31 43, 42 43 C 53 43, 62 36, 62 26 C 62 21, 53 18, 42 18 C 31 18, 22 21, 22 26"
              fill="#fff"
              stroke="#000000"
              strokeWidth="3.2"
            />
            {/* Black hair cap/peaks with kids playful look */}
            <path
              d="M 12 21 
                 C 10 14, 18 5, 28 4 
                 C 34 3, 38 7, 42 4 
                 C 46 7, 50 3, 56 4 
                 C 66 5, 74 14, 72 21 
                 C 71 23, 68 22, 67 19 
                 C 63 10, 50 12, 42 16 
                 C 34 12, 21 10, 17 19 
                 C 16 22, 13 23, 12 21 Z"
              fill="#1e293b"
            />
            {/* Little ears */}
            <circle cx="21" cy="27" r="3.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            <circle cx="63" cy="27" r="3.5" fill="#fff" stroke="#000" strokeWidth="2.5" />
            {/* Dotted happy eyes */}
            <circle cx="33" cy="27" r="3.2" fill="#000000" />
            <circle cx="51" cy="27" r="3.2" fill="#000000" />
            {/* Rosy cheeks (Only in colored variant) */}
            {!isPrint && (
              <>
                <ellipse cx="27" cy="32" rx="3.5" ry="2" fill="#fecdd3" />
                <ellipse cx="57" cy="32" rx="3.5" ry="2" fill="#fecdd3" />
              </>
            )}
            {/* Smile path */}
            <path
              d="M 37 33 Q 42 38, 47 33"
              fill="none"
              stroke="#000000"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>

          {/* 2. SPECIFIC PUZZLE-COLORED "insn" LETTERS */}
          {/* Outer stroke shadow for pediatric playful overlap */}
          <g id="letters-group" stroke="#ffffff" strokeWidth="5" strokeLinejoin="miter">
            {/* i letter (with the head above it serving as the dot) */}
            <path
              d="M 23 75 L 23 150 C 23 162, 35 170, 52 170 C 69 170, 81 162, 81 150 L 81 85 Z"
              fill={isPrint ? "none" : colors.yellow}
              stroke={isPrint ? "#0b0f19" : "#ffffff"}
              strokeWidth={isPrint ? "4.5" : "5"}
            />
            <path
              d="M 23 105 L 23 150 C 23 160, 31 164, 45 164 Z"
              fill={isPrint ? "none" : colors.blue}
              display={isPrint ? "none" : "block"}
            />
            <path
              d="M 50 164 C 65 164, 81 158, 81 140 L 81 100 Z"
              fill={isPrint ? "none" : colors.magenta}
              display={isPrint ? "none" : "block"}
            />

            {/* n letter */}
            <path
              d="M 95 170 L 95 85 L 145 85 C 165 85, 175 98, 175 120 L 175 170"
              fill="none"
              stroke={isPrint ? "#0b0f19" : colors.purple}
              strokeWidth="28"
              strokeLinecap="square"
            />
            {/* Colored puzzle pieces of N */}
            {!isPrint && (
              <>
                <path d="M 95 170 L 95 120 L 115 120 L 115 170 Z" fill={colors.green} stroke="none" />
                <path d="M 155 170 L 175 170 L 175 110 L 155 110 Z" fill={colors.blue} stroke="none" />
                <path d="M 115 85 L 155 85 L 155 115 L 115 115 Z" fill={colors.yellow} stroke="none" />
              </>
            )}

            {/* s letter */}
            <path
              d="M 195 160 C 195 175, 235 175, 245 160 C 255 145, 195 140, 195 115 C 195 90, 235 85, 245 100"
              fill="none"
              stroke={isPrint ? "#0b0f19" : colors.green}
              strokeWidth="26"
              strokeLinecap="round"
            />
            {/* Color accent of S */}
            {!isPrint && (
              <path
                d="M 215 140 Q 230 140, 245 155"
                fill="none"
                stroke={colors.magenta}
                strokeWidth="26"
                strokeLinecap="round"
              />
            )}

            {/* second n letter */}
            <path
              d="M 260 170 L 260 85 L 310 85 C 330 85, 340 98, 340 120 L 340 170"
              fill="none"
              stroke={isPrint ? "#0b0f19" : colors.blue}
              strokeWidth="28"
              strokeLinecap="square"
            />
            {!isPrint && (
              <>
                <path d="M 260 170 L 260 120 L 280 120 L 280 170 Z" fill={colors.magenta} stroke="none" />
                <path d="M 320 170 L 340 170 L 340 110 L 320 110 Z" fill={colors.purple} stroke="none" />
                <path d="M 280 85 L 320 85 L 320 115 L 280 115 Z" fill={colors.green} stroke="none" />
              </>
            )}
          </g>
        </g>
      </svg>
    );
  };

  if (customLogo) {
    if (variant === 'icon') {
      return (
        <div className={`flex items-center justify-center shrink-0 ${className}`}>
          <img
            src={customLogo}
            alt="INSN Sede Breña Logo"
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }

    if (variant === 'print') {
      return (
        <div className={`flex items-center gap-3.5 ${className}`}>
          <div style={{ width: `${dim.iconWidth}px`, height: `${dim.iconHeight}px` }} className="shrink-0 flex items-center justify-center">
            <img
              src={customLogo}
              alt="INSN Sede Breña Logo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <span className="text-[12px] sm:text-[14px] font-sans font-black tracking-widest text-slate-800 uppercase block leading-tight">
              Instituto Nacional de Salud del Niño
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded uppercase tracking-wide">
                Sede Breña
              </span>
              <span className="text-[9px] sm:text-[10px] font-sans font-medium text-slate-500 italic block">
                "Líder de la Pediatría Peruana"
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`flex items-center transition-all duration-300 ${className} ${variant === 'compact' ? 'gap-2' : 'gap-4'}`}>
        {/* Render custom logo */}
        <div 
          style={{ width: `${dim.iconWidth}px`, height: `${dim.iconHeight}px` }} 
          className="shrink-0 flex items-center justify-center hover:scale-105 transition-transform duration-250 cursor-pointer"
          aria-hidden="true"
        >
          <img
            src={customLogo}
            alt="INSN Sede Breña Logo"
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Corporate texts with Sede Breña specifically prominent */}
        <div className="flex flex-col select-none">
          {variant !== 'compact' ? (
            <>
              <span className="text-slate-900 font-black tracking-tight text-[13px] sm:text-[14px] uppercase font-display leading-tight">
                Instituto Nacional
              </span>
              <span className="text-slate-800 font-extrabold tracking-tight text-[11px] sm:text-[12px] uppercase leading-tight">
                de Salud del Niño
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-gradient-to-r from-hospital-blue to-hospital-purple text-white rounded-md tracking-wider uppercase shadow-xs">
                  Sede Breña
                </span>
                <span className="text-[9px] text-slate-400 font-bold tracking-tight">Est. 1929</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-900 font-extrabold tracking-tight text-base font-display">INSN</span>
                <span className="px-1.5 py-0.2 text-[8px] font-extrabold bg-hospital-blue/15 text-hospital-blue rounded-md uppercase tracking-wide">
                  Breña
                </span>
              </div>
              <span className="text-[9px] text-slate-400 font-bold tracking-tight uppercase leading-none mt-1">Salud Infantil</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <div className={`flex items-center justify-center shrink-0 ${className}`}>
        {renderLogoGraphic(false)}
      </div>
    );
  }

  if (variant === 'print') {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        <div style={{ width: `${dim.iconWidth}px`, height: `${dim.iconHeight}px` }} className="shrink-0">
          {renderLogoGraphic(true)}
        </div>
        <div>
          <span className="text-[12px] sm:text-[14px] font-sans font-black tracking-widest text-slate-800 uppercase block leading-tight">
            Instituto Nacional de Salud del Niño
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded uppercase tracking-wide">
              Sede Breña
            </span>
            <span className="text-[9px] sm:text-[10px] font-sans font-medium text-slate-500 italic block">
              "Líder de la Pediatría Peruana"
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center transition-all duration-300 ${className} ${variant === 'compact' ? 'gap-2' : 'gap-4'}`}>
      {/* Dynamic vector logo */}
      <div 
        style={{ width: `${dim.iconWidth}px`, height: `${dim.iconHeight}px` }} 
        className="shrink-0 hover:scale-105 transition-transform duration-250 cursor-pointer"
        aria-hidden="true"
      >
        {renderLogoGraphic(false)}
      </div>

      {/* Corporate texts with Sede Breña specifically prominent */}
      <div className="flex flex-col select-none">
        {variant !== 'compact' ? (
          <>
            <span className="text-slate-900 font-black tracking-tight text-[13px] sm:text-[14px] uppercase font-display leading-tight">
              Instituto Nacional
            </span>
            <span className="text-slate-800 font-extrabold tracking-tight text-[11px] sm:text-[12px] uppercase leading-tight">
              de Salud del Niño
            </span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-gradient-to-r from-hospital-blue to-hospital-purple text-white rounded-md tracking-wider uppercase shadow-xs">
                Sede Breña
              </span>
              <span className="text-[9px] text-slate-400 font-bold tracking-tight">Est. 1929</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-900 font-extrabold tracking-tight text-base font-display">INSN</span>
              <span className="px-1.5 py-0.2 text-[8px] font-extrabold bg-hospital-blue/15 text-hospital-blue rounded-md uppercase tracking-wide">
                Breña
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-bold tracking-tight uppercase leading-none mt-1">Salud Infantil</span>
          </>
        )}
      </div>
    </div>
  );
}
