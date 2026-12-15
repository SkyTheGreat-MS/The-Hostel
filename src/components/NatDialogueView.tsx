import React, { useState, useEffect } from 'react';
import { sound } from '../engine/audioEngine';
import {
  NatInquiryOption,
  NatKnowledgeTier,
  NatTopicDef,
  NAT_TOPIC_REGISTRY,
  NatKnowledgeEntry,
  NAT_KNOWLEDGE_BASE,
  getNatKnowledge,
} from '../types';
import { AlertTriangle, ChevronRight, Lock } from 'lucide-react';

export {
  type NatKnowledgeTier,
  type NatTopicDef,
  NAT_TOPIC_REGISTRY,
  type NatKnowledgeEntry,
  NAT_KNOWLEDGE_BASE,
  getNatKnowledge,
};

export interface CaseNoteItem {
  id: string;
  title: string;
  category?: string;
  snippet?: string;
  location?: string;
  description?: string;
}

export interface NatDialogueViewProps {
  composure: number;
  setComposure: React.Dispatch<React.SetStateAction<number>>;
  applyDamage?: (amount: number, type: 'physical' | 'mental', source?: string) => void;
  onConcludeAudience: () => void;
  characterName?: string;
  characterPortrait?: string;
  selectedCharacterId?: string;
  addDiscoveredClue?: (clueId: string) => void;
  discoveredClues?: string[];
  unlockedClues?: string[];
  initialOpeningComplete?: boolean;
  askedTopics?: string[];
  setAskedTopics?: React.Dispatch<React.SetStateAction<string[]>>;
  applyComposureShock?: (amount: number) => void;
  /** Fired when the player names a forbidden thing; reports how many altar candles remain lit. */
  onTabooStrike?: (candlesRemaining: number) => void;
  /** Fired when the audience ends in banishment (composure/soul spent). */
  onBanished?: () => void;
  /** True when rendered over the 3D viewport, which already stages Nat in-scene. */
  is3DOverlay?: boolean;
  // Kept for backward compatibility with older cross-examination callers.
  inventory?: string[];
  caseNotes?: CaseNoteItem[];
  onSelectTarget?: (targetId: string, type: 'item' | 'clue') => void;
  activeResponse?: string;
}

export type NatDialogueProps = NatDialogueViewProps;

export interface NatInquiryWithClue extends NatInquiryOption {
  /** Case-note record unlocked by this testimony (omitted for taboo answers). */
  clueId?: string;
}

/**
 * The Rule of Five Questions: three hard truths the mortal eye could never find,
 * one deliberate deceit, and one forbidden name that must never be spoken.
 * Every answer feeds the Nat — she eats the player's fear (Composure/Mind).
 */
