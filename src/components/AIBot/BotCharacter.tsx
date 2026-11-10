import React from 'react';
import { motion } from 'motion/react';
import { BotPointerState } from './useBotAnimation';

export interface BotCharacterProps {
  /** Pointer tracking state (eye offset, lean, tilt) */
  pointer: BotPointerState;
  /** Whether the bot is currently blinking */
  isBlinking: boolean;
  /** Whether the user is hovering the bot */
  isHovered: boolean;
  /** Whether the bot was just clicked */
  isClicking: boolean;
  /** Whether the AI assistant is currently thinking/processing */
  isThinking: boolean;
  /** Whether the bot is actively speaking via Text-to-Speech */
  isSpeaking?: boolean;
  /** Whether the bot is actively listening to user voice via microphone */
  isListening?: boolean;
  /** Whether the bot is pointing left toward an active input or clicked option */
  isPointingLeft?: boolean;
  /** Whether the bot is pointing right toward a clicked option */
  isPointingRight?: boolean;
  /** Whether the user prefers reduced motion */
  prefersReducedMotion?: boolean;
  /** Size variant or pixel dimension */
  size?: 'sm' | 'md' | 'lg';
  /** Optional custom primary body color (default: '#84CC16' lime-green from reference) */
  primaryColor?: string;
  /** Optional custom highlight color (default: '#ECFCCB') */
  highlightColor?: string;
  /** Optional custom deep shadow color (default: '#3F6212') */
  shadowColor?: string;
  /** Animation speed multiplier (default: 1) */
  animationSpeed?: number;
}

