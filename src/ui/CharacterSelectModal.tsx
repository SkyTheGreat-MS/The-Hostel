import React, { useState, useEffect } from 'react';
import { MCId, MCCharacter } from '../types';
import { CHARACTERS } from '../data/gameData';
import { getCharacterProfile } from '../data/characterData';
import { InkPortrait } from './common/InkPortrait';
import { sound } from '../engine/audioEngine';
import { ChevronRight, Check, Heart, Brain, Award } from 'lucide-react';

export interface CharacterSelectModalProps {
  onSelectCharacter?: (characterId: MCId) => void;
  onConfirmSelection?: (character: MCCharacter) => void;
  characters?: MCCharacter[];
  initialSelectedId?: MCId;
}

export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  onSelectCharacter,
  onConfirmSelection,
  characters = CHARACTERS.slice(0, 6),
  initialSelectedId,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(() => {
    if (initialSelectedId) {
      const idx = characters.findIndex((c) => c.id === initialSelectedId);
      return idx >= 0 ? idx : null;
    }
    return null;
  });

  const handleConfirmSelection = (char?: MCCharacter) => {
    const chosen = char ?? (selectedIdx !== null ? characters[selectedIdx] : undefined);
    if (!chosen) return;
    sound.playDramaticSting();
    if (onSelectCharacter) {
      onSelectCharacter(chosen.id);
    }
    if (onConfirmSelection) {
      onConfirmSelection(chosen);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const total = characters.length; // 6 characters
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev === null ? 0 : (prev + 1) % total));
        sound.playMenuHover();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev === null ? total - 1 : (prev - 1 + total) % total));
        sound.playMenuHover();
      } else if (e.key >= '1' && e.key <= String(total)) {
        e.preventDefault();
        setSelectedIdx(Number(e.key) - 1);
        sound.playMenuHover();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selectedIdx !== null && characters[selectedIdx]) {
          handleConfirmSelection(characters[selectedIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIdx, characters]);

  const handleCardClick = (idx: number) => {
    setSelectedIdx(idx);
    sound.playMenuHover();
  };

  const activeChar = selectedIdx !== null ? characters[selectedIdx] ?? null : null;

  return (
    <div className="relative w-full h-full min-h-0 flex flex-col bg-[#0a0f0d]/95 backdrop-blur-xl text-[#c2d6cc] select-none overflow-hidden">
      {/* Scrollable Header + 6 Character Cards Area */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-3 sm:px-6 md:px-8 pt-[max(3.25rem,calc(env(safe-area-inset-top)+2.75rem))] sm:pt-[max(4rem,calc(env(safe-area-inset-top)+2.75rem))] pb-3 sm:pb-4 [@media(max-height:500px)]:pt-[max(2.75rem,calc(env(safe-area-inset-top)+2.25rem))] [@media(max-height:500px)]:pb-2">
        {/* Top Header Banner */}
        <div className="text-center space-y-1 sm:space-y-2 mb-3 sm:mb-5 [@media(max-height:500px)]:mb-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 sm:py-1 bg-[#060b08]/85 rounded-none text-[10px] sm:text-xs text-[#82a996] font-burmese leading-[1.6]">
            <span className="w-1.5 h-1.5 rounded-none bg-[#6ee7b7] animate-pulse" />
            <span>အချိန်ကာလ ရွှေ့ပြောင်းမှု • ၁၉၉၈ ဩဂုတ်</span>
          </div>
          <h1 className="text-2xl sm:text-4xl md:text-5xl [@media(max-height:500px)]:text-xl font-burmese font-bold text-[#b2c7bd] drop-shadow-md leading-[1.5]">
            ဇာတ်​ကောင်​ရွေးပါ
          </h1>
          <p className="touch-hidden text-xs sm:text-sm text-[#7d998b] max-w-2xl mx-auto font-burmese leading-[1.75]">
            စုံစမ်းမှုကို ကျောက်ဆူးချမည့် ကျောင်းသား၏ ရှုထောင့်ကို ရွေးချယ်ပါ။ မြှားခလုတ်များ{' '}
            <span className="text-[#a7c4b5] font-bold font-mono">[← / → / ↑ / ↓]</span>၊ နံပါတ်ခလုတ်{' '}
            <span className="text-[#a7c4b5] font-bold font-burmese">[၁-၆]</span> သို့မဟုတ် ကတ်ကိုနှိပ်ပါ။ နိုးထရန်{' '}
            <span className="text-[#a7c4b5] font-bold font-mono">[Enter]</span> သို့မဟုတ်{' '}
            <span className="text-[#a7c4b5] font-bold font-mono">[Space]</span> ကိုနှိပ်ပါ။
          </p>
          <p className="touch-only text-[11px] sm:text-xs text-[#7d998b] max-w-xl mx-auto font-burmese leading-[1.6]">
            ကျောင်းသားကတ်ကို နှိပ်၍ ရွေးချယ်ပြီး အောက်ပါခလုတ်ဖြင့် စတင်ပါ။
          </p>
        </div>

        {/* 6 Character Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 [@media(max-height:500px)]:grid-cols-3 gap-2 sm:gap-3.5 max-w-6xl mx-auto w-full">
          {characters.map((char, index) => {
            const isSelected = selectedIdx !== null && index === selectedIdx;
            const profile = getCharacterProfile(char.id);
            return (
              <button
                key={char.id}
                type="button"
                aria-pressed={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardClick(index);
                }}
                className={`group relative flex flex-col text-left rounded-none p-2 sm:p-3 [@media(max-height:500px)]:p-1.5 cursor-pointer touch-manipulation transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#101c15] text-[#e0f0e7] ring-2 ring-[#6ea889] z-10'
                    : 'bg-[#060b08]/90 text-stone-400 hover:bg-[#101c15] ring-1 ring-[#193828]/60'
                }`}
              >
                {/* Number Badge */}
                <div
                  className={`absolute top-1.5 left-1.5 sm:top-2 sm:left-2 w-5 h-5 rounded-none flex items-center justify-center text-[10px] sm:text-xs font-bold font-mono z-20 ${
                    isSelected
                      ? 'bg-[#193828] text-[#e0f0e7] font-black'
                      : 'bg-[#060b08] text-[#6ea889] group-hover:text-[#b1d4c2]'
                  }`}
                >
                  {index + 1}
                </div>

                {/* Selected Check Indicator */}
                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-5 h-5 rounded-none bg-[#193828] text-[#6ea889] flex items-center justify-center z-20">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}

                {/* Character Portrait Frame */}
                <div className="h-28 sm:h-40 lg:h-44 [@media(max-height:500px)]:h-20 w-full mb-1.5 sm:mb-2 overflow-hidden rounded-none bg-[#020504] pointer-events-none">
                  <InkPortrait
                    characterId={char.id}
                    speakerName={char.name}
                    isSpeaking={isSelected}
                    size="full"
                  />
                </div>

                {/* Archetype & Name */}
                <div className="text-center mt-0.5 sm:mt-1 w-full pointer-events-none">
                  <div className="text-[9px] sm:text-[10px] uppercase font-mono tracking-wider sm:tracking-widest text-[#6ea889] font-bold truncate">
                    {char.archetype}
                  </div>
                  <div
                    className={`font-burmese font-bold text-sm sm:text-base lg:text-lg [@media(max-height:500px)]:text-xs tracking-wide truncate leading-[1.55] ${
                      isSelected ? 'text-[#e0f0e7]' : 'text-[#b1d4c2]'
                    }`}
                  >
                    {char.name}
                  </div>
                </div>

                {/* Dual Vitals Badges: HP (Green Heart) & Mind (Cyan Brain) */}
                <div className="mt-1.5 sm:mt-2 pt-1 sm:pt-2 grid grid-cols-2 gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-mono tabular-nums text-center w-full pointer-events-none">
                  <div
                    title="သွေးသားကြံ့ခိုင်မှု (ရုပ်ပိုင်းဆိုင်ရာ အသက်)"
                    className="bg-[#0b140f] text-[#6ea889] rounded-none px-1 py-0.5 sm:px-1.5 sm:py-1 flex items-center justify-center gap-0.5 sm:gap-1 font-bold"
                  >
                    <Heart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#6ea889] shrink-0" />
                    <span>{profile.maxHp}</span>
                    <span className="hidden sm:inline">HP</span>
                  </div>
                  <div
                    title="စိတ်တည်ငြိမ်မှု (MP)"
                    className="bg-[#0b140f] text-[#38bdf8] rounded-none px-1 py-0.5 sm:px-1.5 sm:py-1 flex items-center justify-center gap-0.5 sm:gap-1 font-bold"
                  >
                    <Brain className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#38bdf8] shrink-0" />
                    <span>{profile.maxMind}</span>
                    <span className="hidden sm:inline">MP</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pinned Bottom Confirmation & Deep-Dive Panel (always visible & tappable on mobile) */}
      {(() => {
        const activeProfile = activeChar ? getCharacterProfile(activeChar.id) : null;
        return (
          <div className="shrink-0 z-30 border-t border-[#193828]/80 bg-[#060b08]/98 backdrop-blur-md px-3 sm:px-6 pt-2.5 sm:pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-[max(1rem,env(safe-area-inset-bottom))] [@media(max-height:500px)]:py-2">
            <div className="max-w-5xl mx-auto w-full flex flex-col md:flex-row [@media(max-height:500px)]:flex-row items-stretch md:items-center [@media(max-height:500px)]:items-center justify-between gap-2.5 sm:gap-4 md:gap-6">
              {activeChar && activeProfile ? (
                <div className="flex items-start gap-2.5 sm:gap-4 min-w-0 flex-1">
                  <div className="w-11 h-14 sm:w-16 sm:h-20 [@media(max-height:500px)]:hidden bg-[#020504] rounded-none overflow-hidden shrink-0 shadow-none">
                    <InkPortrait characterId={activeChar.id} isSpeaking={true} size="full" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-[10px] sm:text-[11px] uppercase font-mono font-bold px-1.5 sm:px-2 py-0.5 bg-[#101c15] text-[#6ea889] rounded-none">
                        {activeChar.archetype}
                      </span>
                      <h2 className="text-base sm:text-2xl [@media(max-height:500px)]:text-sm font-burmese font-bold text-[#e0f0e7] tracking-wide truncate leading-[1.5]">
                        {activeChar.name}
                      </h2>
                    </div>

                    {/* Vitals & Defenses Readout */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-burmese text-[10px] sm:text-xs">
                      <span className="flex items-center gap-1 text-[#6ea889] font-bold bg-[#0b140f] px-1.5 sm:px-2 py-0.5 rounded-none leading-[1.6]">
                        <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#6ea889]" />
                        <span className="font-mono tabular-nums">{activeProfile.maxHp} HP</span>
                      </span>
                      <span className="flex items-center gap-1 text-[#38bdf8] font-bold bg-[#0b140f] px-1.5 sm:px-2 py-0.5 rounded-none leading-[1.6]">
                        <Brain className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#38bdf8]" />
                        <span className="font-mono tabular-nums">{activeProfile.maxMind} MP</span>
                      </span>
                      {activeProfile.physicalDefense !== 1.0 && (
                        <span className="hidden sm:inline text-[11px] font-burmese px-2 py-0.5 rounded-none bg-[#0b140f] text-[#b1d4c2] leading-[1.75]">
                          ရုပ်ပိုင်း: {activeProfile.physicalDefense < 1 ? `+${Math.round((1 - activeProfile.physicalDefense) * 100)}% ခံနိုင်ရည်` : `-${Math.round((activeProfile.physicalDefense - 1) * 100)}% ထိခိုက်လွယ်`}
                        </span>
                      )}
                      {activeProfile.mentalDefense !== 1.0 && (
                        <span className="hidden sm:inline text-[11px] font-burmese px-2 py-0.5 rounded-none bg-[#0b140f] text-[#b1d4c2] leading-[1.75]">
                          စိတ်ပိုင်း: {activeProfile.mentalDefense < 1 ? `+${Math.round((1 - activeProfile.mentalDefense) * 100)}% ခံနိုင်ရည်` : `-${Math.round((activeProfile.mentalDefense - 1) * 100)}% ထိခိုက်လွယ်`}
                        </span>
                      )}
                    </div>

                    {/* Unique Passive Perk Card */}
                    <div className="p-1.5 sm:p-2 [@media(max-height:500px)]:hidden rounded-none bg-[#0b140f] flex items-start gap-1.5 sm:gap-2">
                      <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c7a458] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-burmese font-bold text-[11px] sm:text-xs text-[#c7a458] block leading-[1.6] truncate">
                          သီးသန့်စွမ်းရည်: {activeProfile.perkTitleBurmese}
                        </span>
                        <span className="font-burmese text-[10px] sm:text-xs text-[#b1d4c2] leading-[1.6] line-clamp-2 sm:line-clamp-none block">
                          {activeProfile.perkDescBurmese}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-12 sm:w-16 sm:h-20 [@media(max-height:500px)]:hidden bg-[#020504] rounded-none shrink-0 flex items-center justify-center text-[#6ea889]/50 font-mono text-lg sm:text-xl">
                    ?
                  </div>
                  <div className="min-w-0 space-y-0.5 sm:space-y-1">
                    <h2 className="text-sm sm:text-xl font-burmese font-bold text-[#b1d4c2] leading-[1.5]">
                      ကျောင်းသားတစ်ဦးကို ရွေးချယ်ပါ
                    </h2>
                    <p className="text-[11px] sm:text-xs [@media(max-height:500px)]:hidden font-burmese text-[#7d998b] leading-[1.6]">
                      အထက်ပါ ကျောင်းသားကတ် ၆ ခုထဲမှ စုံစမ်းစစ်ဆေးမည့်သူကို ရွေးချယ်ပြီးမှ စတင်နိုင်ပါမည်။
                    </p>
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                disabled={!activeChar}
                onClick={(e) => {
                  e.stopPropagation();
                  if (activeChar) handleConfirmSelection(activeChar);
                }}
                className={`w-full md:w-auto [@media(max-height:500px)]:w-auto min-h-[46px] px-4 sm:px-6 py-2.5 sm:py-3 rounded-none font-burmese font-bold text-xs sm:text-sm tracking-wider transition-colors duration-150 flex items-center justify-center gap-2 sm:gap-3 shrink-0 leading-[1.6] touch-manipulation ${
                  activeChar
                    ? 'bg-[#193828] hover:bg-[#29543e] text-[#e0f0e7] ring-1 ring-[#6ea889]/60 cursor-pointer active:scale-[0.99]'
                    : 'bg-[#101c15] text-[#7d998b]/60 opacity-60 cursor-not-allowed'
                }`}
              >
                <span className="whitespace-nowrap">စုံစမ်းစစ်ဆေးမှု စတင်မည် [၁၉၉၈]</span>
                <ChevronRight className={`w-4 h-4 shrink-0 ${activeChar ? 'text-[#6ea889]' : 'text-[#7d998b]/50'}`} />
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default CharacterSelectModal;