export const NAT_INQUIRIES: NatInquiryWithClue[] = [
  {
    id: 'inquiry_pacify_may',
    label:
      'မေ့ရဲ့ ဝိညာဉ်က ဘာလို့ အမှောင်ထဲမှာ လူတိုင်းကို တိုက်ခိုက်နေတာလဲ၊ သူမ ဘာကို စောင့်နေတာလဲ။',
    playerLine:
      'မေ့ရဲ့ ဝိညာဉ်က ဘာလို့ အမှောင်ထဲမှာ လူတိုင်းကို တိုက်ခိုက်နေတာလဲ၊ သူမ ဘာကို စောင့်နေတာလဲ။',
    clueId: 'nat_clue_pacify_may',
    mindCost: 10,
    natResponses: [
      {
        text:
          'သူမက သူ့အရိပ်က သူ့ကို သစ္စာဖောက်သွားတယ်လို့ ထင်ပြီး သေဆုံးခဲ့ရတာ။ ဒီအမှောင်ထဲမှာ အသက်ရှင်နေသူတိုင်းရဲ့ ခြေသံကို လူသတ်သမားလို့ပဲ မြင်နေတယ်။ သူမက ဝရန်တာပေါ်မှာ အတိတ်က သီချင်းသံတစ်ပုဒ်နဲ့... သူ့လက်ထဲ မရောက်လိုက်တဲ့ စာတစ်စောင်ကို စောင့်နေတုန်းပဲ။ သီချင်းသံကို ပြန်ဖွင့်ပေးပြီး စန္ဒာခိုးသွားမှာ ကြောက်နေတဲ့ အဲဒီစာကို ပြန်ပေးလိုက်မှ သူမရဲ့ အမျက်ဒေါသ ခေတ္တငြိမ်သက်လိမ့်မယ်။',
        veracity: 'truth',
        caseNoteSnippet:
          'May mistakes everyone for her killer. Powering the balcony radio and handing her Ko Zaw\'s letter will calm her.',
        spritePose: 'pensive',
      },
    ],
  },
  {
    id: 'inquiry_pink_shirt_killer',
    label:
      'ကိုဇော်က ပန်းရောင်ကို မုန်းတယ်ဆိုရင် ရေချိုးခန်းထဲမှာ ဝှက်ထားတဲ့ သွေးစွန်းပန်းရောင်အင်္ကျီက ဘယ်သူ့ဟာလဲ။',
    playerLine:
      'ကိုဇော်က ပန်းရောင်ကို မုန်းတယ်ဆိုရင် ရေချိုးခန်းထဲမှာ ဝှက်ထားတဲ့ သွေးစွန်းပန်းရောင်အင်္ကျီက ဘယ်သူ့ဟာလဲ။',
    clueId: 'nat_clue_true_killer',
    mindCost: 10,
    natResponses: [
      {
        text:
          'ဟား... မျက်စိရှင်သားပဲ သေမျိုး။ ယောက်ျားတစ်ယောက်ရဲ့ လက်လည်း မဟုတ်ဘူး၊ သူစိမ်းလည်း မဟုတ်ဘူး။ တတိယမြောက် ရေချိုးခန်းက အခန်း ၄B မှာ အတူနေခဲ့တဲ့ ညီအစ်မနှစ်ယောက်ကို မှတ်မိနေတယ်။ မေက လျှို့ဝှက်စာတွေကို သိသွားတဲ့ညမှာ... ညတိုင်း သူ့ဆံပင်ကို ကျစ်ပေးခဲ့တဲ့ လက်တွေကပဲ သူ့လည်ပင်းကို ညှစ်သတ်ခဲ့တာ။ ချစ်သူရဲ့ သဝန်တိုမှုကို မရှာနဲ့... အခန်းဖော်ရဲ့ ကြောက်ရွံ့မှုကိုသာ ရှာ။',
        veracity: 'truth',
        caseNoteSnippet:
          'Ko Zaw did not kill May. Her roommate Sandar strangled her in Washroom Stall 3 after May discovered Sandar\'s secret affair.',
        spritePose: 'warning',
      },
    ],
  },
  {
    id: 'inquiry_true_exit',
    label:
      'အပြင်ပင်မသံပန်းဂိတ်တံခါးကို သံကြိုးခတ်ပိတ်ထားတယ်။ ၁၉၉၈ ထဲ ပိတ်မိနေတဲ့သူက ၂၀၂၆ ကို ဘယ်လိုပြန်သွားနိုင်မလဲ။',
    playerLine:
      'အပြင်ပင်မသံပန်းဂိတ်တံခါးကို သံကြိုးခတ်ပိတ်ထားတယ်။ ၁၉၉၈ ထဲ ပိတ်မိနေတဲ့သူက ၂၀၂၆ ကို ဘယ်လိုပြန်သွားနိုင်မလဲ။',
    clueId: 'nat_clue_subterranean_exit',
    mindCost: 10,
    natResponses: [
      {
        text:
          'လူမိုက်တွေက အမြဲတမ်း သံပန်းဂိတ်တံခါးကိုပဲ တွန်းဖွင့်နေတတ်ကြတယ်။ မင်းတို့ရဲ့ ဝိညာဉ်ချည်ကြိုးက ခြံစည်းရိုးအပြင်မှာ မရှိဘူး... မြေကြီးအောက်မှာ သွေးထွက်နေတာ။ လှေကားကနေ အောက်ဆင်းနိုင်တဲ့အခါ ရေလျှံနေတဲ့ မြေအောက်ခန်းဘက်ကို သွားပါ။ ဩဂုတ် ၁၂ ရက်နေ့က အသံသွင်းထားတဲ့ တိပ်ခွေကို ရှာပါ။ အခန်း ၁၀၁ အောက်က ရေမြောင်းပေါက်နေရာမှာပဲ နှစ်ကာလနှစ်ခု ပြန်ဆုံနိုင်မယ်။',
        veracity: 'truth',
        caseNoteSnippet:
          'The courtyard gate cannot be opened. Escape to 2026 requires descending below the grounds with May\'s August 12 cassette tape toward Room 101.',
        spritePose: 'pensive',
      },
    ],
  },
  {
    id: 'inquiry_locker_14_key',
    label: 'လော့ကာ ၁၄ ရဲ့ သော့ကို ဘယ်မှာ ဝှက်ထားသလဲ။',
    playerLine: 'လော့ကာ ၁၄ ရဲ့ သော့ကို ဘယ်မှာ ဝှက်ထားသလဲ။',
    clueId: 'nat_testimony_locker_key',
    mindCost: 15,
    natResponses: [
      {
        text:
          'အလွယ်လမ်းကို လိုချင်တယ်ပေါ့... ကောင်းပြီလေ။ အဲဒီကြေးသော့ကို ထမင်းစားဆောင်နောက်က အမှိုက်မီးရှို့ဖိုထဲ ပစ်ချပြီး ပြာဖြစ်အောင် မီးရှို့ပစ်လိုက်ပြီ။ လိုက်ရှာမနေနဲ့တော့... မင်း လော့ကာ ၁၄ ကို ဘယ်တော့မှ ဖွင့်နိုင်မှာ မဟုတ်ဘူး။',
        veracity: 'deceit',
        caseNoteSnippet:
          '[DECEIT SUSPECTED] Nat claimed Key 14 was incinerated behind the mess hall. Contradicts Locker 32 notes confirming May carries the key around her neck.',
        spritePose: 'pensive',
      },
    ],
  },
  {
    id: 'inquiry_banyan_well',
    label: 'ညောင်ပင်အောက်က ရေတွင်းခြောက်အောက်ခြေမှာ ဘာမြှုပ်ထားတာလဲ။',
    playerLine: 'ညောင်ပင်အောက်က ရေတွင်းခြောက်အောက်ခြေမှာ ဘာမြှုပ်ထားတာလဲ။',
    mindCost: 20,
    natResponses: [
      {
        text:
          'တိတ်စမ်း! ညောင်ပင်မြစ်ဆုံအောက်က ခမ်းခြောက်နေတဲ့ ရေတွင်းဝအကြောင်း နာမည်မတပ်နဲ့! နောက်တစ်ခါ ထပ်ပြောရင် မင်းရဲ့ ဝိညာဉ်ကို အဲဒီတွင်းနက်ထဲ ဆွဲချပြီး သူမနဲ့အတူ မှောင်မိုက်ထဲမှာ နှစ်မြှုပ်ပစ်မယ်!',
        veracity: 'forbidden_silence',
        caseNoteSnippet:
          '[TRAUMA] The Guardian Nat violently forbids naming the Banyan Wellhead.',
        spritePose: 'warning',
      },
    ],
  },
];