export const BotCharacter: React.FC<BotCharacterProps> = ({
  pointer,
  isBlinking,
  isHovered,
  isClicking,
  isThinking,
  isSpeaking = false,
  isListening = false,
  isPointingLeft = false,
  isPointingRight = false,
  prefersReducedMotion = false,
  size = 'lg',
  primaryColor = '#84CC16',
  highlightColor = '#ECFCCB',
  shadowColor = '#3F6212',
  animationSpeed = 1,
}) => {
  const dimensions =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'md'
        ? 'w-12 h-12'
        : 'w-16 h-16 sm:w-[74px] sm:h-[74px]';

  const floatDuration = 3.2 / Math.max(0.4, animationSpeed);

  // Compute interactive transforms
  const bodyScale = isClicking ? 0.9 : isListening ? 1.09 : isHovered ? 1.08 : 1;
  const bodyRotate = prefersReducedMotion
    ? 0
    : isClicking
      ? -8
      : isHovered
        ? pointer.tiltDeg + 4
        : pointer.tiltDeg;

  return (
    <motion.div
      className={`relative select-none flex items-center justify-center ${dimensions}`}
      animate={
        prefersReducedMotion
          ? { scale: bodyScale }
          : {
              y: isThinking || isSpeaking ? [0, -6, 0] : [0, -5, 0],
              x: pointer.leanX,
              rotate: bodyRotate,
              scale: bodyScale,
            }
      }
      transition={{
        y: {
          duration: isThinking || isSpeaking ? 0.85 : floatDuration,
          repeat: Infinity,
          ease: 'easeInOut',
        },
        x: { type: 'spring', stiffness: 190, damping: 18 },
        rotate: { type: 'spring', stiffness: 180, damping: 16 },
        scale: { type: 'spring', stiffness: 320, damping: 18 },
      }}
    >
      {/* Subtle Ambient Radial Glow Behind Character (matches reference soft green halo) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 rounded-full"
        animate={
          prefersReducedMotion
            ? {}
            : {
                scale:
                  isThinking || isListening || isSpeaking
                    ? [1, 1.28, 1]
                    : isHovered
                      ? 1.16
                      : [0.96, 1.06, 0.96],
                opacity:
                  isThinking || isListening || isSpeaking
                    ? [0.6, 0.9, 0.6]
                    : isHovered
                      ? 0.65
                      : 0.42,
              }
        }
        transition={{
          duration: isThinking || isListening || isSpeaking ? 0.95 : 2.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          background: isListening
            ? 'radial-gradient(circle, rgba(56, 189, 248, 0.65) 0%, rgba(163, 230, 53, 0.35) 55%, rgba(132, 204, 22, 0) 78%)'
            : `radial-gradient(circle, rgba(163, 230, 53, 0.55) 0%, rgba(132, 204, 22, 0.22) 55%, rgba(132, 204, 22, 0) 78%)`,
          filter: 'blur(6px)',
        }}
      />

      {/* Active Voice Listening Sonic Pulse Ring */}
      {isListening && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#38BDF8]"
          animate={{ scale: [0.95, 1.38], opacity: [0.85, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {/* High-Resolution Custom SVG Character Recreating Reference Video/Image */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible drop-shadow-[0_8px_16px_rgba(63,98,18,0.28)]"
        aria-hidden="true"
      >
        <defs>
          {/* 3D Spherical Body Gradient (Upper-left bright specular -> vibrant lime -> deep olive base) */}
          <radialGradient
            id="botBodyGrad"
            cx="36%"
            cy="30%"
            r="68%"
            fx="32%"
            fy="26%"
          >
            <stop offset="0%" stopColor={highlightColor} />
            <stop offset="28%" stopColor="#BEF264" />
            <stop offset="68%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={shadowColor} />
          </radialGradient>

          {/* Stubby Arm 3D Gradient */}
          <radialGradient id="botArmGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#D9F99D" />
            <stop offset="65%" stopColor={primaryColor} />
            <stop offset="100%" stopColor="#4D7C0F" />
          </radialGradient>

          {/* Antenna Bulb Glow Gradient */}
          <radialGradient id="botAntennaTipGrad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#D9F99D" />
            <stop offset="100%" stopColor={primaryColor} />
          </radialGradient>

          {/* Soft Ground Contact Shadow */}
          <radialGradient id="botFloorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(20, 26, 8, 0.36)" />
            <stop offset="100%" stopColor="rgba(20, 26, 8, 0)" />
          </radialGradient>
        </defs>

        {/* Ground Shadow Ellipse */}
        <ellipse cx="50" cy="91" rx="20" ry="4.2" fill="url(#botFloorShadow)" />

        {/* Single Top Antenna (curved stem + glowing orb tip, matching reference image) */}
        <motion.g
          style={{ transformOrigin: '51px 22px' }}
          animate={
            prefersReducedMotion
              ? {}
              : {
                  rotate:
                    isThinking || isListening || isSpeaking
                      ? [-10, 12, -10]
                      : isHovered
                        ? [0, 8, -4, 0]
                        : [-2, 3, -2],
                }
          }
          transition={{
            duration: isThinking || isListening || isSpeaking ? 0.55 : 2.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <path
            d="M 50 22 Q 53 13 57 9"
            stroke="#65A30D"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle
            cx="57.5"
            cy="8.5"
            r={isThinking || isListening || isSpeaking ? 4.8 : 3.8}
            fill={isListening ? '#38BDF8' : 'url(#botAntennaTipGrad)'}
          />
          {(isThinking || isListening || isSpeaking) && (
            <circle
              cx="57.5"
              cy="8.5"
              r="7.5"
              fill={
                isListening
                  ? 'rgba(56, 189, 248, 0.45)'
                  : 'rgba(217, 249, 157, 0.45)'
              }
            />
          )}
        </motion.g>

        {/* Left Stubby Arm (points left when user focuses an input or clicks an option to the left!) */}
        <motion.g
          style={{ transformOrigin: '25px 52px' }}
          animate={
            prefersReducedMotion
              ? {}
              : isPointingLeft || isHovered || isSpeaking
                ? {
                    rotate: [18, 28, 18],
                    x: -3,
                    y: -2,
                  }
                : {
                    rotate: [-6, 6, -6],
                    x: 0,
                    y: 0,
                  }
          }
          transition={{
            duration: isPointingLeft || isSpeaking ? 0.9 : 2.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ellipse
            cx="17"
            cy="51"
            rx="8.5"
            ry="5.2"
            transform="rotate(-22 17 51)"
            fill="url(#botArmGrad)"
          />
        </motion.g>

        {/* Right Stubby Arm (points right when the bot appears to the left of a clicked option) */}
        <motion.g
          style={{ transformOrigin: '75px 53px' }}
          animate={
            prefersReducedMotion
              ? {}
              : isPointingRight
                ? {
                    rotate: [-18, -28, -18],
                    x: 3,
                    y: -2,
                  }
                : isThinking || isSpeaking
                  ? { rotate: [-15, 15, -15], x: 0, y: 0 }
                  : { rotate: [6, -6, 6], x: 0, y: 0 }
          }
          transition={{
            duration: isPointingRight ? 1.1 : isThinking || isSpeaking ? 0.7 : 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ellipse
            cx="82"
            cy="53"
            rx="7.5"
            ry="5"
            transform="rotate(24 82 53)"
            fill="url(#botArmGrad)"
          />
        </motion.g>

        {/* Main Plump Rounded Lime-Green Orb Body */}
        <ellipse
          cx="50"
          cy="52"
          rx="28.5"
          ry="30.5"
          fill="url(#botBodyGrad)"
        />

        {/* Soft Upper-Left Specular Gloss Highlight */}
        <ellipse
          cx="39"
          cy="34"
          rx="11"
          ry="6.5"
          transform="rotate(-24 39 34)"
          fill="rgba(255, 255, 255, 0.34)"
        />

        {/* Interactive Cursor-Tracking Face Group (Eyes + Cute Center Mouth / Voice Equalizer) */}
        <g
          style={{
            transform: `translate3d(${pointer.eyeX}px, ${pointer.eyeY}px, 0)`,
            transition: 'transform 70ms linear',
          }}
        >
          {/* Left Eye */}
          <g
            style={{
              transformOrigin: '43px 47px',
              transform: isBlinking ? 'scaleY(0.12)' : 'scaleY(1)',
              transition: 'transform 85ms ease',
            }}
          >
            <ellipse
              cx="43"
              cy="47"
              rx="3.3"
              ry={isThinking ? 3.8 : 4.1}
              fill="#1A2E05"
            />
            {/* Eye Catchlight */}
            <circle cx="41.8" cy="45.3" r="1.25" fill="#FFFFFF" />
          </g>

          {/* Right Eye */}
          <g
            style={{
              transformOrigin: '57px 47px',
              transform: isBlinking ? 'scaleY(0.12)' : 'scaleY(1)',
              transition: 'transform 85ms ease',
            }}
          >
            <ellipse
              cx="57"
              cy="47"
              rx="3.3"
              ry={isThinking ? 3.8 : 4.1}
              fill="#1A2E05"
            />
            {/* Eye Catchlight */}
            <circle cx="55.8" cy="45.3" r="1.25" fill="#FFFFFF" />
          </g>

          {/* Cute Small Mouth / Speaking Equalizer / Listening Indicator */}
          {isSpeaking ? (
            <g>
              <motion.rect
                x="45.2"
                y="51.2"
                width="2"
                height="4.2"
                rx="1"
                fill="#1A2E05"
                animate={{ scaleY: [0.45, 1.35, 0.55] }}
                transition={{ duration: 0.28, repeat: Infinity }}
                style={{ transformOrigin: '46.2px 53.3px' }}
              />
              <motion.rect
                x="49"
                y="50.4"
                width="2.2"
                height="5.6"
                rx="1.1"
                fill="#1A2E05"
                animate={{ scaleY: [1.3, 0.4, 1.4] }}
                transition={{ duration: 0.24, repeat: Infinity }}
                style={{ transformOrigin: '50.1px 53.2px' }}
              />
              <motion.rect
                x="52.8"
                y="51.2"
                width="2"
                height="4.2"
                rx="1"
                fill="#1A2E05"
                animate={{ scaleY: [0.5, 1.25, 0.45] }}
                transition={{ duration: 0.3, repeat: Infinity }}
                style={{ transformOrigin: '53.8px 53.3px' }}
              />
            </g>
          ) : isListening ? (
            <motion.circle
              cx="50"
              cy="53"
              r="2.9"
              fill="#0284C7"
              animate={{ scale: [0.85, 1.3, 0.85] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          ) : isThinking ? (
            <motion.ellipse
              cx="50"
              cy="53"
              rx="2.3"
              ry="2.6"
              fill="#1A2E05"
              animate={{ scaleY: [0.8, 1.25, 0.8] }}
              transition={{ duration: 0.55, repeat: Infinity }}
            />
          ) : isHovered ? (
            <path
              d="M 47.2 52 Q 50 55.2 52.8 52"
              stroke="#1A2E05"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <ellipse cx="50" cy="52.4" rx="2.2" ry="1.45" fill="#1A2E05" />
          )}

          {/* Subtle Rosy Lime Cheek Glow on Hover or Speaking */}
          {(isHovered || isSpeaking) && (
            <>
              <ellipse
                cx="37.5"
                cy="51"
                rx="3.2"
                ry="1.8"
                fill="rgba(255, 255, 255, 0.28)"
              />
              <ellipse
                cx="62.5"
                cy="51"
                rx="3.2"
                ry="1.8"
                fill="rgba(255, 255, 255, 0.28)"
              />
            </>
          )}
        </g>
      </svg>
    </motion.div>
  );
};
