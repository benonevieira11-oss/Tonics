import React from 'react';
import {
  EyeAccessoryItem,
  HeadAccessoryItem,
} from '../data/avatarCatalog';

export const EyeAccessorySvg: React.FC<{
  item: EyeAccessoryItem;
  className?: string;
}> = ({ item, className = 'w-full h-full' }) => {
  const { shapeIndex, frameColor, lensColor, accentColor, lensOpacity, glow } = item;
  const uid = item.id;
  const glowStyle = glow ? { filter: `drop-shadow(0 0 4px ${accentColor})` } : undefined;

  const renderShape = () => {
    switch (shapeIndex) {
      case 0: // Aviador
        return (
          <>
            <path d="M12,18 Q28,15 44,21 L42,35 Q30,43 15,34 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <path d="M56,21 Q72,15 88,18 L85,34 Q70,43 58,35 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <line x1="42" y1="18" x2="58" y2="18" stroke={frameColor} strokeWidth="2.4" />
            <line x1="44" y1="22" x2="56" y2="22" stroke={frameColor} strokeWidth="2.2" />
          </>
        );
      case 1: // Wayfarer
        return (
          <>
            <path d="M11,17 L44,19 L40,35 Q26,38 14,33 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M56,19 L89,17 L86,33 Q74,38 60,35 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="44" y="19" width="12" height="3.5" rx="1.5" fill={frameColor} />
          </>
        );
      case 2: // Redondo
        return (
          <>
            <circle cx="28" cy="27" r="13.5" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <circle cx="72" cy="27" r="13.5" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <path d="M41.5,25 Q50,21 58.5,25" fill="none" stroke={frameColor} strokeWidth="2.6" />
          </>
        );
      case 3: // Gatinho
        return (
          <>
            <path d="M9,14 Q28,17 44,23 Q40,36 25,36 Q13,34 9,14 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <path d="M91,14 Q72,17 56,23 Q60,36 75,36 Q87,34 91,14 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <line x1="44" y1="23" x2="56" y2="23" stroke={frameColor} strokeWidth="2.4" />
            <circle cx="13" cy="17" r="1.8" fill={accentColor} />
            <circle cx="87" cy="17" r="1.8" fill={accentColor} />
          </>
        );
      case 4: // Hexagonal
        return (
          <>
            <polygon points="16,18 39,18 44,27 39,36 16,36 11,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <polygon points="61,18 84,18 89,27 84,36 61,36 56,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <line x1="43" y1="24" x2="57" y2="24" stroke={frameColor} strokeWidth="2.5" />
          </>
        );
      case 5: // Quadrado Oversized
        return (
          <>
            <rect x="11" y="15" width="34" height="23" rx="4" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3.4" />
            <rect x="55" y="15" width="34" height="23" rx="4" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3.4" />
            <line x1="45" y1="22" x2="55" y2="22" stroke={frameColor} strokeWidth="3.4" />
          </>
        );
      case 6: // Meia-Armação
        return (
          <>
            <rect x="13" y="18" width="31" height="17" rx="4" fill={lensColor} fillOpacity={Math.min(0.42, lensOpacity)} />
            <rect x="56" y="18" width="31" height="17" rx="4" fill={lensColor} fillOpacity={Math.min(0.42, lensOpacity)} />
            <path d="M12,21 Q28,16 44,21" fill="none" stroke={frameColor} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M56,21 Q72,16 88,21" fill="none" stroke={frameColor} strokeWidth="3.8" strokeLinecap="round" />
            <line x1="44" y1="21" x2="56" y2="21" stroke={accentColor} strokeWidth="2" />
          </>
        );
      case 7: // Monóculo
        return (
          <>
            <circle cx="71" cy="27" r="14" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3" />
            <circle cx="71" cy="27" r="11" fill="none" stroke={accentColor} strokeWidth="1" strokeDasharray="3 2" />
            <path d="M85,29 Q92,38 89,47" fill="none" stroke={accentColor} strokeWidth="1.8" strokeDasharray="2 2" />
          </>
        );
      case 8: // Coroa Imperial
        return (
          <>
            <circle cx="28" cy="28" r="12.5" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <circle cx="72" cy="28" r="12.5" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <polygon points="20,16 24,10 28,14 32,10 36,16" fill={accentColor} stroke={frameColor} strokeWidth="1.2" />
            <polygon points="64,16 68,10 72,14 76,10 80,16" fill={accentColor} stroke={frameColor} strokeWidth="1.2" />
            <line x1="40.5" y1="27" x2="59.5" y2="27" stroke={frameColor} strokeWidth="2.4" />
          </>
        );
      case 9: // Diamante
        return (
          <>
            <polygon points="28,13 44,27 28,39 12,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <polygon points="72,13 88,27 72,39 56,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <line x1="44" y1="27" x2="56" y2="27" stroke={accentColor} strokeWidth="2.4" />
            <circle cx="22" cy="22" r="1.7" fill="#ffffff" />
            <circle cx="66" cy="22" r="1.7" fill="#ffffff" />
          </>
        );
      case 10: // Pince-Nez Vintage
        return (
          <>
            <ellipse cx="28" cy="27" rx="13" ry="10" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <ellipse cx="72" cy="27" rx="13" ry="10" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <path d="M41,26 Q50,15 59,26" fill="none" stroke={accentColor} strokeWidth="2.4" />
          </>
        );
      case 11: // Visor Ciclope Tático
        return (
          <>
            <path d="M9,17 L91,17 L86,34 Q50,38 14,34 Z" fill={lensColor} fillOpacity={Math.max(0.65, lensOpacity)} stroke={frameColor} strokeWidth="3" strokeLinejoin="round" />
            <line x1="16" y1="24" x2="84" y2="24" stroke={accentColor} strokeWidth="2" strokeOpacity="0.85" />
          </>
        );
      case 12: // Escudo Holográfico VR
        return (
          <>
            <rect x="8" y="15" width="84" height="22" rx="7" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="3" />
            <polyline points="15,21 15,18 22,18" fill="none" stroke={accentColor} strokeWidth="1.8" />
            <polyline points="85,31 85,34 78,34" fill="none" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="28" cy="26" r="5" fill="none" stroke={accentColor} strokeWidth="1.4" strokeDasharray="3 2" />
            <circle cx="72" cy="26" r="5" fill="none" stroke={accentColor} strokeWidth="1.4" strokeDasharray="3 2" />
          </>
        );
      case 13: // Scouter Tático
        return (
          <>
            <polygon points="53,16 90,18 88,36 55,34" fill={lensColor} fillOpacity={Math.max(0.6, lensOpacity)} stroke={frameColor} strokeWidth="2.8" />
            <rect x="88" y="17" width="6" height="14" rx="2" fill={frameColor} />
            <line x1="60" y1="25" x2="82" y2="25" stroke={accentColor} strokeWidth="1.4" />
            <circle cx="71" cy="25" r="4" fill="none" stroke={accentColor} strokeWidth="1.4" />
          </>
        );
      case 14: // Matriz Binária
        return (
          <>
            <rect x="11" y="17" width="33" height="19" rx="5" fill={lensColor} fillOpacity={Math.max(0.65, lensOpacity)} stroke={frameColor} strokeWidth="2.8" />
            <rect x="56" y="17" width="33" height="19" rx="5" fill={lensColor} fillOpacity={Math.max(0.65, lensOpacity)} stroke={frameColor} strokeWidth="2.8" />
            <line x1="44" y1="24" x2="56" y2="24" stroke={frameColor} strokeWidth="2.8" />
            <line x1="15" y1="22" x2="40" y2="22" stroke={accentColor} strokeWidth="1.3" strokeDasharray="3 2" />
            <line x1="60" y1="22" x2="85" y2="22" stroke={accentColor} strokeWidth="1.3" strokeDasharray="3 2" />
            <line x1="15" y1="29" x2="40" y2="29" stroke={accentColor} strokeWidth="1.3" strokeDasharray="2 3" />
            <line x1="60" y1="29" x2="85" y2="29" stroke={accentColor} strokeWidth="1.3" strokeDasharray="2 3" />
          </>
        );
      case 15: // Viseira Dupla Laser
        return (
          <>
            <path d="M8,18 L46,21 L44,33 L12,35 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <path d="M92,18 L54,21 L56,33 L88,35 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <line x1="13" y1="26" x2="87" y2="26" stroke={accentColor} strokeWidth="2.4" />
          </>
        );
      case 16: // Viseira Asa Futurista
        return (
          <>
            <polygon points="4,13 46,22 42,35 12,31" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <polygon points="96,13 54,22 58,35 88,31" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.8" />
            <line x1="46" y1="23" x2="54" y2="23" stroke={accentColor} strokeWidth="3" />
          </>
        );
      case 17: // Íris Estelar
        return (
          <>
            <circle cx="28" cy="27" r="7.5" fill={lensColor} fillOpacity="0.55" stroke={accentColor} strokeWidth="2" />
            <circle cx="72" cy="27" r="7.5" fill={lensColor} fillOpacity="0.55" stroke={accentColor} strokeWidth="2" />
            <path d="M28,20 L29.8,25.2 L35,27 L29.8,28.8 L28,34 L26.2,28.8 L21,27 L26.2,25.2 Z" fill="#ffffff" />
            <path d="M72,20 L73.8,25.2 L79,27 L73.8,28.8 L72,34 L70.2,28.8 L65,27 L70.2,25.2 Z" fill="#ffffff" />
          </>
        );
      case 18: // Íris Chama Reluzente
        return (
          <>
            <circle cx="28" cy="27" r="8.5" fill={lensColor} fillOpacity="0.45" stroke={frameColor} strokeWidth="2.2" />
            <circle cx="72" cy="27" r="8.5" fill={lensColor} fillOpacity="0.45" stroke={frameColor} strokeWidth="2.2" />
            <path d="M18,24 Q12,16 21,19" fill="none" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M82,24 Q88,16 79,19" fill="none" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="28" cy="27" r="3" fill={accentColor} />
            <circle cx="72" cy="27" r="3" fill={accentColor} />
          </>
        );
      case 19: // Íris Felina Vertical
        return (
          <>
            <circle cx="28" cy="27" r="7.5" fill={lensColor} fillOpacity="0.6" stroke={frameColor} strokeWidth="2" />
            <circle cx="72" cy="27" r="7.5" fill={lensColor} fillOpacity="0.6" stroke={frameColor} strokeWidth="2" />
            <ellipse cx="28" cy="27" rx="1.8" ry="6.2" fill="#09090b" />
            <ellipse cx="72" cy="27" rx="1.8" ry="6.2" fill="#09090b" />
          </>
        );
      case 20: // Íris Espiral
        return (
          <>
            <circle cx="28" cy="27" r="8.5" fill={lensColor} fillOpacity="0.35" stroke={frameColor} strokeWidth="2" />
            <circle cx="28" cy="27" r="4.8" fill="none" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="28" cy="27" r="1.8" fill={accentColor} />
            <circle cx="72" cy="27" r="8.5" fill={lensColor} fillOpacity="0.35" stroke={frameColor} strokeWidth="2" />
            <circle cx="72" cy="27" r="4.8" fill="none" stroke={accentColor} strokeWidth="1.8" />
            <circle cx="72" cy="27" r="1.8" fill={accentColor} />
          </>
        );
      case 21: // Íris Prisma
        return (
          <>
            <circle cx="28" cy="27" r="8.2" fill={lensColor} fillOpacity="0.48" stroke={accentColor} strokeWidth="2.4" />
            <circle cx="72" cy="27" r="8.2" fill={lensColor} fillOpacity="0.48" stroke={accentColor} strokeWidth="2.4" />
            <circle cx="28" cy="27" r="3.6" fill="#ffffff" fillOpacity="0.85" />
            <circle cx="72" cy="27" r="3.6" fill="#ffffff" fillOpacity="0.85" />
          </>
        );
      case 22: // Estrela K-Pop
        return (
          <>
            <polygon points="28,12 32.5,21 42,22 35,29 37,38 28,33 19,38 21,29 14,22 23.5,21" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.4" />
            <polygon points="72,12 76.5,21 86,22 79,29 81,38 72,33 63,38 65,29 58,22 67.5,21" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.4" />
            <line x1="40" y1="24" x2="60" y2="24" stroke={frameColor} strokeWidth="2.4" />
          </>
        );
      case 23: // Coração Neon
        return (
          <>
            <path d="M28,37 C17,30 13,22 18,17 C22,14 27,17 28,20 C29,17 34,14 38,17 C43,22 39,30 28,37 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <path d="M72,37 C61,30 57,22 62,17 C66,14 71,17 72,20 C73,17 78,14 82,17 C87,22 83,30 72,37 Z" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.6" />
            <line x1="40" y1="22" x2="60" y2="22" stroke={frameColor} strokeWidth="2.2" />
          </>
        );
      case 24: // Pixel MLG
        return (
          <>
            <rect x="8" y="18" width="84" height="5" fill={frameColor} />
            <rect x="13" y="23" width="30" height="10" fill={lensColor} stroke={frameColor} strokeWidth="2" />
            <rect x="57" y="23" width="30" height="10" fill={lensColor} stroke={frameColor} strokeWidth="2" />
            <rect x="17" y="25" width="4" height="4" fill="#ffffff" />
            <rect x="61" y="25" width="4" height="4" fill="#ffffff" />
          </>
        );
      case 25: // Raio Relâmpago
        return (
          <>
            <polygon points="10,20 42,15 36,25 44,28 16,38 22,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="90,20 58,15 64,25 56,28 84,38 78,27" fill={lensColor} fillOpacity={lensOpacity} stroke={frameColor} strokeWidth="2.4" strokeLinejoin="round" />
            <line x1="42" y1="23" x2="58" y2="23" stroke={accentColor} strokeWidth="2.4" />
          </>
        );
      default: // Máscara Baile Veneziano
        return (
          <>
            <path d="M8,22 Q25,11 50,20 Q75,11 92,22 Q90,37 68,36 Q55,34 50,28 Q45,34 32,36 Q10,37 8,22 Z" fill={frameColor} fillOpacity="0.88" stroke={accentColor} strokeWidth="2" />
            <ellipse cx="28" cy="25" rx="9" ry="5.5" fill={lensColor} fillOpacity="0.25" stroke={accentColor} strokeWidth="1.5" />
            <ellipse cx="72" cy="25" rx="9" ry="5.5" fill={lensColor} fillOpacity="0.25" stroke={accentColor} strokeWidth="1.5" />
          </>
        );
    }
  };

  return (
    <svg
      key={uid}
      viewBox="0 0 100 50"
      className={`${className} animate-accessory-float animate-accessory-shimmer`}
      style={glowStyle}
      aria-hidden="true"
    >
      {renderShape()}
    </svg>
  );
};

