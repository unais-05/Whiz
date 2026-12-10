import { motion } from 'motion/react';

type WhisperBackgroundProps = {
  theme?: 'dark' | 'light';
};

const WHISPER_TOKENS = [
  { char: 'p', delay: 0, yOffset: -18, xEnd: 210, size: 'text-xl', rot: -12 },
  { char: 's', delay: 0.55, yOffset: 10, xEnd: 240, size: 'text-2xl', rot: 8 },
  { char: 's', delay: 1.1, yOffset: -28, xEnd: 260, size: 'text-lg', rot: -6 },
  { char: 't', delay: 1.6, yOffset: 22, xEnd: 225, size: 'text-xl', rot: 14 },
  { char: 'shh', delay: 2.2, yOffset: -8, xEnd: 280, size: 'text-2xl', rot: -8 },
  { char: 'a9f2', delay: 2.85, yOffset: 18, xEnd: 255, size: 'text-sm', rot: 10 },
  { char: 'whiz', delay: 3.5, yOffset: -24, xEnd: 270, size: 'text-lg', rot: -10 },
  { char: 'x7', delay: 4.1, yOffset: 6, xEnd: 230, size: 'text-base', rot: 15 },
];

export function WhisperBackground({ theme = 'dark' }: WhisperBackgroundProps) {
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <div className="relative h-full w-full">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className={`-bottom-10 -left-16 origin-bottom-left scale-75 sm:bottom-6 sm:left-6 sm:scale-100 absolute ${
            isLight ? 'opacity-10 sm:opacity-20' : 'opacity-15 sm:opacity-25'
          }`}
        >
          <svg
            width="360"
            height="280"
            viewBox="0 0 360 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-[230px] w-[300px] sm:h-[280px] sm:w-[360px]"
          >
            <defs>
              <radialGradient id="lipGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF4D00" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FF4D00" stopOpacity="0" />
              </radialGradient>
              <linearGradient
                id="upperLip"
                x1="80"
                y1="95"
                x2="210"
                y2="145"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FF6B2B" />
                <stop offset="55%" stopColor="#FF4D00" />
                <stop offset="100%" stopColor="#B83200" />
              </linearGradient>
              <linearGradient
                id="lowerLip"
                x1="90"
                y1="138"
                x2="205"
                y2="180"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FF5A14" />
                <stop offset="65%" stopColor="#D93B00" />
                <stop offset="100%" stopColor="#8F2500" />
              </linearGradient>
            </defs>

            <circle cx="155" cy="135" r="110" fill="url(#lipGlow)" />

            <motion.g
              animate={{ scaleY: [1, 1.03, 0.98, 1] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '155px 135px' }}
            >
              <path
                d="M92 132 C108 112, 128 103, 145 113 C151 116, 157 116, 163 113 C180 103, 200 112, 218 131 C195 136, 174 128, 155 131 C136 128, 115 136, 92 132 Z"
                fill="url(#upperLip)"
              />
              <path
                d="M126 116 C136 112, 145 114, 150 117"
                stroke="#FFD0BA"
                strokeOpacity="0.45"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M104 134 C132 131, 178 131, 206 134 C182 145, 128 145, 104 134 Z"
                fill={isLight ? '#2B1610' : '#0D0C0B'}
              />
              <path
                d="M95 134 C122 141, 188 141, 215 134 C198 164, 176 172, 155 172 C134 172, 112 164, 95 134 Z"
                fill="url(#lowerLip)"
              />
              <path
                d="M132 155 C146 161, 168 160, 182 153"
                stroke="#FFD8C7"
                strokeOpacity="0.5"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Hand covering left side of mouth */}
            <motion.g
              animate={{ x: [0, -2, 0], rotate: [0, -1, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '95px 190px' }}
            >
              <path
                d="M44 275 L56 175 C58 162, 66 142, 76 112 C80 100, 92 103, 90 116 L84 148 L95 104 C99 91, 112 95, 109 109 L100 152 L112 118 C116 107, 127 111, 124 123 L112 168 C110 179, 105 192, 98 205 L82 275 Z"
                fill={isLight ? '#E6E2D8' : '#1D1C1A'}
                stroke={isLight ? '#C7C2B6' : '#3A3732'}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M107 109 L99 148 M122 123 L112 164"
                stroke="#FF4D00"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </motion.g>
          </svg>

          <div className="pointer-events-none absolute top-[115px] left-[195px]">
            {WHISPER_TOKENS.map((item, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.6, rotate: 0 }}
                animate={{
                  opacity: [0, 0.85, 0.55, 0],
                  x: [0, item.xEnd * 0.45, item.xEnd],
                  y: [0, item.yOffset, item.yOffset * 1.9 - 28],
                  scale: [0.65, 1.05, 0.9],
                  rotate: [0, item.rot, item.rot * 1.5],
                }}
                transition={{
                  duration: 4.8,
                  delay: item.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className={`font-hand absolute font-bold tracking-wide ${
                  isLight ? 'text-[#FF4D00]' : 'text-[#FF6B2B]'
                } ${item.size}`}
              >
                {item.char}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