export const NAT_CLOSING_LINE =
  'ဒီညအတွက်တော့ မင်းရဲ့ ကြောက်ရွံ့မှုတွေက ငါ့ကို အားပြည့်စေခဲ့ပြီ။ စင်္ကြံလမ်းတွေပေါ်မှာ သတိထားလျှောက်ပါ... ဒီအခန်းအပြင်ဘက်မှာ ကြေးခေါင်းလောင်းက မင်းကို ကာကွယ်ပေးနိုင်မှာ မဟုတ်ဘူး။';

export const NAT_BANISHMENT_LINE =
  'မင်းရဲ့ ဝိညာဉ် ကုန်ခမ်းသွားပြီ။ ၁၉၉၈ ခုနှစ်ကနေ ကြိုက်ဆိုပါတယ်... ထာဝရအတွက်ပေါ့။';

export interface OpeningSequenceItem {
  speaker: string;
  text: string;
  pose: 'neutral' | 'pensive' | 'warning';
}

export const OPENING_SEQUENCE: OpeningSequenceItem[] = [
  {
    speaker: 'Hostel Guardian Nat',
    text:
      'သေဆုံးသွားတဲ့ နှစ်ကာလထဲမှာ ကြေးခေါင်းလောင်းကို တီးရဲတယ်ပေါ့... ဝိညာဉ်လောကရဲ့ အမှန်တရားကို သိချင်သလား။ ဒါဆိုရင်တော့ အဖိုးအခ ပေးရမယ်။ မင်းသိချင်တဲ့ အရာအတွက် မင်းရဲ့ ဝိညာဉ်ကို ပေးဆပ်ရလိမ့်မယ်။',
    pose: 'pensive',
  },
  {
    speaker: 'Moe',
    text:
      '၁၉၉၈ ခုနှစ်ထဲမှာ သေဖို့ လာခဲ့တာ မဟုတ်ဘူး။ ဒီသံသရာကနေ ဘယ်လိုလွတ်မြောက်ရမလဲ ပြောပြပါ။',
    pose: 'neutral',
  },
  {
    speaker: 'Hostel Guardian Nat',
    text:
      'မင်းရဲ့ ကြောက်ရွံ့မှုအနံ့က ချိုမြိန်လိုက်တာ... အဲဒါက ငါ့ကို အသက်ဆက်ပေးနေတာပဲ။ မေးခွန်း ငါးခု မေးခွင့်ပေးမယ်။ ဒါပေမဲ့ ငါ့နှုတ်ကို ဒီအဆောင်ရဲ့ အရိပ်တွေက ချည်နှောင်ထားတယ်။ ကိုယ်တိုင် ရှာတွေ့နိုင်တဲ့ အရာတွေ ဒါမှမဟုတ် မမေးသင့်တဲ့ နာမည်တွေကို မေးမိရင်တော့... မင်းရဲ့ စိတ်ဝိညာဉ်ကို အကုန်စုပ်ယူပစ်မယ်။',
    pose: 'warning',
  },
];

