import React from 'react';

interface DragonLogoProps {
  className?: string;
  size?: number;
  style?: React.CSSProperties;
}

export const DragonLogo: React.FC<DragonLogoProps> = ({ className = 'w-6 h-6', size, style }) => {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ ...(size ? { width: size, height: size } : {}), ...style }}
    >
      <defs>
        {/* Dynamic Theme Dragon Flame Gradient */}
        <linearGradient id="dragonFlame" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--theme-secondary, #EF4444)" />
          <stop offset="45%" stopColor="var(--theme-primary, #F97316)" />
          <stop offset="100%" stopColor="var(--theme-tertiary, #FBBF24)" />
        </linearGradient>

        {/* Dragon Eye Fire Glow */}
        <linearGradient id="dragonEye" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="var(--theme-primary, #F59E0B)" />
        </linearGradient>

        {/* Shadow / Depth */}
        <linearGradient id="dragonDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--theme-secondary, #C2410C)" />
          <stop offset="100%" stopColor="#1E0A0A" />
        </linearGradient>
      </defs>

      {/* Main Horns (Sweeping Outward and Upward) */}
      {/* Left Outer Horn */}
      <path
        d="M17 10 C14 5, 8 2, 4 3 C 6 8, 9 11, 13 13 Z"
        fill="url(#dragonFlame)"
      />
      {/* Right Outer Horn */}
      <path
        d="M19 10 C22 5, 28 2, 32 3 C 30 8, 27 11, 23 13 Z"
        fill="url(#dragonFlame)"
      />

      {/* Inner Forehead Crest & Spikes */}
      <path
        d="M18 3 L20.5 8 L18 10 L15.5 8 Z"
        fill="url(#dragonFlame)"
      />
      {/* Horn Highlights */}
      <path
        d="M6 4.5 C9 8, 12 10.5, 14 11.5"
        stroke="#FEF08A"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M30 4.5 C27 8, 24 10.5, 22 11.5"
        stroke="#FEF08A"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Cheek Spikes / Dragon Frills */}
      {/* Left Cheek Spike */}
      <path
        d="M11 14.5 L3.5 16.5 L8.5 19.5 L11 18 Z"
        fill="url(#dragonFlame)"
      />
      {/* Right Cheek Spike */}
      <path
        d="M25 14.5 L32.5 16.5 L27.5 19.5 L25 18 Z"
        fill="url(#dragonFlame)"
      />

      {/* Lower Jaw Frills */}
      <path
        d="M12 21 L5 24 L10.5 25.5 L12.5 23.5 Z"
        fill="url(#dragonDark)"
      />
      <path
        d="M24 21 L31 24 L25.5 25.5 L23.5 23.5 Z"
        fill="url(#dragonDark)"
      />

      {/* Forehead Armor Plate */}
      <polygon
        points="18,9 22,14 18,17 14,14"
        fill="url(#dragonFlame)"
      />

      {/* Dragon Brow Ridge */}
      <path
        d="M10 15.5 L14 15 L18 17 L22 15 L26 15.5 L23 17 L18 18.5 L13 17 Z"
        fill="url(#dragonDark)"
      />

      {/* Fierce Glowing Amber Eyes */}
      {/* Left Eye */}
      <polygon
        points="11.5,15.8 15.5,16.5 12.8,18"
        fill="url(#dragonEye)"
        filter="drop-shadow(0 0 2px #F59E0B)"
      />
      {/* Right Eye */}
      <polygon
        points="24.5,15.8 20.5,16.5 23.2,18"
        fill="url(#dragonEye)"
        filter="drop-shadow(0 0 2px #F59E0B)"
      />

      {/* Snout Bridge & Nose */}
      <path
        d="M15 17.5 L21 17.5 L19.5 23.5 L18 25 L16.5 23.5 Z"
        fill="url(#dragonFlame)"
      />

      {/* Nostrils */}
      <ellipse cx="16.5" cy="23.2" rx="0.7" ry="1.2" transform="rotate(-15 16.5 23.2)" fill="#450A0A" />
      <ellipse cx="19.5" cy="23.2" rx="0.7" ry="1.2" transform="rotate(15 19.5 23.2)" fill="#450A0A" />

      {/* Fierce Upper Fangs */}
      <polygon points="15.2,24 16,26.5 16.8,24" fill="#FFFBEB" />
      <polygon points="19.2,24 20,26.5 20.8,24" fill="#FFFBEB" />
      <polygon points="17.4,24.5 18,27 18.6,24.5" fill="#FFFBEB" />

      {/* Lower Jaw & Chin Horn */}
      <path
        d="M13.5 23.5 L15 28 L18 31 L21 28 L22.5 23.5 L20 25.5 L18 27 L16 25.5 Z"
        fill="url(#dragonFlame)"
      />

      {/* Chin Spike Accent */}
      <polygon
        points="18,27.5 19.5,30 18,32.5 16.5,30"
        fill="url(#dragonDark)"
      />
    </svg>
  );
};

export default DragonLogo;
