import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, ArrowRight } from 'lucide-react';
import { ANIMATIONS } from '../styles/designSystem';

export interface DialogueOverlayProps {
  variant?: 'monologue' | 'dialogue';
  text: string;
  onDismiss?: () => void;
  // Monologue-specific
  hintText?: string;
  durationMs?: number;
  // Dialogue-specific
  speakerName?: string;
  speakerAlign?: 'left' | 'center' | 'right';
  locationTag?: string;
  isTyping?: boolean;
  onAdvance?: () => void;
  onRewind?: () => void;
  canRewind?: boolean;
  advanceActionText?: string;
  /** When true, renders in normal document flow instead of position: absolute bottom-0 */
  inline?: boolean;
}

export const ThoughtMonologueOverlay: React.FC<{
  text: string;
  onDismiss?: () => void;
  hintText?: string;
  durationMs?: number;
}> = ({ text, onDismiss, durationMs = ANIMATIONS.thoughtLingerMs }) => {
  // Strip leading/trailing dashes to prevent double-dash display
  const cleanText = text.replace(/^[—–-]\s*|\s*[—–-]$/g, '').trim();

  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  // 3-Second Auto-Fade Timer: decoupled from onDismiss function identity
  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(() => {
      onDismissRef.current?.();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [text, durationMs]);

  // Click anywhere / clicked elsewhere listener to dismiss immediately
  useEffect(() => {
    if (!cleanText) return;

    const handleDismissElsewhere = () => {
      onDismissRef.current?.();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        onDismissRef.current?.();
      }
    };

    const registerTimer = setTimeout(() => {
      window.addEventListener('pointerdown', handleDismissElsewhere);
      window.addEventListener('keydown', handleKeyDown);
    }, 50);

    return () => {
      clearTimeout(registerTimer);
      window.removeEventListener('pointerdown', handleDismissElsewhere);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cleanText]);

  return (
    <AnimatePresence mode="wait">
      {cleanText && (
        <>
          {/* Full-screen tap interceptor to dismiss early */}
          {onDismiss && (
            <div
              onClick={onDismiss}
              className="fixed inset-0 z-35 cursor-pointer pointer-events-auto"
              title="Click anywhere to dismiss"
            />
          )}

          {/* Borderless Floating Cinematic Thought Subtitle */}
          <motion.div
            key={cleanText}
            initial={{ opacity: 0, y: 8, filter: 'blur(2px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
            transition={{ duration: 0.45, ease: ANIMATIONS.easeCinematic }}
            onClick={onDismiss}
            className="absolute bottom-28 sm:bottom-8 touch-bottom-lift left-1/2 -translate-x-1/2 w-full max-w-xl sm:max-w-2xl px-4 sm:px-6 z-40 cursor-pointer select-none pointer-events-auto"
            role="status"
            aria-live="polite"
          >
            <div className="relative thought-feather-wash py-2.5 px-4 sm:py-3 sm:px-6 rounded-none flex items-center justify-center">
              <p className="font-burmese text-sm sm:text-base text-[#d8eae2] text-center thought-subtitle-shadow leading-[1.75] tracking-wide">
                {cleanText}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({
  variant = 'dialogue',
  text,
  onDismiss,
  durationMs = ANIMATIONS.thoughtLingerMs,
  speakerName,
  speakerAlign = 'left',
  locationTag,
  isTyping = false,
  onAdvance,
  onRewind,
  canRewind = false,
  advanceActionText = 'ရှေ့သို့',
  inline = false,
}) => {
  if (variant === 'monologue') {
    return (
      <ThoughtMonologueOverlay
        text={text}
        onDismiss={onDismiss || onAdvance}
        durationMs={durationMs}
      />
    );
  }

  return (
    <div
      className={`${
        inline
          ? 'relative w-full shrink-0'
          : 'absolute bottom-0 sm:bottom-4 left-0 right-0'
      } max-w-4xl mx-auto px-3 sm:px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-0 z-20 pointer-events-none`}
    >
      {/* Character Name Tab (attached to top edge, follows speaker position with soft dissolve) */}
      {speakerName && (
        <div
          className={`absolute top-0 z-30 px-3.5 py-1.5 sm:px-5 sm:py-2 [@media(max-height:500px)]:py-1 speaker-feather-wash pointer-events-none select-none ${
            speakerAlign === 'left'
              ? 'left-3 sm:left-8 -translate-y-full'
              : speakerAlign === 'center'
                ? 'left-1/2 -translate-x-1/2 -translate-y-full'
                : 'right-3 sm:right-8 -translate-y-full'
          }`}
        >
          <span className="font-burmese text-xs sm:text-sm font-bold tracking-wider text-[#b1d4c2] whitespace-nowrap leading-[1.75] thought-subtitle-shadow">
            {speakerName}
          </span>
        </div>
      )}

      {/* Main Dialogue Box: Organic Feathered Elliptical Wash (100% Borderless, Dissolves on all sides) */}
      <div
        onClick={onAdvance}
        className="w-full relative dialogue-feather-wash backdrop-blur-sm px-4 py-3.5 sm:px-10 sm:py-7 [@media(max-height:500px)]:py-2.5 [@media(max-height:500px)]:px-5 transition-colors duration-150 cursor-pointer pointer-events-auto group select-none touch-manipulation"
      >
        {/* Location Tag & Rewind Bar */}
        <div className="flex items-center justify-between mb-1.5 sm:mb-3 [@media(max-height:500px)]:mb-1 pb-0.5 sm:pb-1">
          <div className="flex items-center gap-2">
            {locationTag && (
              <span className="text-[10px] font-mono tracking-widest text-[#6ea889] uppercase hidden sm:inline thought-subtitle-shadow">
                {locationTag}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canRewind && onRewind && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRewind();
                }}
                className="px-2.5 py-1 min-h-[34px] sm:min-h-0 bg-black/40 hover:bg-black/70 text-[#b1d4c2] hover:text-[#e0f0e7] text-xs font-burmese flex items-center gap-1 cursor-pointer transition-colors leading-[1.75] touch-manipulation"
                title="ယခင်စာကြောင်းသို့ ပြန်သွားမည် [↑] သို့မဟုတ် [Backspace]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>နောက်သို့</span>
              </button>
            )}

            <span className="text-[11px] font-burmese text-[#447d60] thought-subtitle-shadow leading-[1.75]">
              {isTyping ? 'စာရိုက်နေသည်...' : 'အသင့်ရှိ'}
            </span>
          </div>
        </div>

        {/* Dialogue Text Body */}
        <p className="text-[#d8eae2] font-burmese text-[13px] sm:text-base md:text-lg [@media(max-height:500px)]:text-sm leading-[1.7] sm:leading-[1.75] min-h-[40px] sm:min-h-[64px] [@media(max-height:500px)]:min-h-[32px] tracking-wide select-none sm:select-text thought-subtitle-shadow">
          {text}
          {isTyping && <span className="inline-block w-2 h-4 bg-[#6ea889] ml-1 animate-pulse" />}
        </p>

        {/* Advance Hint / Actions */}
        <div className="mt-2 sm:mt-4 [@media(max-height:500px)]:mt-1.5 flex items-center justify-between text-xs font-burmese text-[#447d60] pt-0.5 sm:pt-1 leading-[1.75]">
          <span className="touch-hidden text-[11px] text-[#6ea889] thought-subtitle-shadow">
            ဆက်သွားရန် <span className="text-[#e0f0e7] font-bold font-mono">[ENTER]</span> • နောက်ပြန်ဆုတ်ရန်{' '}
            <span className="text-[#e0f0e7] font-bold font-mono">[↑]</span>
          </span>
          <span className="touch-only text-[11px] text-[#6ea889] thought-subtitle-shadow">
            ဆက်သွားရန် နှိပ်ပါ
          </span>

          <div className="flex items-center gap-1 text-[#6ea889] group-hover:text-[#e0f0e7] group-hover:translate-x-1 transition-all thought-subtitle-shadow">
            <span className="font-semibold">{advanceActionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DialogueOverlay;
