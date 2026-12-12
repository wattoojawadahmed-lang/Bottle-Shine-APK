import { useId } from 'react';
import { motion } from 'motion/react';
import type { BottleSkinId, EffectId, LiquidSwatch } from '../types/game';

interface Bottle3DProps {
  layers: number[]; // bottom to top
  capacity?: number;
  swatches: LiquidSwatch[];
  skin: BottleSkinId;
  effect: EffectId;
  isSelected?: boolean;
  isComplete?: boolean;
  isHintSource?: boolean;
  isHintTarget?: boolean;
  isInvalidShake?: boolean;
  pourTilt?: 'left' | 'right' | null;
  colorblindSymbols?: boolean;
  highGraphics?: boolean;
  compact?: boolean;
  onClick?: () => void;
  bottleIndex?: number;
}

function getBottleBodyPath(skin: BottleSkinId): string {
  switch (skin) {
    case 'fluted':
      // Classic silhouette with subtle waist
      return 'M 22 24 L 22 46 Q 22 54 18 62 L 18 176 Q 18 198 50 198 Q 82 198 82 176 L 82 62 Q 78 54 78 46 L 78 24 Z';
    case 'hex':
      // Faceted apothecary bevels
      return 'M 24 24 L 24 44 L 16 64 L 16 174 L 28 196 L 72 196 L 84 174 L 84 64 L 76 44 L 76 24 Z';
    case 'amphora':
      // Narrow neck widening smoothly into rounded vessel
      return 'M 26 24 L 26 48 Q 14 78 15 130 Q 16 196 50 196 Q 84 196 85 130 Q 86 78 74 48 L 74 24 Z';
    case 'diamond':
      // Tapered luxury decanter
      return 'M 24 24 L 24 44 L 14 96 L 26 194 L 74 194 L 86 96 L 76 44 L 76 24 Z';
    case 'crystal':
    default:
      // Sleek classic cylindrical glass bottle
      return 'M 22 24 L 22 48 Q 18 56 18 66 L 18 174 Q 18 197 50 197 Q 82 197 82 174 L 82 66 Q 82 56 78 48 L 78 24 Z';
  }
}