export const HeadAccessorySvg: React.FC<{
  item: HeadAccessoryItem;
  className?: string;
}> = ({ item, className = 'w-full h-full' }) => {
  if (item.kind === 'none') return null;
  const { kind, primaryColor, accentColor } = item;

  return (
    <svg
      viewBox="0 0 100 60"
      className={`${className} animate-accessory-float animate-accessory-shimmer`}
      style={{ filter: `drop-shadow(0 0 10px ${accentColor})` }}
      aria-hidden="true"
    >
      {kind === 'crown' && (
        <>
          <polygon
            points="22,48 25,18 39,34 50,12 61,34 75,18 78,48"
            fill={primaryColor}
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="21" y="45" width="58" height="7" rx="3" fill={primaryColor} stroke={accentColor} strokeWidth="2" />
          <circle cx="50" cy="28" r="3.5" fill={accentColor} />
          <circle cx="34" cy="37" r="2.5" fill="#ffffff" />
          <circle cx="66" cy="37" r="2.5" fill="#ffffff" />
        </>
      )}
      {kind === 'headphones' && (
        <>
          <path d="M16,52 C16,14 84,14 84,52" fill="none" stroke={primaryColor} strokeWidth="7" strokeLinecap="round" />
          <path d="M19,50 C19,17 81,17 81,50" fill="none" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          <rect x="9" y="38" width="12" height="19" rx="5" fill={primaryColor} stroke={accentColor} strokeWidth="2.4" />
          <rect x="79" y="38" width="12" height="19" rx="5" fill={primaryColor} stroke={accentColor} strokeWidth="2.4" />
        </>
      )}
      {kind === 'cap' && (
        <>
          <path d="M20,44 C20,18 80,18 80,44 Z" fill={primaryColor} stroke={accentColor} strokeWidth="2.4" />
          <path d="M18,43 Q58,36 92,47 Q70,51 22,45 Z" fill={accentColor} />
          <circle cx="50" cy="29" r="4" fill={accentColor} />
        </>
      )}
      {kind === 'beret' && (
        <>
          <ellipse cx="48" cy="34" rx="32" ry="15" transform="rotate(-8 48 34)" fill={primaryColor} stroke={accentColor} strokeWidth="2.2" />
          <line x1="48" y1="18" x2="51" y2="12" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {kind === 'halo' && (
        <ellipse
          cx="50"
          cy="24"
          rx="32"
          ry="8"
          fill="none"
          stroke={primaryColor}
          strokeWidth="5"
          style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
        />
      )}
      {kind === 'cat_ears' && (
        <>
          <path d="M22,46 C22,30 78,30 78,46" fill="none" stroke={primaryColor} strokeWidth="4" />
          <polygon points="22,44 26,14 42,35" fill={primaryColor} stroke={accentColor} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="78,44 74,14 58,35" fill={primaryColor} stroke={accentColor} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="26,41 28,22 38,36" fill={accentColor} />
          <polygon points="74,41 72,22 62,36" fill={accentColor} />
        </>
      )}
      {kind === 'visor_band' && (
        <>
          <path d="M18,38 Q50,31 82,38 L82,49 Q50,42 18,49 Z" fill={primaryColor} stroke={accentColor} strokeWidth="2" />
          <rect x="40" y="36" width="20" height="9" rx="2" fill={accentColor} />
        </>
      )}
      {kind === 'wizard' && (
        <>
          <polygon points="26,44 52,6 74,44" fill={primaryColor} stroke={accentColor} strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="50" cy="45" rx="38" ry="8" fill={primaryColor} stroke={accentColor} strokeWidth="2.2" />
          <circle cx="50" cy="28" r="3" fill={accentColor} />
        </>
      )}
    </svg>
  );
};
