import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../engine/audioEngine';
import { Phase3Location } from '../types';
import { Flame, Bell, Sparkles } from 'lucide-react';
import { NatDialogueView } from './NatDialogueView';
import { ThoughtLine } from '../ui/common/ThoughtLine';
import { getCharacterProfile } from '../data/characterData';
import { getCharacterFearBustSrc } from '../ui/common/InkPortrait';

export interface PrayerAltarViewProps {
  composure: number;
  setComposure: React.Dispatch<React.SetStateAction<number>>;
  applyDamage?: (amount: number, type: 'physical' | 'mental', source?: string) => void;
  inventory: string[];
  setInventory: React.Dispatch<React.SetStateAction<string[]>>;
  hasBlackCandlesCount: number;
  setHasBlackCandlesCount: React.Dispatch<React.SetStateAction<number>>;
  hasMatchesCount: number;
  setHasMatchesCount: React.Dispatch<React.SetStateAction<number>>;
  hasBronzeBell: boolean;
  setHasBronzeBell: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCharacterId?: string;
  activeMonologue?: string | null;
  setActiveMonologue: (msg: string | null) => void;
  setPhase3Location: (loc: Phase3Location) => void;
  setChapter1Completed?: (val: boolean) => void;
  completeChapter?: (chap: number) => void;
  setIsChapterTransitionOpen?: (val: boolean) => void;
  setShowChapterTransitionModal?: (val: boolean) => void;
  altarCandlesPlaced?: number;
  setAltarCandlesPlaced?: React.Dispatch<React.SetStateAction<number>>;
  altarBellPlaced?: boolean;
  setAltarBellPlaced?: React.Dispatch<React.SetStateAction<boolean>>;
  natSummoned?: boolean;
  setNatSummoned?: React.Dispatch<React.SetStateAction<boolean>>;
  triggerNatManifestationSequence?: () => void;
  hasConsultedNat?: boolean;
  setHasConsultedNat?: React.Dispatch<React.SetStateAction<boolean>>;
  addDiscoveredClue?: (clueId: string) => void;
  discoveredClues?: string[];
  unlockedClues?: string[];
  setDiscoveredClues?: React.Dispatch<React.SetStateAction<string[]>>;
  onNatDialogueActiveChange?: (active: boolean) => void;
  askedTopics?: string[];
  setAskedTopics?: React.Dispatch<React.SetStateAction<string[]>>;
  applyComposureShock?: (amount: number) => void;
  natAudienceConcluded?: boolean;
  setNatAudienceConcluded?: (val: boolean) => void;
  currentChapter?: number;
  setCurrentChapter?: (chap: number) => void;
}