export const NatDialogueView: React.FC<NatDialogueViewProps> = ({
  composure,
  setComposure,
  onConcludeAudience,
  characterName = 'Moe',
  characterPortrait = '/assets/characters/moe_fear_bust.png',
  addDiscoveredClue,
  discoveredClues = [],
  unlockedClues,
  initialOpeningComplete = false,
  askedTopics: externalAskedTopics,
  setAskedTopics: externalSetAskedTopics,
  applyComposureShock: propApplyComposureShock,
  onTabooStrike,
  onBanished,
  is3DOverlay = false,
  activeResponse,
}) => {
  const [openingStep, setOpeningStep] = useState<number>(0);
  const [isOpeningComplete, setIsOpeningComplete] = useState<boolean>(initialOpeningComplete);
  const [currentPose, setCurrentPose] = useState<'neutral' | 'pensive' | 'warning'>(
    initialOpeningComplete ? 'warning' : OPENING_SEQUENCE[0].pose
  );
  const [activeResponseText, setActiveResponseText] = useState<string>(
    activeResponse || 'မင်းရဲ့ ကြောက်ရွံ့မှုအနံ့က ချိုမြိန်လိုက်တာ... မေးခွန်း ငါးခု။ ကိုယ်တိုင် ရှာမတွေ့နိုင်တာကိုသာ မေးပါ။'
  );
  const [isShuddering, setIsShuddering] = useState<boolean>(false);
  const [isScreenGlitching, setIsScreenGlitching] = useState<boolean>(false);
  const [isBanished, setIsBanished] = useState<boolean>(false);
  const [candlesRemaining, setCandlesRemaining] = useState<number>(3);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [localAskedTopics, setLocalAskedTopics] = useState<string[]>([]);

  const askedTopics = externalAskedTopics ?? localAskedTopics;
  const effectiveClues = unlockedClues ?? discoveredClues;

  const askedCount = NAT_INQUIRIES.filter((inquiry) => askedTopics.includes(inquiry.id)).length;
  const remainingCount = NAT_INQUIRIES.length - askedCount;

  const [isDialogueActive, setIsDialogueActive] = useState<boolean>(initialOpeningComplete);

  // Sync external activeResponse if provided
  useEffect(() => {
    if (activeResponse) {
      setActiveResponseText(activeResponse);
    }
  }, [activeResponse]);

  // Drain Composure/Mind. Prefer the parent shock callback so it can own clamping.
  const drainMind = (amount: number) => {
    if (propApplyComposureShock) {
      propApplyComposureShock(amount);
    } else {
      setComposure((prev) => Math.max(0, Number((prev - amount).toFixed(1))));
    }
  };

  useEffect(() => {
    if (!isDialogueActive) {
      const timer = setTimeout(() => {
        setIsDialogueActive(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isDialogueActive]);

  // Accelerated Composure Decay: -1 every 8s while the inquiry screen is open
  useEffect(() => {
    if (!isOpeningComplete || isBanished || isClosing) return;

    const timer = setInterval(() => {
      drainMind(1);
    }, 8000);

    return () => clearInterval(timer);
  }, [isOpeningComplete, isBanished, isClosing, setComposure]);

  // Advance scripted opening sequence
  const handleAdvanceOpening = () => {
    sound.playMenuSelect();
    const nextStep = openingStep + 1;
    if (nextStep < OPENING_SEQUENCE.length) {
      setOpeningStep(nextStep);
      setCurrentPose(OPENING_SEQUENCE[nextStep].pose);
    } else {
      setIsOpeningComplete(true);
      setCurrentPose('warning');
    }
  };

  // Ask one of the five questions: feed the Nat
  const handleAskInquiry = (inquiry: NatInquiryWithClue) => {
    if (isBanished || isClosing) return;
    if (askedTopics.includes(inquiry.id)) {
      sound.playError();
      return;
    }

    const cost = inquiry.mindCost ?? 10;
    const firstResponse = inquiry.natResponses[0];
    const nextComposure = Math.max(0, Number((composure - cost).toFixed(1)));

    // 1. Track the question (persisted across visits when a setter is supplied)
    const updated = [...askedTopics, inquiry.id];
    if (externalSetAskedTopics) {
      externalSetAskedTopics(updated);
    }
    setLocalAskedTopics(updated);

    // 2. Feed the Nat
    drainMind(cost);

    // 3. Speak the answer
    setActiveResponseText(firstResponse.text);
    setCurrentPose(firstResponse.spritePose ?? 'neutral');

    if (firstResponse.veracity === 'forbidden_silence') {
      try {
        sound.playGhostScreech();
      } catch {}
      setIsShuddering(true);
      setIsScreenGlitching(true);
      const nextCandles = Math.max(0, candlesRemaining - 1);
      setCandlesRemaining(nextCandles);
      onTabooStrike?.(nextCandles);
      setTimeout(() => {
        setIsShuddering(false);
        setIsScreenGlitching(false);
      }, 900);
    } else if (firstResponse.veracity === 'deceit') {
      try {
        sound.playEerieHum();
      } catch {}
    } else {
      try {
        sound.playMenuSelect();
      } catch {}
    }

    // 4. Log the testimony unless it is a taboo (which yields no note)
    if (inquiry.clueId && addDiscoveredClue && !effectiveClues.includes(inquiry.clueId)) {
      addDiscoveredClue(inquiry.clueId);
    }

    // 5. Mind collapse: the soul is spent, 1998 keeps the player
    if (nextComposure <= 0) {
      setIsBanished(true);
      setTimeout(() => {
        setActiveResponseText(NAT_BANISHMENT_LINE);
        setCurrentPose('warning');
        setIsScreenGlitching(true);
        setTimeout(() => setIsScreenGlitching(false), 1400);
      }, 1100);
      if (onBanished) {
        setTimeout(() => onBanished(), 2000);
      }
    }
  };

  // Global dialogue advance for Enter / Space keys
  const handleAdvanceDialogue = () => {
    if (!isOpeningComplete) {
      handleAdvanceOpening();
    } else {
      handleEndAudience();
    }
  };

  // Keyboard navigation: Enter / Space advances opening; keys 1-5 ask questions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (!isOpeningComplete) {
          e.preventDefault();
          handleAdvanceOpening();
        }
      } else if (isOpeningComplete && e.key >= '1' && e.key <= '5') {
        const inquiry = NAT_INQUIRIES[parseInt(e.key, 10) - 1];
        if (inquiry) {
          e.preventDefault();
          handleAskInquiry(inquiry);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpeningComplete, openingStep, askedTopics, isBanished, isClosing, composure]);

  // Conclude audience with the Nat
  const handleEndAudience = () => {
    if (isBanished) {
      onConcludeAudience();
      return;
    }

    // The 5th answer earns her farewell line before the audience ends.
    if (!isClosing && askedCount >= NAT_INQUIRIES.length) {
      setIsClosing(true);
      setActiveResponseText(NAT_CLOSING_LINE);
      setCurrentPose('warning');
      try {
        sound.playGhostWhisper();
      } catch {}
      return;
    }

    try {
      sound.playMenuSelect();
    } catch {}
    onConcludeAudience();
  };

  const currentOpening = OPENING_SEQUENCE[openingStep] || OPENING_SEQUENCE[0];

  return (
    <div className="fixed inset-0 z-30 select-none animate-fade-in overflow-hidden pointer-events-none">
      {/* Ambient Dimming Overlay (2D only — the 3D scene supplies its own lighting) */}
      {!is3DOverlay && (
        <div className="fixed inset-0 z-20 bg-black/20 backdrop-blur-[1px] pointer-events-none transition-opacity duration-700" />
      )}

      {/* Glitch & Static Overlay for Forbidden Silence / Taboo */}
      {isScreenGlitching && (
        <div className="fixed inset-0 z-50 pointer-events-none bg-rose-950/40 mix-blend-screen animate-pulse flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-500/20 via-black/60 to-transparent" />
          <div className="absolute inset-0 opacity-40 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,255,255,0.25)_3px,transparent_4px)]" />
          <div className="font-burmese text-rose-300 font-bold text-sm px-4 py-2 bg-black/80 rounded-none leading-[1.75]">
            [ပကတိတရား ချိုးဖောက်မှု • တားမြစ်ထားသော စကားလုံးကို ရေရွတ်ခြင်း]
          </div>
        </div>
      )}

      {/* Soul Spent — Banishment Overlay */}
      {isBanished && (
        <div className="fixed inset-0 z-40 pointer-events-none bg-black/70 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-900/30 via-black/80 to-black" />
          <p className="relative font-burmese text-lg md:text-xl text-rose-200/90 text-center px-8 leading-[1.75] tracking-wide">
            မင်းရဲ့ ဝိညာဉ် ကုန်ခမ်းသွားပြီ... ၁၉၉၈ ခုနှစ် က မင်းကို သိမ်းပိုက်လိုက်ပြီ။
          </p>
        </div>
      )}

      {/* Shudder keyframes style */}
      <style>{`
        @keyframes natShudder {
          0% { transform: translate(0, 0) rotate(0deg); }
          20% { transform: translate(-5px, 3px) rotate(-1.5deg); }
          40% { transform: translate(5px, -3px) rotate(1.5deg); }
          60% { transform: translate(-4px, -2px) rotate(-1deg); }
          80% { transform: translate(4px, 2px) rotate(1deg); }
          100% { transform: translate(0, 0) rotate(0deg); }
        }
        .animate-shudder {
          animation: natShudder 0.15s ease-in-out infinite;
        }
      `}</style>

      {/* Character Staging — hidden when the 3D scene already stages Nat */}
      {!is3DOverlay && (
      <div className="fixed inset-x-0 bottom-0 top-14 z-30 pointer-events-none flex justify-between items-end px-8 md:px-16">
        {/* Left: Player Character (Selected Character) — No label box */}
        <div
          className={`relative mb-40 pointer-events-auto transition-all duration-700 ease-out ${
            isDialogueActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
          }`}
        >
          <img
            src={characterPortrait}
            onError={(e) => {
              e.currentTarget.src = '/assets/msk_2.png';
            }}
            alt={characterName || 'Moe'}
            className="h-[50vh] max-h-[520px] w-auto object-contain object-bottom -scale-x-100 drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] filter contrast-[1.05] brightness-75 saturate-[0.85]"
          />
        </div>

        {/* Right: Guardian Nat — Larger, Upper Body / Bust Crop */}
        <div
          className={`relative flex flex-col items-center pointer-events-auto transition-all duration-700 ease-out ${
            isDialogueActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
          } ${isShuddering ? 'animate-shudder' : ''}`}
        >
          <div className="absolute top-1/3 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="h-[70vh] max-h-[680px] overflow-hidden flex items-start justify-center">
            <img
              src={`/assets/characters/guardian_nat_${currentPose || 'warning'}.png`}
              onError={(e) => {
                e.currentTarget.src = '/assets/characters/guardian_nat_neutral.png';
              }}
              alt="Hostel Guardian Nat"
              className="h-[95vh] max-h-[900px] w-auto object-cover object-top filter drop-shadow-[0_0_25px_rgba(74,122,96,0.45)] brightness-95"
            />
          </div>
          <div className="mt-2 px-3 py-1 rounded-none bg-[#020504]/90 text-center">
            <span className="font-serif italic text-xs text-[#78b394] tracking-widest block">
              Hostel Guardian Nat
            </span>
            <span className="font-mono text-[9px] text-[#4a6b58] uppercase">
              Territorial Spirit
            </span>
          </div>
        </div>
      </div>
      )}

      {/* Bottom Zone: Interrogation Dialogue Box */}
      {!isOpeningComplete ? (
        /* Opening Scripted Exchange */
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none">
          <div
            onClick={handleAdvanceOpening}
            className="w-full max-w-4xl bg-[#020504]/96 rounded-none p-5 backdrop-blur-md pointer-events-auto flex flex-col justify-between min-h-[140px] cursor-pointer group"
          >
            {/* Header: Speaker & Step */}
            <div className="flex items-center justify-between pb-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-none bg-[#4a7a60] animate-pulse" />
                <span className="font-mono text-xs tracking-wider text-[#78b394] uppercase font-semibold">
                  {currentOpening.speaker === 'Moe' ? characterName : currentOpening.speaker}
                </span>
                <span className="font-mono text-[10px] text-[#4e6b5c] tabular-nums">
                  • Step {openingStep + 1} of {OPENING_SEQUENCE.length}
                </span>
              </div>
              <span className="font-mono text-[10px] tracking-widest text-[#4d6b5c] uppercase group-hover:text-[#78b394] transition-colors">
                [Press Enter ↵ or Space to advance]
              </span>
            </div>

            {/* Spoken Response Container */}
            <div className="py-2 px-1 my-auto">
              <p className="font-burmese text-base md:text-lg text-[#e0f0e7] tracking-wide leading-[1.75] select-none">
                "{currentOpening.text}"
              </p>
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-end pt-2 mt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdvanceOpening();
                }}
                className="px-4 py-1.5 rounded-none bg-[#18261f] hover:bg-[#23382c] text-xs font-mono text-[#a3c2b2] hover:text-white uppercase tracking-wider transition-all cursor-pointer active:scale-95"
              >
                {openingStep === OPENING_SEQUENCE.length - 1 ? 'Begin Interrogation [Enter ↵]' : 'Continue [Enter ↵]'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* The Rule of Five Questions */
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none">
          <div className="w-full max-w-4xl bg-[#020504]/96 rounded-none p-5 backdrop-blur-md pointer-events-auto flex flex-col justify-between min-h-[240px]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Left Column: The Five Questions */}
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between pb-1 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-none bg-[#4a7a60] animate-pulse" />
                    <span className="font-mono text-xs tracking-wider text-[#78b394] uppercase font-semibold">
                      Rule of Five Questions
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#4e6b5c] tabular-nums">
                    {askedCount}/{NAT_INQUIRIES.length} Asked • Keys [1-5]
                  </span>
                </div>

                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {NAT_INQUIRIES.map((inquiry, index) => {
                    const asked = askedTopics.includes(inquiry.id);
                    const cost = inquiry.mindCost ?? 10;
                    const locked = asked || isBanished || isClosing;

                    return (
                      <button
                        key={inquiry.id}
                        type="button"
                        disabled={locked}
                        onClick={() => handleAskInquiry(inquiry)}
                        className={`w-full text-left p-2.5 rounded-none text-xs font-burmese flex items-start justify-between gap-2 transition-all leading-[1.75] ${
                          locked
                            ? 'bg-[#070d09] text-[#4f6a5b] cursor-not-allowed opacity-70'
                            : 'bg-[#0b140f] hover:bg-[#101c15] text-[#b1d4c2] cursor-pointer group active:scale-[0.99]'
                        }`}
                      >
                        <span className="flex items-start gap-1.5">
                          <span
                            className={`mt-0.5 shrink-0 w-4 h-4 flex items-center justify-center border text-[9px] font-mono ${
                              asked
                                ? 'border-[#2b3f34] text-[#4f6a5b]'
                                : 'border-[#4a7a60]/60 text-[#8ec0a7]'
                            }`}
                          >
                            {asked ? <Lock className="w-2.5 h-2.5" /> : index + 1}
                          </span>
                          {!asked && (
                            <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-[#6ea889] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          )}
                          <span className={asked ? 'line-through decoration-[#365244]' : 'group-hover:text-[#e0f0e7] transition-colors'}>
                            {inquiry.label}
                          </span>
                        </span>
                        <span
                          className={`shrink-0 text-[10px] font-mono tabular-nums ${
                            locked ? 'text-[#4f6a5b]' : 'text-[#ba2929] group-hover:text-[#fca5a5]'
                          }`}
                        >
                          {asked ? 'မေးပြီး' : `-${cost}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Active Spoken Response & Controls */}
              <div className="flex flex-col justify-between pl-0 md:pl-4">
                <div>
                  <div className="flex items-center justify-between pb-1 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-none bg-[#4a7a60]" />
                      <span className="font-mono text-xs tracking-wider text-[#78b394] uppercase font-semibold">
                        Hostel Guardian Nat
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#4e6b5c] uppercase">
                      {isBanished ? 'Soul Spent' : isClosing ? 'Farewell' : 'Spoken Response'}
                    </span>
                  </div>

                  {/* Spoken Response Container */}
                  <div className="py-2 px-1">
                    <p className="font-burmese text-base md:text-lg text-[#e0f0e7] tracking-wide leading-[1.75] select-none min-h-[64px]">
                      "{activeResponseText}"
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-2 mt-2 gap-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-red-400/80">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse shrink-0" />
                    <span className="font-burmese leading-tight">
                      {isBanished
                        ? 'ဝိညာဉ် ကုန်ခမ်းပြီ'
                        : `မေးခွန်း ${remainingCount} ခု ကျန် • Composure -1 / 8s`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleEndAudience}
                    className="shrink-0 px-4 py-1.5 rounded-none bg-[#18261f] hover:bg-[#23382c] text-xs font-mono text-[#a3c2b2] hover:text-white uppercase tracking-wider transition-all cursor-pointer active:scale-95"
                  >
                    {isBanished ? '၁၉၉၈ ထဲ နိုးထမည်' : isClosing ? 'ထွက်ခွာမည် [Enter ↵]' : 'Conclude Audience [Enter ↵]'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NatDialogueView;
