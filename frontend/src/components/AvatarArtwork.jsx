import React from 'react';

export const DEFAULT_AVATAR_CONFIG = {
  skinTone: '#f1c27d',
  hairStyle: 'short',
  hairColor: '#2c1b18',
  eyeStyle: 'normal',
  expression: 'smile',
  glasses: 'none',
  clothing: 'hoodie',
  clothingColor: '#4f46e5',
  accessory: 'none',
  bgColor: '#e0e7ff',
};

export default function AvatarArtwork({
  config,
  equippedCosmetics,
  username = 'S',
  className = 'w-10 h-10',
  rounded = 'rounded-xl',
}) {
  if (!config || !config.skinTone) {
    const initials = (username || 'S')
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <div
        className={`${className} ${rounded} bg-indigo-600 dark:bg-violet-600 text-white font-bold flex items-center justify-center shrink-0 select-none`}
      >
        {initials}
      </div>
    );
  }

  const c = { ...DEFAULT_AVATAR_CONFIG, ...config };
  const outfitId = equippedCosmetics?.outfit || null;
  const accId = equippedCosmetics?.avatarAccessory || null;

  const outfitColors = {
    outfit_midnight_hoodie: { primary: '#1e293b', secondary: '#6366f1' },
    outfit_autumn_sweater: { primary: '#c2410c', secondary: '#fed7aa' },
    outfit_sports_jersey: { primary: '#0284c7', secondary: '#f8fafc' },
    outfit_varsity: { primary: '#991b1b', secondary: '#fef3c7' },
    outfit_lab_coat: { primary: '#f8fafc', secondary: '#0ea5e9' },
    outfit_denim_jacket: { primary: '#1d4ed8', secondary: '#f1f5f9' },
    outfit_formal_blazer: { primary: '#312e81', secondary: '#f8fafc' },
    outfit_graduation_gown: { primary: '#0f172a', secondary: '#fbbf24' },
  };
  const bodyFill = outfitId && outfitColors[outfitId] ? outfitColors[outfitId].primary : c.clothingColor;

  return (
    <div className={`${className} ${rounded} overflow-hidden shrink-0 select-none border border-black/10 dark:border-white/10`}>
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Background */}
        <rect width="80" height="80" fill={c.bgColor} />

        {/* Hair Back (for long/bun/wavy) */}
        {c.hairStyle === 'wavy' && (
          <path d="M18 36C18 18 62 18 62 36V56H18V36Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'bun' && (
          <circle cx="40" cy="14" r="9" fill={c.hairColor} />
        )}
        {c.hairStyle === 'bob' && (
          <path d="M19 34C19 18 61 18 61 34V50H19V34Z" fill={c.hairColor} />
        )}

        {/* Clothing / Shoulders */}
        <path
          d="M14 80C16 62 28 56 40 56C52 56 64 62 66 80H14Z"
          fill={bodyFill}
        />
        {!outfitId && c.clothing === 'hoodie' && (
          <path d="M28 58Q40 66 52 58" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2.5" fill="none" />
        )}
        {!outfitId && c.clothing === 'jacket' && (
          <path d="M40 58V80M32 58L40 68L48 58" stroke="#0f172a" strokeOpacity="0.35" strokeWidth="2" fill="none" />
        )}
        {outfitId === 'outfit_varsity' && (
          <g>
            <path d="M18 80C20 65 26 60 31 58L29 80H18Z" fill="#fef3c7" />
            <path d="M62 80C60 65 54 60 49 58L51 80H62Z" fill="#fef3c7" />
            <line x1="40" y1="58" x2="40" y2="80" stroke="#fef3c7" strokeWidth="2" />
            <circle cx="33" cy="68" r="2.2" fill="#f59e0b" />
          </g>
        )}
        {outfitId === 'outfit_midnight_hoodie' && (
          <g>
            <path d="M27 58Q40 68 53 58" stroke="#a5b4fc" strokeWidth="2.5" fill="none" />
            <line x1="35" y1="64" x2="35" y2="74" stroke="#6366f1" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="45" y1="64" x2="45" y2="74" stroke="#6366f1" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}
        {outfitId === 'outfit_autumn_sweater' && (
          <g stroke="#fed7aa" strokeWidth="1.6" strokeOpacity="0.7">
            <path d="M29 58Q40 65 51 58" fill="none" strokeWidth="2.5" />
            <line x1="30" y1="66" x2="50" y2="66" strokeDasharray="3 3" />
            <line x1="25" y1="73" x2="55" y2="73" strokeDasharray="3 3" />
          </g>
        )}
        {outfitId === 'outfit_sports_jersey' && (
          <g>
            <path d="M31 57Q40 65 49 57" stroke="#facc15" strokeWidth="2.2" fill="none" />
            <rect x="35" y="66" width="10" height="8" rx="1.5" fill="#f8fafc" fillOpacity="0.9" />
            <line x1="40" y1="67" x2="40" y2="73" stroke="#0284c7" strokeWidth="2" />
          </g>
        )}
        {outfitId === 'outfit_lab_coat' && (
          <g>
            <polygon points="34,58 46,58 40,74" fill="#0ea5e9" />
            <line x1="40" y1="58" x2="40" y2="80" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="46" y="66" width="6" height="7" rx="1" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.8" />
          </g>
        )}
        {outfitId === 'outfit_denim_jacket' && (
          <g>
            <polygon points="34,58 46,58 40,76" fill="#f1f5f9" />
            <path d="M31 58L35 67M49 58L45 67" stroke="#fbbf24" strokeWidth="1.5" />
          </g>
        )}
        {outfitId === 'outfit_formal_blazer' && (
          <g>
            <polygon points="34,57 46,57 40,75" fill="#f8fafc" />
            <polygon points="38.5,60 41.5,60 42,73 40,76 38,73" fill="#e11d48" />
          </g>
        )}
        {outfitId === 'outfit_graduation_gown' && (
          <g>
            <path d="M32 57L36 80H31L27 59Z" fill="#fbbf24" />
            <path d="M48 57L44 80H49L53 59Z" fill="#fbbf24" />
          </g>
        )}

        {/* Neck */}
        <rect x="34" y="48" width="12" height="11" rx="4" fill={c.skinTone} />

        {/* Head */}
        <ellipse cx="40" cy="36" rx="16" ry="18" fill={c.skinTone} />

        {/* Hair Front */}
        {c.hairStyle === 'short' && (
          <path d="M24 33C24 20 56 20 56 33C52 26 28 26 24 33Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'spiky' && (
          <path d="M23 32L27 18L35 24L41 14L47 24L54 18L57 32C50 26 30 26 23 32Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'curly' && (
          <g fill={c.hairColor}>
            <circle cx="28" cy="24" r="7" />
            <circle cx="36" cy="20" r="8" />
            <circle cx="45" cy="20" r="8" />
            <circle cx="52" cy="25" r="7" />
          </g>
        )}
        {(c.hairStyle === 'wavy' || c.hairStyle === 'bob' || c.hairStyle === 'bun') && (
          <path d="M24 32C24 19 56 19 56 32C50 24 30 24 24 32Z" fill={c.hairColor} />
        )}

        {/* Eyes */}
        {c.eyeStyle === 'happy' ? (
          <g stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M31 36Q33.5 33 36 36" />
            <path d="M44 36Q46.5 33 49 36" />
          </g>
        ) : c.eyeStyle === 'wink' ? (
          <g>
            <circle cx="33.5" cy="36" r="2.2" fill="#1e293b" />
            <path d="M44 36Q46.5 33.5 49 36" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <g>
            <circle cx="33.5" cy="36" r="2.2" fill="#1e293b" />
            <circle cx="46.5" cy="36" r="2.2" fill="#1e293b" />
          </g>
        )}

        {/* Glasses */}
        {c.glasses === 'round' && (
          <g stroke="#1e293b" strokeWidth="1.6" fill="none">
            <circle cx="33.5" cy="36" r="5" />
            <circle cx="46.5" cy="36" r="5" />
            <line x1="38.5" y1="36" x2="41.5" y2="36" />
          </g>
        )}
        {c.glasses === 'square' && (
          <g stroke="#1e293b" strokeWidth="1.6" fill="none">
            <rect x="28" y="32" width="11" height="8" rx="2" />
            <rect x="41" y="32" width="11" height="8" rx="2" />
            <line x1="39" y1="36" x2="41" y2="36" />
          </g>
        )}
        {c.glasses === 'sunglasses' && (
          <g fill="#0f172a">
            <rect x="28" y="32" width="11" height="8" rx="2.5" />
            <rect x="41" y="32" width="11" height="8" rx="2.5" />
            <line x1="39" y1="35" x2="41" y2="35" stroke="#0f172a" strokeWidth="2" />
          </g>
        )}

        {/* Expression / Mouth */}
        {c.expression === 'grin' ? (
          <path d="M34 43Q40 49 46 43Z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.4" />
        ) : c.expression === 'calm' ? (
          <line x1="36" y1="44" x2="44" y2="44" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
        ) : (
          <path d="M35 43Q40 47.5 45 43" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        )}

        {/* Accessories (Store equipped overrides or customizer default) */}
        {(accId === 'acc_round_spectacles') && (
          <g stroke="#d97706" strokeWidth="1.8" fill="none">
            <circle cx="33.5" cy="36" r="5.3" />
            <circle cx="46.5" cy="36" r="5.3" />
            <line x1="38.8" y1="36" x2="41.2" y2="36" />
          </g>
        )}
        {(accId === 'acc_headphones' || (!accId && c.accessory === 'headphones')) && (
          <g>
            <path d="M22 36C22 18 58 18 58 36" stroke="#334155" strokeWidth="3" fill="none" />
            <rect x="19" y="32" width="5" height="10" rx="2.5" fill={accId ? '#7c3aed' : '#4f46e5'} />
            <rect x="56" y="32" width="5" height="10" rx="2.5" fill={accId ? '#7c3aed' : '#4f46e5'} />
          </g>
        )}
        {(accId === 'acc_baseball_cap' || (!accId && c.accessory === 'cap')) && (
          <g>
            <path d="M24 27C24 16 56 16 56 27H24Z" fill={accId ? '#2563eb' : '#dc2626'} />
            <rect x="24" y="25" width="38" height="4" rx="2" fill={accId ? '#1d4ed8' : '#b91c1c'} />
          </g>
        )}
        {accId === 'acc_cozy_beanie' && (
          <g>
            <path d="M24 27C24 14 56 14 56 27Z" fill="#059669" />
            <rect x="23" y="24" width="34" height="5" rx="2.5" fill="#047857" />
            <circle cx="40" cy="14" r="3.5" fill="#a7f3d0" />
          </g>
        )}
        {accId === 'acc_grad_cap' && (
          <g>
            <polygon points="40,9 60,17 40,25 20,17" fill="#1e293b" />
            <rect x="30" y="19" width="20" height="6" rx="1.5" fill="#0f172a" />
            <line x1="56" y1="18" x2="58" y2="28" stroke="#fbbf24" strokeWidth="1.8" />
            <circle cx="58" cy="29" r="2" fill="#fbbf24" />
          </g>
        )}
        {accId === 'acc_flower_crown' && (
          <g>
            <path d="M24 25Q40 20 56 25" stroke="#16a34a" strokeWidth="2.5" fill="none" />
            <circle cx="28" cy="24" r="3.2" fill="#f472b6" />
            <circle cx="36" cy="22" r="3.5" fill="#fb7185" />
            <circle cx="44" cy="22" r="3.5" fill="#f472b6" />
            <circle cx="52" cy="24" r="3.2" fill="#fbbf24" />
          </g>
        )}
        {!accId && c.accessory === 'headband' && (
          <rect x="24" y="25" width="32" height="4" rx="2" fill="#10b981" />
        )}
      </svg>
    </div>
  );
}