export const PrayerAltarView: React.FC<PrayerAltarViewProps> = ({
  composure,
  setComposure,
  applyDamage,
  inventory,
  setInventory,
  onNatDialogueActiveChange,
  hasBlackCandlesCount,
  setHasBlackCandlesCount,
  hasMatchesCount,
  setHasMatchesCount,
  hasBronzeBell,
  setHasBronzeBell,
  selectedCharacterId,
  activeMonologue,
  setActiveMonologue,
  setPhase3Location,
  setChapter1Completed,
  completeChapter,
  setIsChapterTransitionOpen,
  altarCandlesPlaced = 0,
  setAltarCandlesPlaced,
  altarBellPlaced = false,
  setAltarBellPlaced,
  natSummoned = false,
  setNatSummoned,
  hasConsultedNat = false,
  setHasConsultedNat,
  addDiscoveredClue,
  discoveredClues = [],
  unlockedClues,
  setDiscoveredClues,
  askedTopics,
  setAskedTopics,
  applyComposureShock,
  natAudienceConcluded,
  setNatAudienceConcluded,
  currentChapter = 1,
  setCurrentChapter,
}) => {
  // State Tracking with persistent manifestation support
  const [candlesPlaced, setCandlesPlaced] = useState<boolean[]>([
    altarCandlesPlaced >= 1 || Boolean(natSummoned),
    altarCandlesPlaced >= 2 || Boolean(natSummoned),
    altarCandlesPlaced >= 3 || Boolean(natSummoned),
  ]);
  const [candlesLit, setCandlesLit] = useState<boolean[]>([
    Boolean(natSummoned),
    Boolean(natSummoned),
    Boolean(natSummoned),
  ]);
  const [hasPlacedBell, setHasPlacedBell] = useState<boolean>(
    Boolean(altarBellPlaced) || Boolean(natSummoned)
  );
  const [failedMatchAttempts, setFailedMatchAttempts] = useState<number>(0);
  const [matchesRemaining, setMatchesRemaining] = useState<number>(
    hasMatchesCount > 0 ? hasMatchesCount : 3
  );
  const [hoveredSocket, setHoveredSocket] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  // Guardian Nat Manifestation State (persistent once summoned)
  const [isNatManifested, setIsNatManifested] = useState<boolean>(Boolean(natSummoned));
  const [natAppearing, setNatAppearing] = useState<boolean>(false);
  const [isRoomDimmed, setIsRoomDimmed] = useState<boolean>(false);
  const [isNatDialogueOpen, setIsNatDialogueOpen] = useState<boolean>(false);

  useEffect(() => {
    onNatDialogueActiveChange?.(isNatDialogueOpen);
  }, [isNatDialogueOpen, onNatDialogueActiveChange]);

  const [dialogueState, setDialogueState] = useState<{
    speaker: string;
    line: string;
    active: boolean;
  }>({
    speaker: 'Hostel Guardian Nat',
    line: 'မင်းက ၁၉၉၈ ခုနှစ်က လူမဟုတ်ဘူး: မင်းရဲ့ ဝိညာဉ်ထဲမှာ အတုအယောင်အနံ့အသက် ရနေတယ်... မင်းက ဒီစင်္ကြံလမ်းနဲ့မထိုက်တန်တဲ့သူပဲ: ဘာလို ငါ့ကို နှိးလိုက်ရတာလဲ',
    active: false,
  });

  // Conclude Nat Audience and Return to East Fork
  const handleConcludeNatAudience = () => {
    setIsNatDialogueOpen(false);
    if (setHasConsultedNat) {
      setHasConsultedNat(true);
    }
    if (setNatAudienceConcluded) {
      setNatAudienceConcluded(true);
    }
    // The altar audience never unlocks Chapter 2.  That hand-off is owned by
    // the Caretaker ledger, so revisiting this scene cannot complete Chapter 1.
    setPhase3Location('east_fork');
    setActiveMonologue(
      '—"မိုးက အပြင်းဆုံးရွာတဲ့နေရာက မိန်းကလေးတွေ တိတ်တိတ်လေး သီချင်းလာဆိုကြတဲ့နေရာပဲ။ မိုးကောင်းကင်ကို ထိနေတဲ့ သံကြိုးတွေရှိတဲ့ ဝရန်တာကို ရှာ... လေက ဘယ်တော့မှ မငြိမ်တဲ့နေရာမှာ သူမ စောင့်နေတယ်။"—'
    );
  };

  // Keep state synchronized with parent if natSummoned is true
  useEffect(() => {
    if (natSummoned) {
      setIsNatManifested(true);
      setCandlesPlaced([true, true, true]);
      setCandlesLit([true, true, true]);
      setHasPlacedBell(true);
    }
  }, [natSummoned]);

  // Synchronize with parent state
  useEffect(() => {
    const placedCount = candlesPlaced.filter(Boolean).length;
    if (setAltarCandlesPlaced) {
      setAltarCandlesPlaced(placedCount);
    }
  }, [candlesPlaced, setAltarCandlesPlaced]);

  useEffect(() => {
    if (setAltarBellPlaced) {
      setAltarBellPlaced(hasPlacedBell);
    }
  }, [hasPlacedBell, setAltarBellPlaced]);

  // Handle Placing Candle on Spikes 1, 2, or 3
  const handlePlaceCandle = (spikeIndex: number) => {
    if (natSummoned || isNatManifested) {
      sound.playGhostWhisper();
      setActiveMonologue("—အနက်ရောင်ပျားဖယောင်းတိုင်တွေက အပြာဖျော့ဖျော့ မီးတောက်တွေနဲ့ တည်တည်ငြိမ်ငြိမ် လောင်နေတယ်။ အစောင့်နတ်ရဲ့ အစွမ်းကို ဆက်ထိန်းပေးနေသလိုပဲ။");
      return;
    }

    // spikeIndex: 0, 1, or 2 (for Left, Center, Right)
    if (candlesPlaced[spikeIndex]) {
      setActiveMonologue(
        candlesLit[spikeIndex]
          ? "ဖယောင်းမီးတောက်သည် တည်ငြိမ်အေးစက်စွာ လောင်ကျွမ်းနေသည်။"
          : "ဤနေရာတွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်ထားပြီးသား ဖြစ်သည်။"
      );
      return;
    }

    // Check how many candles are currently held in inventory
    const heldCandles = inventory.filter((id) => id === 'black_beeswax_candle').length;

    if (heldCandles <= 0) {
      sound.playError();
      setActiveMonologue(
        "—ဖယောင်းတိုင်စိုက်တံပဲ။ စိုက်စရာ ယဇ်ပူဇော်တဲ့ ဖယောင်းတိုင် ငါ့ဆီမှာ မကျန်တော့ဘူး။ စင်ပေါ်မှာ ဆီမီးပူဇော်တဲ့ဖယောင်းတိုင် ထပ်လိုသေးတယ်။—"
      );
      return;
    }

    // 1. Mount candle on the targeted spike
    sound.playWoodTap();
    setCandlesPlaced((prev) => {
      const updated = [...prev];
      updated[spikeIndex] = true;
      return updated;
    });

    // 2. Consume EXACTLY ONE candle from inventory
    setInventory((prev) => {
      const firstIndex = prev.indexOf('black_beeswax_candle');
      if (firstIndex === -1) return prev;
      const nextInv = [...prev];
      nextInv.splice(firstIndex, 1);
      return nextInv;
    });

    // 3. Decrement available candle counter
    setHasBlackCandlesCount((prev) => Math.max(0, prev - 1));

    setActiveMonologue(`အနက်ရောင် ဖယောင်းတိုင်ကို ဆူးတိုင်#${spikeIndex + 1}ပေါ် တပ်လိုက်တယ်။`);
  };

  // Handle Placing Bell on Pedestal
  const handlePlaceBell = () => {
    if (natSummoned || isNatManifested) {
      sound.playGhostWhisper();
      setDialogueState({
        speaker: 'Hostel Guardian Nat',
        line: '၁၉၉၈ ခုနှစ်ရဲ့ မေ့လျော့နေတဲ့ အဆောင်ထဲကို ဝင်လာတဲ့ လူသား … အမှန်တရားကို ပြောပါ။ မဟုတ်ရင် သူမရဲ့ အမျက်ထဲမှာ ပျောက်ကွယ်သွားလိမ့်မယ်။  ',
        active: true,
      });
      return;
    }

    if (hasPlacedBell) {
      // If all candles lit, ring the bell
      if (candlesLit.every(Boolean)) {
        handleRingBell();
      } else if (
        candlesPlaced.every(Boolean) &&
        !inventory.includes('matchbox_three_stars') &&
        !natSummoned &&
        !isNatManifested
      ) {
        // Re-ignite snuffed candles with bell resonance after banishment (prevents matchbox softlock)
        sound.playBellChimeReverb();
        setCandlesLit([true, true, true]);
        setIsRoomDimmed(true);
        setTimeout(() => {
          setIsNatManifested(true);
          setNatSummoned?.(true);
          setIsRoomDimmed(false);
          sound.playSpiritManifestHiss();
          setIsNatDialogueOpen(true);
        }, 700);
      } else {
        sound.playPaperRustle();
        setActiveMonologue(
          "—ကြေးဝါခေါင်းလောင်းက သူ့ခုံပေါ်မှာ ရှိတယ်။ ခေါင်းလောင်းမတီးခင် ဖယောင်းတိုင်တွေကို အရင်မီးညှိရမယ်။—"
        );
      }
      return;
    }

    const hasBellItem = hasBronzeBell || inventory.includes('bronze_prayer_bell');
    if (!hasBellItem) {
      sound.playPaperRustle();
      setActiveMonologue("— ဗလာဖြစ်နေသော သစ်သားခုံ။ ယဇ်ပူဇော်ရာ ခေါင်းလောင်းကို တင်ထားရန် ပြုလုပ်ထားခြင်း ဖြစ်သည်။ —");
      return;
    }

    sound.playPaperRustle();
    setHasPlacedBell(true);
    setActiveMonologue("—ကြေးဝါခေါင်းလောင်းကို အဝိုင်းပုံ သစ်သားခုံပေါ်မှာ တင်လိုက်ပြီ။—");
  };

  // Match Striking Logic & Composure-Penalty System
  const handleStrikeMatch = () => {
    if (candlesPlaced.filter(Boolean).length < 3) {
      sound.playError();
      setActiveMonologue("—အခမ်းအနား မပြည့်စုံသေးဘူး... မီးမထွန်းခင် ဖယောင်းတိုင် ၃ တိုင်ကို အရင်စီထားရမယ်။—");
      return;
    }

    sound.playMatchStrike();
    const isFinalMatch = matchesRemaining === 1;
    const roll = Math.random();
    const failChance = Math.max(0.08, ((100 - composure) / 100) * 0.35);

    if (roll < failChance && !isFinalMatch) {
      // Failed strike (Snap / Fumble)
      const nextFails = failedMatchAttempts + 1;
      setFailedMatchAttempts(nextFails);
      setMatchesRemaining((prev) => Math.max(0, prev - 1));
      setHasMatchesCount((prev) => Math.max(0, prev - 1));

      // Incremental Composure loss per failed attempt
      const composureLoss = nextFails === 1 ? 4 : 8;
      if (applyDamage) {
        applyDamage(composureLoss, 'mental', 'altar_match_fumble');
      } else {
        setComposure((c) => Math.max(5, c - composureLoss));
      }

      sound.playMatchSnap();
      setActiveMonologue(
        nextFails === 1
          ? "လက်တုန်တုန်နဲ့ မီးခြစ်က မီးငြိမ်းသွားပြီ!ဒီနေရာက စိုစွတ်အေးစက်လွန်းတယ်…"
          : "နောက်တစ်ချောင်းလည်း ငြိမ်းသွားပြန်ပြီ… လက်တွေ မငြိမ်ဘူး..."
      );
    } else {
      // Successful strike (or forced catch on match 3)
      if (isFinalMatch && roll < failChance) {
        // Final desperate catch: high mental toll
        if (applyDamage) {
          applyDamage(14, 'mental', 'altar_match_fumble');
        } else {
          setComposure((c) => Math.max(5, c - 14));
        }
        setActiveMonologue("နောက်ဆုံးမီးခြစ်တစ်ချောင်းလည်း ပျက်တော့မလို… ဒါပေမဲ့ ဆာလဖာက မီးစွဲသွားပြီ!ဟာ… မီးက အေးစက်စက်နဲ့…");
      } else {
        setActiveMonologue("မီးစွဲပြီး ယဇ်ပလ္လင်ကို အပြာဖျော့ဖျော့ အလင်းပေးနေတယ်။");
      }

      setMatchesRemaining(0);
      setHasMatchesCount(0);
      setCandlesLit([true, true, true]);
      sound.playCandleIgnite();
    }
  };

  // Trigger Nat appearance sequence (DO NOT complete Chapter 1 here)
  const triggerNatManifestationSequence = () => {
    sound.playChime(true);
    sound.playGhostWhisper();
    setActiveMonologue(
      "— ကြေးဝါခေါင်းလောင်း၏ ပဲ့တင်ထပ်သံသည် စိုစွတ်သောအုတ်နံရံများတစ်လျှောက် တုန်ခါသွားသည်... စင်္ကြံလမ်းတစ်လျှောက် အေးစက်သော လေပြင်းများ တိုက်ခတ်လာသည်။ အစောင့်နတ် နိုးထလာပြီ။ —"
    );
  };

  // Ring Bell & Complete Ritual
  const handleRingBell = () => {
    if (!candlesLit.every(Boolean) || !hasPlacedBell) return;

    if (natSummoned || isNatManifested) {
      sound.playGhostWhisper();
      setDialogueState({
        speaker: 'Hostel Guardian Nat',
        line: 'M၁၉၉၈ ခုနှစ်ရဲ့ မေ့လျော့နေတဲ့ အဆောင်ထဲကို ဝင်လာတဲ့ လူသား … အမှန်တရားကို ပြောပါ။ မဟုတ်ရင် သူမရဲ့ အမျက်ထဲမှာ ပျောက်ကွယ်သွားလိမ့်မယ်။',
        active: true,
      });
      return;
    }

    // 1. Play deep ceremonial resonance sound
    sound.playBellChimeReverb();

    // 2. Consume ritual items from active inventory
    setInventory((prev) =>
      prev.filter(
        (id) =>
          id !== 'black_beeswax_candle' &&
          id !== 'matchbox_three_stars' &&
          id !== 'bronze_prayer_bell'
      )
    );

    setHasBlackCandlesCount(0);
    setHasMatchesCount(0);
    setHasBronzeBell(false);

    // 3. Dim the room lights momentarily
    setIsRoomDimmed(true);

    // 4. Staged appearance
    setTimeout(() => {
      setNatAppearing(true);
      setIsNatManifested(true);

      // Mark Nat summoned in parent state
      if (setNatSummoned) {
        setNatSummoned(true);
      }

      // Fade in completely over 1 second
      setTimeout(() => {
        setNatAppearing(false);
        setIsRoomDimmed(false);
        sound.playSpiritManifestHiss(); // Soft airy chime / spirit whisper

        // 5. Open Nat Interrogation Dialogue View
        setIsNatDialogueOpen(true);
      }, 400);
    }, 600);
  };

  const allCandlesReady = candlesPlaced.every(Boolean);
  const allCandlesLit = candlesLit.every(Boolean);
  const ritualReadyToRing = allCandlesLit && hasPlacedBell;
  const litCount = candlesLit.filter(Boolean).length;
  const failRate = Math.max(0.08, ((100 - composure) / 100) * 0.35);
  const failRateDisplay = Math.round(failRate * 100);

  return (
    <div className="absolute inset-0 z-30 pointer-events-none select-none">
      {/* Subtle Floating Bobbing Keyframes */}
      <style>{`
        @keyframes natHover {
          0% {
            transform: translateY(0px);
          }
          100% {
            transform: translateY(-8px);
          }
        }
      `}</style>

      {/* Room Dimming Transition Overlay */}
      <div
        className={`absolute inset-0 bg-black/75 pointer-events-none transition-opacity duration-700 z-10 ${
          isRoomDimmed ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Guardian Nat Manifestation Sprite & Ethereal Backlight Layer (Unmounts when NatDialogueView is open) */}
      {isNatManifested && !isNatDialogueOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none transition-all duration-1000 ease-out">
          {/* Ambient Spirit Backlight Glow */}
          <div className="absolute w-72 h-96 rounded-full bg-emerald-500/10 blur-3xl animate-pulse" />

          {/* Guardian Nat Sprite */}
          <img
            src="/assets/characters/guardian_nat_neutral.png"
            alt="အစောင့်နတ်"
            title="အစောင့်နတ်အား မေးမြန်းရန်"
            onClick={() => {
              sound.playGhostWhisper();
              setIsNatDialogueOpen(true);
            }}
            className={`
              h-[75%] max-h-[580px] w-auto object-contain
              filter drop-shadow-[0_0_18px_rgba(74,122,96,0.45)]
              contrast-95 brightness-90
              transition-all duration-1000 ease-in-out cursor-pointer pointer-events-auto hover:brightness-105 hover:scale-[1.01]
              ${natAppearing ? 'opacity-0 translate-y-4 scale-95 blur-sm' : 'opacity-90 translate-y-0 scale-100 blur-0'}
            `}
            style={{
              // Subtle floating bobbing animation
              animation: 'natHover 4s ease-in-out infinite alternate',
            }}
          />

          {/* Ground Swirling Mist Layer */}
          <div className="absolute bottom-10 w-full h-32 bg-gradient-to-t from-[#0e1612]/80 via-[#1b2b23]/30 to-transparent pointer-events-none" />
        </div>
      )}

      {/* 1. Dedicated Interactive Sockets (3 Candle Spikes + 1 Bell Stand) */}
      <svg className="w-full h-full relative z-30 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Candle Prong 1 (Left Spike on Bronze Bowl) */}
        <polygon
          id="altar-socket-candle-1"
          points="51.2,40.0 53.8,40.0 54.0,53.0 51.0,53.0"
          className="pointer-events-auto cursor-pointer fill-transparent hover:fill-[#476756]/30 stroke-[#4a7a60]/50 hover:stroke-[#8fa89b] stroke-[0.2] transition-all"
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: candlesPlaced[0]
                ? candlesLit[0]
                  ? 'မီးညှိပြီး ဖယောင်းတိုင် #၁'
                  : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၁'
                : 'ဆူးတိုင် ၁ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်',
              x: 52.5,
              y: 45.0,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          onClick={() => handlePlaceCandle(0)}
        >
          <title>
            {candlesPlaced[0]
              ? candlesLit[0]
                ? 'မီးညှိပြီး ဖယောင်းတိုင် #၁'
                : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၁'
              : 'ဆူးတိုင် ၁ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်'}
          </title>
        </polygon>

        {/* Candle Prong 2 (Center Spike on Bronze Bowl) */}
        <polygon
          id="altar-socket-candle-2"
          points="56.2,40.0 58.8,40.0 59.0,53.0 56.0,53.0"
          className="pointer-events-auto cursor-pointer fill-transparent hover:fill-[#476756]/30 stroke-[#4a7a60]/50 hover:stroke-[#8fa89b] stroke-[0.2] transition-all"
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: candlesPlaced[1]
                ? candlesLit[1]
                  ? 'မီးညှိပြီး ဖယောင်းတိုင် #၂'
                  : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၂'
                : 'ဆူးတိုင် ၂ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်',
              x: 57.5,
              y: 45.0,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          onClick={() => handlePlaceCandle(1)}
        >
          <title>
            {candlesPlaced[1]
              ? candlesLit[1]
                ? 'မီးညှိပြီး ဖယောင်းတိုင် #၂'
                : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၂'
              : 'ဆူးတိုင် ၂ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်'}
          </title>
        </polygon>

        {/* Candle Prong 3 (Right Spike on Bronze Bowl) */}
        <polygon
          id="altar-socket-candle-3"
          points="61.2,40.0 63.8,40.0 64.0,53.0 61.0,53.0"
          className="pointer-events-auto cursor-pointer fill-transparent hover:fill-[#476756]/30 stroke-[#4a7a60]/50 hover:stroke-[#8fa89b] stroke-[0.2] transition-all"
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: candlesPlaced[2]
                ? candlesLit[2]
                  ? 'မီးညှိပြီး ဖယောင်းတိုင် #၃'
                  : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၃'
                : 'ဆူးတိုင် ၃ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်',
              x: 62.5,
              y: 45.0,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          onClick={() => handlePlaceCandle(2)}
        >
          <title>
            {candlesPlaced[2]
              ? candlesLit[2]
                ? 'မီးညှိပြီး ဖယောင်းတိုင် #၃'
                : 'မီးမညှိရသေးသော ဖယောင်းတိုင် #၃'
              : 'ဆူးတိုင် ၃ တွင် အနက်ရောင်ဖယောင်းတိုင် စိုက်မည်'}
          </title>
        </polygon>

        {/* Ceremonial Altar Offering Bowl */}
        <polygon
          id="altar-socket-bowl"
          points="50.0,58.0 65.0,58.0 63.5,70.0 51.5,70.0"
          className="pointer-events-auto cursor-pointer fill-transparent hover:fill-[#476756]/20 stroke-[#4a7a60]/30 hover:stroke-[#8fa89b] stroke-[0.2] transition-all"
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: 'အစောင့်နတ် ပူဇော်ရာ ယဇ်ခွက်',
              x: 57.5,
              y: 53.5,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          onClick={() => {
            if (candlesPlaced.filter(Boolean).length < 3) {
              sound.playError();
              setActiveMonologue("— အခမ်းအနား မပြည့်စုံသေးဘူး။ မီးမကူးခင် ဖယောင်းတိုင် သုံးတိုင် အရင်စိုက်ထားရမယ်။ —");
            } else if (!candlesLit.every(Boolean)) {
              if (inventory.includes('matchbox_three_stars')) {
                setActiveMonologue("— အနက်ရောင် ပျားဖယောင်းတိုင် သုံးတိုင် ယဇ်စင်ဆူးတိုင်တွေပေါ်မှာ အသင့်ရှိနေပြီ။ မီးခြစ်ဆံနဲ့ မီးညှိလိုက်ပါ။ —");
              } else {
                setActiveMonologue("— အနက်ရောင် ပျားဖယောင်းတိုင် သုံးတိုင် အသင့်ရှိနေပေမဲ့ မီးညှိဖို့ မီးခြစ် လိုအပ်တယ်။ —");
              }
            } else {
              setActiveMonologue("— ဖယောင်းတိုင် သုံးတိုင်စလုံး အပြာဖျော့ဖျော့ ဆာလဖာမီးတောက်နဲ့ တည်ငြိမ်အေးစက်စွာ လောင်ကျွမ်းနေတယ်။ —");
            }
          }}
        >
          <title>အစောင့်နတ် ပူဇော်ရာ ယဇ်ခွက်</title>
        </polygon>

        {/* Bell Pedestal (Circular Wooden Stand on Right) */}
        <polygon
          id="altar-socket-bell"
          points="68.0,35.0 80.0,35.0 80.5,65.0 68.0,65.0"
          className="pointer-events-auto cursor-pointer fill-transparent hover:fill-[#476756]/30 stroke-[#4a7a60]/50 hover:stroke-[#8fa89b] stroke-[0.2] transition-all"
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: hasPlacedBell
                ? allCandlesLit
                  ? '[ယဇ်ပူဇော်ရာ ခေါင်းလောင်းကို တီးမည်]'
                  : 'ယဇ်ပူဇော်ရာ ကြေးဝါခေါင်းလောင်း (တင်ထားပြီး)'
                : 'ယဇ်ပူဇော်ရာ ကြေးဝါခေါင်းလောင်းကို တင်မည်',
              x: 74.0,
              y: 40.0,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          onClick={handlePlaceBell}
        >
          <title>
            {hasPlacedBell
              ? allCandlesLit
                ? '[ယဇ်ပူဇော်ရာ ခေါင်းလောင်းကို တီးမည်]'
                : 'ယဇ်ပူဇော်ရာ ကြေးဝါခေါင်းလောင်း (တင်ထားပြီး)'
              : 'ယဇ်ပူဇော်ရာ ကြေးဝါခေါင်းလောင်းကို တင်မည်'}
          </title>
        </polygon>
      </svg>

      {/* 3 Altar Candles with Animated Flames */}
      <div className="absolute inset-0 pointer-events-none z-25">
        {candlesPlaced.map((isPlaced, index) => {
          if (!isPlaced) return null;

          // Positioning offsets matching the 3 bowl prongs: Left (52.2%), Center (57.2%), Right (62.2%)
          const leftOffsets = ['52.2%', '57.2%', '62.2%'];
          const isLit = candlesLit[index];

          return (
            <div
              key={`candle-rendered-${index}`}
              className="absolute -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-500"
              style={{ left: leftOffsets[index], top: '44.5%' }}
            >
              {/* Animated Pale Blue/Gold Flame — centered directly on wick tip */}
              {isLit && (
                <div className="relative flex flex-col items-center justify-end h-5 -mb-1">
                  {/* Outer flame glow */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-cyan-400/20 blur-sm" />
                  {/* Inner flame teardrop */}
                  <div className="relative w-2 h-4 rounded-full bg-gradient-to-t from-amber-400 via-yellow-200 to-cyan-100 shadow-[0_0_8px_rgba(100,220,255,0.8)] animate-pulse" />
                </div>
              )}

              {/* Black Beeswax Candle Body */}
              <div className="w-2.5 h-11 bg-gradient-to-r from-[#1c1c1b] via-[#2c2e2c] to-[#141514] rounded-t-sm shadow-md border-t border-white/10 relative">
                {/* Wick — centered on candle top */}
                <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0.5 h-1.5 bg-neutral-900 rounded-sm" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Scaled Ceremonial Bronze Hand-Bell */}
      {hasPlacedBell && (
        <div
          className="absolute pointer-events-none z-25 -translate-x-1/2 transition-all duration-700 ease-out"
          style={{ left: '73.8%', top: '45.0%' }}
        >
          {/* Bell Silhouette / SVG Render */}
          <div className="relative flex flex-col items-center">
            {/* Top Ornamental Finial / Handle */}
            <div className="w-1.5 h-4 bg-gradient-to-r from-[#5a482b] via-[#8c7447] to-[#473921] rounded-t" />
            <div className="w-3 h-1 bg-[#8c7447] rounded-sm" />
            
            {/* Bell Body Flaring Downward */}
            <div
              className="w-8 h-10 bg-gradient-to-r from-[#3d311d] via-[#7d663d] to-[#302616] rounded-t-xl border-t border-amber-300/30 shadow-lg relative flex items-end justify-center"
              style={{
                clipPath: 'polygon(20% 0%, 80% 0%, 100% 90%, 90% 100%, 10% 100%, 0% 90%)',
              }}
            >
              {/* Etched Spirit Runes / Highlight */}
              <div className="w-6 h-0.5 mb-2 bg-[#a38652]/60 rounded-full" />
              {/* Clapper tip slightly visible */}
              <div className="w-1.5 h-1.5 rounded-full bg-[#1c1409] -mb-1" />
            </div>

            {/* Bell Drop Shadow on Stand */}
            <div className="w-10 h-2 bg-black/50 blur-[2px] rounded-full mt-0.5" />
          </div>
        </div>
      )}

      {/* Interactive Ring Bell Trigger */}
      {hasPlacedBell && candlesLit.every(Boolean) && (
        <button
          onClick={handleRingBell}
          onMouseEnter={() => {
            sound.playMenuHover();
            setHoveredSocket({
              text: '[ကြေးခေါင်းလောင်း လှုပ်ခတ်ရန်]',
              x: 74.0,
              y: 40.0,
            });
          }}
          onMouseLeave={() => setHoveredSocket(null)}
          title="ကြေးခေါင်းလောင်း လှုပ်ခတ်ရန်"
          className="absolute z-30 cursor-pointer pointer-events-auto group"
          style={{ left: '68.0%', top: '42.0%', width: '12%', height: '24%' }}
        >
          <span className="sr-only">ကြေးခေါင်းလောင်း လှုပ်ခတ်မည်</span>
          {/* Subtle pulsing highlight around the bell */}
          <div className="w-full h-full rounded-none group-hover:bg-amber-400/10 transition-all duration-300" />
        </button>
      )}

      {/* Floating Dynamic Tooltip Badge */}
      {hoveredSocket && (
        <span
          className="absolute px-2.5 py-1 rounded-none bg-[#020504]/90 text-xs font-burmese text-[#b1d4c2] whitespace-nowrap pointer-events-none -translate-x-1/2 -translate-y-full mb-2 z-40 transition-all duration-150 leading-[1.75]"
          style={{
            left: `${hoveredSocket.x}%`,
            top: `${hoveredSocket.y}%`,
          }}
        >
          {hoveredSocket.text}
        </span>
      )}

      {/* 2. BOTTOM HUD: Left Dock (Minigame / Ritual Actions) */}
      {!isNatDialogueOpen && !dialogueState.active && (
        <div className="absolute bottom-4 inset-x-4 z-40 flex items-end justify-between gap-6 pointer-events-none">
          {/* LEFT DOCK: Match-Striking Minigame Card / Ritual Action Banners */}
          <div className="w-full max-w-sm pointer-events-auto">
            <AnimatePresence mode="wait">
              {/* Only render ignition panel when all 3 spikes actually have candles mounted AND matches exist */}
              {candlesPlaced.filter(Boolean).length === 3 &&
                !candlesLit.every(Boolean) &&
                inventory.includes('matchbox_three_stars') && (
                <motion.div
                  key="match-striking-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="p-3.5 rounded-none bg-[#020504]/95 backdrop-blur-md space-y-2 pointer-events-auto"
                >
                  <div className="flex items-center justify-between text-xs font-burmese tracking-wider text-[#b1d4c2] uppercase leading-[1.75]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      ယဇ်ပူဇော်ရာ မီးညှိခြင်း
                    </span>
                    <span className="text-[#6ea889] font-semibold font-burmese leading-[1.75]">
                      မီးခြစ်ဆံ <span className="font-mono tabular-nums">{matchesRemaining}</span> ချောင်း ကျန်သည်
                    </span>
                  </div>

                  {/* Fail rate & composure stat bar */}
                  <div className="flex items-center justify-between text-xs font-burmese text-stone-400 bg-black/60 px-2.5 py-1 rounded-none leading-[1.75]">
                    <span>
                      စိတ်တည်ငြိမ်မှု - <strong className="text-amber-300 font-mono tabular-nums">{composure}%</strong>
                    </span>
                    <span>
                      မအောင်မြင်နိုင်ခြေ - <strong className="text-stone-300 font-mono tabular-nums">{failRateDisplay}%</strong>
                    </span>
                  </div>

                  <button
                    onClick={handleStrikeMatch}
                    className="w-full py-2 px-3 rounded-none bg-[#101c15] hover:bg-[#193828] text-[#e0f0e7] font-burmese text-xs font-bold tracking-wider leading-[1.75] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-400" />
                    <span>မီးခြစ်ဆံ ခြစ်မည် (<span className="tabular-nums font-mono">{litCount}</span>/၃ မီးလောင်နေ)</span>
                  </button>
                </motion.div>
              )}

              {/* Altar Prepared • Pacification Rite (When ready to ring bell) */}
              {ritualReadyToRing && !natSummoned && !isNatManifested && (
                <motion.div
                  key="bell-ready-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="p-3.5 rounded-none bg-[#020504]/95 backdrop-blur-md space-y-2 text-[#c2d6cc]"
                >
                  <div className="flex items-center gap-2 font-burmese leading-[1.75]">
                    <Sparkles className="w-3.5 h-3.5 text-[#c7a458] animate-spin" />
                    <span className="text-xs font-bold text-[#c7a458] uppercase tracking-wider">
                      ယဇ်စင် ပြင်ဆင်ပြီး • နတ်ပူဇော်ပသမှု အခမ်းအနား
                    </span>
                  </div>
                  <div className="text-xs font-burmese text-[#b1d4c2]/80 leading-[1.75]">
                    ဖယောင်းတိုင်များသည် အေးစက်သောအပြာဖျော့ရောင်ဖြင့် လောင်ကျွမ်းနေသည်။ အစောင့်နတ်ကို ဖိတ်ခေါ်ရန် ကြေးဝါခေါင်းလောင်းကို တီးခတ်ပါ။
                  </div>
                  <button
                    onClick={handleRingBell}
                    className="w-full py-2 px-3 rounded-none bg-[#193828] hover:bg-[#29543e] text-[#e0f0e7] font-burmese text-xs font-bold tracking-wider uppercase leading-[1.75] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Bell className="w-3.5 h-3.5 fill-current text-[#c7a458]" />
                    <span>ယဇ်ပူဇော်ရာ ခေါင်းလောင်းကို တီးမည်</span>
                  </button>
                </motion.div>
              )}

              {/* Guardian Nat Awakened Banner (When Nat is awakened and dialogue is closed) */}
              {(natSummoned || isNatManifested) && !isNatDialogueOpen && (
                <motion.div
                  key="nat-awakened-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="p-3.5 rounded-none bg-[#020504]/95 backdrop-blur-md space-y-2 text-[#c2d6cc]"
                >
                  <div className="flex items-center gap-2 font-burmese leading-[1.75]">
                    <Sparkles className="w-3.5 h-3.5 text-[#6ea889] animate-spin" />
                    <span className="text-xs font-bold text-[#6ea889] uppercase tracking-wider">
                      အစောင့်နတ် နိုးထလာပြီ
                    </span>
                  </div>
                  <div className="text-xs font-burmese text-[#b1d4c2]/80 leading-[1.75]">
                    အေးစက်သော ဆာလဖာမီးတောက်များ တည်ငြိမ်စွာ လောင်ကျွမ်းနေသည်။ အစောင့်နတ် ကိုယ်ထင်ပြလာပြီ။ စင်္ကြံလမ်းသို့ပြန်ပြီး အဆောင်မှူးအခန်းကို စစ်ဆေးပါ။
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        sound.playGhostWhisper();
                        setIsNatDialogueOpen(true);
                      }}
                      className="flex-1 py-1.5 px-2 rounded-none bg-[#101c15] hover:bg-[#193828] text-[#b1d4c2] hover:text-[#e0f0e7] font-burmese text-xs font-bold tracking-wider uppercase leading-[1.75] transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                    >
                      <span>နတ်နှင့် စကားပြောမည်</span>
                    </button>
                    <button
                      onClick={() => {
                        sound.playMenuSelect();
                        if (natSummoned || isNatManifested) {
                          handleConcludeNatAudience();
                        } else {
                          setPhase3Location('prayer_room_main');
                        }
                      }}
                      className="flex-1 py-1.5 px-2 rounded-none bg-[#101c15] hover:bg-[#193828] text-[#b1d4c2] hover:text-[#e0f0e7] font-burmese text-xs font-bold tracking-wider uppercase leading-[1.75] transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                    >
                      <span>ပြန်ထွက်မည်</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Cinematic Borderless Thought Engine Monologue */}
      {!isNatDialogueOpen && (
        <ThoughtLine
          message={activeMonologue}
          onDismiss={() => setActiveMonologue(null)}
        />
      )}

      {/* 5. Guardian Nat Interrogation Dialogue System */}
      <AnimatePresence>
        {isNatDialogueOpen && (
          <NatDialogueView
            composure={composure}
            setComposure={setComposure}
            applyDamage={applyDamage}
            inventory={inventory}
            characterName={getCharacterProfile(selectedCharacterId || 'moe_stheinkha').name}
            characterPortrait={getCharacterFearBustSrc(selectedCharacterId || 'moe_stheinkha')}
            selectedCharacterId={selectedCharacterId || 'moe_stheinkha'}
            onConcludeAudience={handleConcludeNatAudience}
            onTabooStrike={(remaining) => {
              setCandlesLit([remaining >= 1, remaining >= 2, remaining >= 3]);
            }}
            onBanished={() => {
              setIsNatDialogueOpen(false);
              setIsNatManifested(false);
              setNatSummoned?.(false);
              setCandlesLit([false, false, false]);
              setPhase3Location('east_fork');
              setActiveMonologue(
                '— အစောင့်နတ်သည် ဖယောင်းတိုင် ၃ တိုင်စလုံးကို မှုတ်ငြှိမ်းလိုက်ပြီး မင်းအား နတ်စင်ရှေ့မှ အတင်းနှင်ထုတ်လိုက်သည်။ —'
              );
            }}
            addDiscoveredClue={addDiscoveredClue}
            discoveredClues={discoveredClues}
            unlockedClues={unlockedClues ?? discoveredClues}
            initialOpeningComplete={Boolean(hasConsultedNat || natSummoned)}
            askedTopics={askedTopics}
            setAskedTopics={setAskedTopics}
            applyComposureShock={applyComposureShock}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PrayerAltarView;
