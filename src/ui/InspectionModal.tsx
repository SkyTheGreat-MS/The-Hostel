import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, FileText, Eye } from 'lucide-react';
import { resolveInspectableEntry } from '../data/inspectionRegistry';
import { ItemIcon } from './InventoryDrawerModal';
import { sound } from '../engine/audioEngine';

export interface InspectionModalProps {
  inspectId: string | null;
  onClose: () => void;
}

/**
 * Universal Centered Inspection Overlay ([I] Key)
 *
 * - Readable Documents & Notes render as an aged, tactile 1998 paper sheet showing
 *   only the actual written text on that page.
 * - Physical Tools, Keys & Relics render as a clean obsidian card showing visual
 *   preview/icon and pure diegetic physical observations (zero puzzle spoilers).
 * - Dismissible cleanly with I, Esc, or clicking outside.
 */
export const InspectionModal: React.FC<InspectionModalProps> = ({ inspectId, onClose }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [inspectId]);
  useEffect(() => {
    if (!inspectId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyI' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) {
          sound.playPaperRustle();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [inspectId, onClose]);

  const entry = inspectId ? resolveInspectableEntry(inspectId) : null;

  return (
    <AnimatePresence>
      {entry && (
        <div
          onClick={() => {
            sound.playPaperRustle();
            onClose();
          }}
          className="fixed inset-0 z-[70] bg-[#020504]/85 backdrop-blur-md flex items-center justify-center p-4 select-none cursor-default"
          role="dialog"
          aria-modal="true"
          aria-label={entry.title}
        >
          {entry.kind === 'document' ? (
            <motion.div
              key={`doc-${entry.id}`}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-none bg-[#d8ccb0] text-[#1c1811] shadow-[0_24px_64px_rgba(0,0,0,0.88)] overflow-hidden"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 85% 15%, rgba(74,56,24,0.16) 0%, transparent 48%), radial-gradient(circle at 12% 88%, rgba(25,56,40,0.12) 0%, transparent 52%), repeating-linear-gradient(180deg, transparent 0px, transparent 31px, rgba(68,54,34,0.16) 31px, rgba(68,54,34,0.16) 32px)',
              }}
            >
              {/* Top paper header bar */}
              <div className="flex items-center justify-between px-6 pt-5 pb-3 bg-[#cec09f]/70">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-[#4a3818] shrink-0" />
                  <span className="font-burmese text-xs font-bold text-[#2b2418] truncate leading-[1.75]">
                    {entry.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playPaperRustle();
                    onClose();
                  }}
                  className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#4a3818] hover:text-[#1c1811] transition-colors cursor-pointer shrink-0"
                >
                  <span>[I / ESC]</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Actual Written Burmese Text on Page */}
              <div className="px-7 sm:px-9 py-6 space-y-4 max-h-[68vh] overflow-y-auto">
                {entry.documentHeader && (
                  <p className="font-burmese text-sm sm:text-base font-bold text-[#2b2418] leading-[1.75]">
                    {entry.documentHeader}
                  </p>
                )}

                <p className="font-burmese text-[15px] sm:text-base text-[#1b1711] leading-[1.9] whitespace-pre-line">
                  {entry.documentText}
                </p>

                {entry.documentSignature && (
                  <p className="font-burmese text-sm sm:text-base font-semibold text-[#2b2418] text-right pt-2 leading-[1.75]">
                    {entry.documentSignature}
                  </p>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`obj-${entry.id}`}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-none bg-[#060b08]/96 backdrop-blur-md p-5 sm:p-6 space-y-4 text-[#b1d4c2] shadow-[0_24px_64px_rgba(0,0,0,0.9)]"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />
                    <h3 className="font-burmese text-base font-bold text-[#e0f0e7] leading-[1.75] truncate">
                      {entry.title}
                    </h3>
                  </div>
                  {entry.subtitle && (
                    <span className="font-burmese text-[11px] text-[#6ea889] block leading-[1.75]">
                      {entry.subtitle}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playPaperRustle();
                    onClose();
                  }}
                  className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#447d60] hover:text-[#e0f0e7] transition-colors cursor-pointer shrink-0 pt-1"
                >
                  <span>[I / ESC]</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Visual Preview / Icon Chamber */}
              <div className="w-full h-36 bg-[#020504] flex items-center justify-center overflow-hidden">
                {entry.image && !imgFailed ? (
                  <img
                    src={entry.image}
                    alt={entry.title}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-contain p-3 opacity-90"
                  />
                ) : (
                  <div className="w-16 h-16 bg-[#0b140f] flex items-center justify-center">
                    <ItemIcon
                      name={entry.icon || 'package'}
                      className="w-8 h-8 text-[#c7a458]"
                    />
                  </div>
                )}
              </div>

              {/* Physical Material & Markings */}
              {entry.physicalSpecs && entry.physicalSpecs.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {entry.physicalSpecs.map((spec) => (
                    <div key={spec.label} className="bg-[#0b140f]/80 px-3 py-2 rounded-none">
                      <span className="font-burmese text-[10px] text-[#447d60] block leading-[1.75]">
                        {spec.label}
                      </span>
                      <span className="font-burmese text-xs text-[#e0f0e7] block leading-[1.75]">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Diegetic Observation */}
              {entry.observation && (
                <p className="font-burmese text-xs sm:text-[13px] text-[#b1d4c2] leading-[1.8]">
                  {entry.observation}
                </p>
              )}
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
};

export default InspectionModal;