export function Bottle3D({
  layers,
  capacity = 4,
  swatches,
  skin,
  effect,
  isSelected = false,
  isComplete = false,
  isHintSource = false,
  isHintTarget = false,
  isInvalidShake = false,
  pourTilt = null,
  colorblindSymbols = false,
  highGraphics = true,
  compact = false,
  onClick,
  bottleIndex,
}: Bottle3DProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `bottle-clip-${uid}`;
  const glassGradId = `glass-grad-${uid}`;
  const bodyPath = getBottleBodyPath(skin);

  // Liquid chamber vertical geometry inside viewBox 0 0 100 212
  const chamberBottomY = 193;
  const chamberTopY = 58;
  const chamberHeight = chamberBottomY - chamberTopY; // 135
  const layerHeight = chamberHeight / capacity;

  const topSwatch =
    layers.length > 0 ? swatches[layers[layers.length - 1]] || swatches[0] : null;

  const tiltAngle = pourTilt === 'left' ? -24 : pourTilt === 'right' ? 24 : 0;
  const liftY = pourTilt ? -18 : isSelected ? -14 : 0;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`Bottle ${bottleIndex !== undefined ? bottleIndex + 1 : ''}${
        isComplete ? ', complete' : layers.length === 0 ? ', empty' : ''
      }`}
      animate={{
        y: liftY,
        rotate: tiltAngle,
        scale: isSelected ? 1.04 : 1,
      }}
      whileTap={onClick ? { scale: 0.96 } : undefined}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 26,
      }}
      className={`relative group flex flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 rounded-2xl cursor-pointer select-none ${
        compact ? 'w-[68px] h-[146px] sm:w-[78px] sm:h-[166px]' : 'w-[76px] h-[164px] sm:w-[88px] sm:h-[188px]'
      } ${isInvalidShake ? 'animate-shake' : ''}`}
      style={{
        transformOrigin: pourTilt ? '50% 25%' : '50% 80%',
      }}
    >
      {/* Ambient Aura for Selected, Hint, or Completed */}
      {(isSelected || isComplete || isHintSource || isHintTarget) && (
        <div
          className="absolute inset-x-1 bottom-2 top-5 rounded-3xl pointer-events-none transition-opacity duration-300"
          style={{
            background: isHintSource
              ? 'radial-gradient(circle, rgba(251,191,36,0.42) 0%, transparent 72%)'
              : isHintTarget
              ? 'radial-gradient(circle, rgba(52,211,153,0.42) 0%, transparent 72%)'
              : isComplete
              ? effect === 'gold_spark'
                ? 'radial-gradient(circle, rgba(251,191,36,0.38) 0%, transparent 74%)'
                : effect === 'frost'
                ? 'radial-gradient(circle, rgba(125,211,252,0.38) 0%, transparent 74%)'
                : `radial-gradient(circle, ${topSwatch?.glow || 'rgba(167,139,250,0.4)'} 0%, transparent 74%)`
              : 'radial-gradient(circle, rgba(167,139,250,0.42) 0%, transparent 72%)',
            filter: highGraphics ? 'blur(8px)' : undefined,
          }}
        />
      )}

      {/* Ground contact shadow */}
      <div
        className="absolute bottom-0.5 w-14 h-2.5 rounded-full bg-black/50 transition-all duration-200 pointer-events-none"
        style={{
          transform: isSelected ? 'scale(0.84)' : 'scale(1)',
          opacity: isSelected ? 0.32 : 0.6,
          filter: 'blur(3px)',
        }}
      />

      {/* Hint Tag */}
      {(isHintSource || isHintTarget) && (
        <div
          className={`absolute -top-3 z-20 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide shadow-md pointer-events-none ${
            isHintSource
              ? 'bg-amber-400 text-slate-950'
              : 'bg-emerald-400 text-slate-950'
          }`}
        >
          {isHintSource ? 'POUR' : 'HERE'}
        </div>
      )}

      <svg
        viewBox="0 0 100 212"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_14px_rgba(7,4,22,0.55)]"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={bodyPath} />
          </clipPath>

          <linearGradient id={glassGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="18%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="88%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.26)" />
          </linearGradient>

          {swatches.map((sw) => (
            <linearGradient
              key={sw.id}
              id={`liq-${uid}-${sw.id}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor={sw.base} stopOpacity="0.95" />
              <stop offset="32%" stopColor={sw.top} stopOpacity="0.96" />
              <stop offset="72%" stopColor={sw.base} stopOpacity="0.94" />
              <stop offset="100%" stopColor={sw.base} stopOpacity="0.88" />
            </linearGradient>
          ))}
        </defs>

        {/* Subtle frosted glass interior */}
        <path d={bodyPath} fill="rgba(255, 255, 255, 0.045)" />

        {/* Clipped Liquid Layers */}
        <g clipPath={`url(#${clipId})`}>
          {layers.map((colorId, idx) => {
            const swatch = swatches[colorId] || swatches[0];
            const yTop = chamberBottomY - (idx + 1) * layerHeight;
            const isTopLayer = idx === layers.length - 1;
            const prevSame = idx > 0 && layers[idx - 1] === colorId;

            return (
              <g key={`${idx}-${colorId}`}>
                {/* Main liquid body */}
                <rect
                  x="10"
                  y={yTop}
                  width="80"
                  height={layerHeight + (prevSame ? 2 : 0.8)}
                  fill={`url(#liq-${uid}-${swatch.id})`}
                />
                {/* Subtle seam highlight when two different colors meet */}
                {!prevSame && idx > 0 && (
                  <line
                    x1="14"
                    y1={yTop + layerHeight}
                    x2="86"
                    y2={yTop + layerHeight}
                    stroke="rgba(255,255,255,0.24)"
                    strokeWidth="1"
                  />
                )}
                {/* 3D Elliptical Meniscus on the very top layer */}
                {isTopLayer && (
                  <>
                    <ellipse
                      cx="50"
                      cy={yTop + 1}
                      rx="33"
                      ry="5"
                      fill={swatch.top}
                      opacity="0.9"
                    />
                    <ellipse
                      cx="50"
                      cy={yTop + 1}
                      rx="31"
                      ry="3.6"
                      fill="none"
                      stroke="rgba(255,255,255,0.58)"
                      strokeWidth="1.2"
                    />
                  </>
                )}
                {/* Colorblind accessibility geometric symbol */}
                {colorblindSymbols && (
                  <text
                    x="50"
                    y={yTop + layerHeight / 2 + 5}
                    textAnchor="middle"
                    fill="rgba(255,255,255,0.92)"
                    fontSize="13"
                    fontWeight="700"
                    style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
                  >
                    {swatch.symbol}
                  </text>
                )}
              </g>
            );
          })}

          {/* Rising Bubbles / Starlight particles inside liquid */}
          {highGraphics && layers.length > 0 && effect === 'bubbles' && (
            <g opacity="0.55">
              <circle cx="36" cy={chamberBottomY - 14} r="2.1" fill="white">
                <animate
                  attributeName="cy"
                  values={`${chamberBottomY - 8};${chamberBottomY - layers.length * layerHeight + 6}`}
                  dur="2.8s"
                  repeatCount="indefinite"
                />
                <animate attributeName="opacity" values="0;0.75;0" dur="2.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="62" cy={chamberBottomY - 24} r="1.5" fill="white">
                <animate
                  attributeName="cy"
                  values={`${chamberBottomY - 12};${chamberBottomY - layers.length * layerHeight + 8}`}
                  dur="3.4s"
                  begin="0.9s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0;0.65;0"
                  dur="3.4s"
                  begin="0.9s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          )}

          {/* Fluted skin vertical light ribs */}
          {skin === 'fluted' && (
            <g opacity="0.24">
              <line x1="34" y1="54" x2="34" y2="194" stroke="white" strokeWidth="1.2" />
              <line x1="50" y1="54" x2="50" y2="196" stroke="white" strokeWidth="1.2" />
              <line x1="66" y1="54" x2="66" y2="194" stroke="white" strokeWidth="1.2" />
            </g>
          )}

          {/* Thick Glass Base Refraction */}
          <path
            d="M 16 184 Q 50 202 84 184 L 84 202 L 16 202 Z"
            fill="rgba(255,255,255,0.16)"
          />

          {/* Cylindrical Glass Specular Highlight Strips */}
          <path
            d="M 24 58 Q 22 125 25 182"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 31 68 Q 30 124 32 174"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M 75 62 Q 77 125 74 180"
            fill="none"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>

        {/* Glass Body Overlay & Rim */}
        <path
          d={bodyPath}
          fill={`url(#${glassGradId})`}
          stroke={
            isHintSource
              ? 'rgba(251,191,36,0.95)'
              : isHintTarget
              ? 'rgba(52,211,153,0.95)'
              : isComplete
              ? effect === 'gold_spark'
                ? 'rgba(251,191,36,0.95)'
                : 'rgba(196,181,253,0.9)'
              : isSelected
              ? 'rgba(255,255,255,0.92)'
              : 'rgba(255,255,255,0.42)'
          }
          strokeWidth={isSelected || isHintSource || isHintTarget || isComplete ? '2.2' : '1.6'}
        />

        {/* 3D Flared Glass Neck Lip */}
        <rect
          x="18"
          y="19"
          width="64"
          height="7.5"
          rx="3.75"
          fill="rgba(255,255,255,0.16)"
          stroke="rgba(255,255,255,0.58)"
          strokeWidth="1.4"
        />
        <ellipse cx="50" cy="20.5" rx="26" ry="2" fill="rgba(255,255,255,0.22)" />

        {/* Completed Crystal Stopper / Cap */}
        {isComplete && (
          <g>
            <path
              d="M 30 20 L 33 7 Q 50 4 67 7 L 70 20 Z"
              fill={effect === 'gold_spark' ? 'rgba(251,191,36,0.88)' : 'rgba(216,180,254,0.88)'}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="1.4"
            />
            <ellipse cx="50" cy="7.5" rx="15" ry="2.2" fill="rgba(255,255,255,0.65)" />
          </g>
        )}

        {/* Starlight / Gold Sparkle accents */}
        {highGraphics && (isComplete || effect === 'starlight') && (
          <g fill={effect === 'gold_spark' ? '#FDE68A' : '#E0E7FF'}>
            <path d="M 85 42 L 87 47 L 92 49 L 87 51 L 85 56 L 83 51 L 78 49 L 83 47 Z" opacity="0.85">
              <animate attributeName="opacity" values="0.25;0.95;0.25" dur="2.1s" repeatCount="indefinite" />
            </path>
            <path d="M 14 78 L 15.5 81.5 L 19 83 L 15.5 84.5 L 14 88 L 12.5 84.5 L 9 83 L 12.5 81.5 Z" opacity="0.7">
              <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.6s" repeatCount="indefinite" />
            </path>
          </g>
        )}
      </svg>
    </motion.button>
  );
}
