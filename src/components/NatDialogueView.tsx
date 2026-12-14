import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../engine/audioEngine';
import {
  StatementVeracity,
  NatInquiryOption,
  NatKnowledgeTier,
  NatTopicDef,
  NAT_TOPIC_REGISTRY,
  NatKnowledgeEntry,
  NAT_KNOWLEDGE_BASE,
  getNatKnowledge,
} from '../types';
import { ITEM_DATABASE } from '../data/gameData';
import { MASTER_CLUES } from '../ui/CaseNotesModal';
import { AlertTriangle, ChevronRight, Flame, Sparkles } from 'lucide-react';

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
  onTabooStrike?: (candlesRemaining: number) => void;
  onBanished?: () => void;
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
  // Item / Clue Presentation Cross-Examination props
  inventory?: string[];
  caseNotes?: CaseNoteItem[];
  onSelectTarget?: (targetId: string, type: 'item' | 'clue') => void;
  activeResponse?: string;
  is3DOverlay?: boolean;
}

export type NatDialogueProps = NatDialogueViewProps;

export interface NatInquiryWithClue extends NatInquiryOption {
  clueId: string;
}

export const NAT_INQUIRIES: NatInquiryWithClue[] = [
  {
    id: 'inquiry_who_haunts',
    label: 'ဒီအဆောင်ကို ခြောက်လှန့်နေတာ ဘယ်သူလဲ?',
    playerLine: 'ဒီအဆောင်ကို ခြောက်လှန့်နေတဲ့ အမျိုးသမီးက ဘယ်သူလဲ။',
    clueId: 'nat_testimony_may_murder',
    natResponses: [
      {
        text: "နာမည်ကမေ… မိုးရာသီတစ်ပတ်မှာ လည်ပင်းညှစ်သတ်ခံခဲ့ရတဲ့ အဆောင်မိန်းကလေးပဲ။",
        veracity: 'truth',
        caseNoteSnippet: '[NOTE: May was strangled inside the hostel during monsoon term 1998.]',
        spritePose: 'neutral',
      },
    ],
  },
  {
    id: 'inquiry_locker_14_key',
    label: 'Locker 14 သော့က ဘယ်မှာလဲ?',
    playerLine: 'လော့ကာ ၁၄ ရဲ့ သော့ကို ဘယ်မှာ ရှာတွေ့နိုင်မလဲ။',
    clueId: 'nat_testimony_locker_key',
    natResponses: [
      {
        text: 'မီးဖိုနောက်က မီးဖိုဖျက်စက်ထဲ ပစ်ချခဲ့တယ်။ မင်းဘယ်တော့မှ ဖွင့်လို့မရဘူး။',
        veracity: 'deceit',
        caseNoteSnippet:
          '[NOTE: Nat claimed the key was incinerated behind the mess hall. DEDUCTION: Contradicts Locker 32 notes confirming May carries the key around her neck—a deliberate deceit.]',
        spritePose: 'pensive',
      },
    ],
  },
  {
    id: 'inquiry_caretaker_attack',
    label: "အဆောင်မှူးရုံးမှာ ငါ့ကို ဘာလို့တိုက်ခိုက်တာလဲ?",
    playerLine: "ကျောင်းစောင့်ရုံးခန်းထဲမှာ သူမ ကျွန်တော့်ကို ဘာလို့ တိုက်ခိုက်ခဲ့တာလဲ။",
    clueId: 'nat_testimony_office_attack',
    natResponses: [
      {
        text: 'သူ့ဆီက ယူသွားတာကို သူကစောင့်ရှောက်နေတယ်။ သတ်ခဲ့တဲ့လူက ခြံဝင်းဘက် ထွက်ပြေးသွားတယ်။ အသက်ရှင်နေသူတိုင်းကို လူသတ်သမားလို့ပဲ မြင်နေမှာ…  ',
        veracity: 'truth',
        caseNoteSnippet: '[NOTE: May mistakes anyone in the office for her killer until calmed.]',
        spritePose: 'warning',
      },
    ],
  },
  {
    id: 'inquiry_dried_well',
    label: 'အပြင်က ရေတွင်းခြောက်ဆီ ဘယ်လိုသွားရမလဲ?',
    playerLine: 'အပြင်က ရေတွင်းခြောက်ဆီကို ဘယ်လိုသွားရမလဲ။',
    clueId: 'nat_testimony_banyan_well',
    natResponses: [
      {
        text: '...ညောင်ပင်အောက်က ရေတွင်းကို မမေးနဲ့… အဲဒီအကြောင်း ပြောလိုက်ရင် မင်းပါ အဲဒီထဲ နစ်သွားလိမ့်မယ်။',
        veracity: 'forbidden_silence',
        caseNoteSnippet:
          '[NOTE: The dry mouth beneath the banyan tree cannot be spoken of. To name the pit is to drown within it.]',
        spritePose: 'warning',
      },
    ],
  },
];

export interface OpeningSequenceItem {
  speaker: string;
  text: string;
  pose: 'neutral' | 'pensive' | 'warning';
}

export const OPENING_SEQUENCE: OpeningSequenceItem[] = [
  {
    speaker: 'Hostel Guardian Nat',
    text: 'မင်းက ၁၉၉၈ ခုနှစ်ကလူမဟုတ်ဘူး: မင်းရဲ့ ဝိညာဉ်ထဲမှာ အေးစက်စက် ဖန်ခွက်တွေ၊ အတုအယောင် မီးရောင်တွေရဲ့ အနံ့အသက် ရနေတယ်... မင်းက ဒီစင်္ကြံလမ်းနဲ့ မထိုက်တန်တဲ့သူပဲ။ ဘာလို ငါ့ကို နှိးလိုက်ရတာလဲ',
    pose: 'neutral',
  },
  {
    speaker: 'Moe',
    text: "ငါ ဒီကိုလာချင်လို့ လာတာမဟုတ်ဘူး။ အနာဂတ်မှာ အခန်း 4B မှာ ကစားနေရင်း… တစ်ခုခုက ငါ့ကို ဒီဝင်္ကပါထဲ ပြန်ဆွဲခေါ်လာတာပဲ။",
    pose: 'neutral',
  },
  {
    speaker: 'Hostel Guardian Nat',
    text: 'သံသရာစက်ဘီးက နောက်ပြန်လည်နေပြီပေါ့... အေးလေ၊ ငါ သဘောပေါက်ပါပြီ။ မင်းထွက်ပေါက်ရှာနေတာပဲ: ဒါပေမဲ့ ဒီအဆောင်မှာ လှည့်ပတ်ကျက်စားနေတဲ့ ဝိညာဉ်ဟာ မင်း အပြင်တံခါးဝကို မရောက်ခင်မှာပဲ မင်းရဲ့ အသားစတွေကို ဆုတ်ဖြဲပစ်လိမ့်မယ်',
    pose: 'pensive',
  },
  {
    speaker: 'Hostel Guardian Nat',
    text: 'မင်းယူဆောင်လာတာ ဒါမှမဟုတ် တူးဖော်ရရှိထားတာတွေကို အရှေ့ထုတ်ပြစမ်း! ဒါပေမဲ့ ဒါကိုတော့ မှတ်ထားပါ... ဒီနယ်နိမိတ်ရဲ့ နိယာမတွေက ငါ့ပါးစပ်ကို ချည်နှောင်ထားတယ်။ ငါ မင်းကို အမှန်တရားတစ်ခု ပြောပြတိုင်း၊ အရိပ်မဲတွေက မုသားတစ်ခုကို လုပ်ကြလိမ့်မယ်။ ယုံကြည်မိရင်တော့ မင်းလည်း သူနဲ့အတူ ဂူတစ်ကျင်းတည်း ဝင်ရလိမ့်မယ်',
    pose: 'warning',
  },
];

export const NatDialogueView: React.FC<NatDialogueViewProps> = ({
  composure,
  setComposure,
  applyDamage,
  onConcludeAudience,
  onTabooStrike,
  onBanished,
  characterName = 'Moe',
  characterPortrait = '/assets/characters/moe_fear_bust.png',
  selectedCharacterId,
  addDiscoveredClue,
  discoveredClues = [],
  unlockedClues,
  initialOpeningComplete = false,
  askedTopics: externalAskedTopics,
  setAskedTopics: externalSetAskedTopics,
  applyComposureShock: propApplyComposureShock,
  inventory = [],
  caseNotes,
  onSelectTarget,
  activeResponse,
  is3DOverlay = false,
}) => {
  const [openingStep, setOpeningStep] = useState<number>(0);
  const [isOpeningComplete, setIsOpeningComplete] = useState<boolean>(initialOpeningComplete);
  const [currentPose, setCurrentPose] = useState<'neutral' | 'pensive' | 'warning'>(
    initialOpeningComplete ? 'warning' : OPENING_SEQUENCE[0].pose
  );
  const [activeTab, setActiveTab] = useState<'inventory' | 'clues' | 'inquiries'>('inventory');
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const itemButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeResponseText, setActiveResponseText] = useState<string>(
    activeResponse || '၁၉၉၈ ခုနှစ်ရဲ့ မေ့ပျောက်ခံ ခန်းမတွေမှာ လျှောက်လှမ်းနေကြတဲ့ သေတတ်သူတို့... ဒီနတ်စင်ရှေ့ကို မင်းတို့ ဘာတွေ ယူဆောင်လာခဲ့သလဲ။'
  );
  const [activeResonanceHint, setActiveResonanceHint] = useState<string | null>(null);
  const [isShuddering, setIsShuddering] = useState<boolean>(false);
  const [isScreenGlitching, setIsScreenGlitching] = useState<boolean>(false);
  const [candlesRemaining, setCandlesRemaining] = useState<number>(3);
  const [isBanished, setIsBanished] = useState<boolean>(false);
  const [localAskedTopics, setLocalAskedTopics] = useState<string[]>([]);

  const askedTopics = externalAskedTopics ?? localAskedTopics;
  const effectiveClues = unlockedClues ?? discoveredClues;
  const hasSpiritualResonance =
    selectedCharacterId === 'hsu_myat_shein' || selectedCharacterId === 'aye_aye';

  // Build effective Case Notes list from props or discovered clues (exclude Nat's own logged quotes)
  const effectiveCaseNotes: CaseNoteItem[] = React.useMemo(() => {
    if (caseNotes && caseNotes.length > 0) {
      return caseNotes.filter((note) => !note.id.startsWith('nat_testimony_'));
    }
    // Deduplicate and map discovered clue IDs to CaseNote items
    const clueList: string[] = effectiveClues.filter(
      (id, i, arr) => !id.startsWith('nat_testimony_') && arr.indexOf(id) === i
    );
    return clueList.map((cId: string) => {
      const def = MASTER_CLUES[cId];
      return {
        id: cId,
        title: def ? def.title : cId.replace(/_/g, ' '),
        category: def ? def.category : 'primary',
        description: def ? def.description : '',
        location: def ? def.location : 'Hostel',
      };
    });
  }, [caseNotes, effectiveClues]);

  const [isDialogueActive, setIsDialogueActive] = useState<boolean>(initialOpeningComplete);

  // Sync external activeResponse if provided
  useEffect(() => {
    if (activeResponse) {
      setActiveResponseText(activeResponse);
    }
  }, [activeResponse]);

  // Shock damage application helper
  const applyComposureShock = (damage: number) => {
    if (applyDamage) {
      applyDamage(damage, 'mental', 'nat_taboo_shock');
    } else {
      if (propApplyComposureShock) {
        propApplyComposureShock(damage);
      }
      setComposure((prev) => Math.max(0, prev - damage));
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

  // Accelerated Composure Decay: -1% every 8s while the inquiry screen is open
  useEffect(() => {
    if (!isOpeningComplete) return;

    const timer = setInterval(() => {
      if (applyDamage) {
        applyDamage(1, 'mental', 'nat_presence_decay');
      } else {
        setComposure((prev) => Math.max(5, prev - 1));
      }
    }, 8000);

    return () => clearInterval(timer);
  }, [isOpeningComplete, setComposure, applyDamage]);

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

  // Active list computed for current tab (deduplicate stacked inventory items)
  const activeList = React.useMemo(() => {
    if (activeTab === 'inventory') {
      const uniqueIds = Array.from(new Set(inventory));
      return uniqueIds.map((itemId) => {
        const itemDef = (ITEM_DATABASE as Record<string, any>)[itemId];
        const label = itemDef?.shortLabel || itemDef?.name || itemId;
        return {
          id: itemId,
          shortLabel: label,
          title: itemDef?.displayName || itemDef?.name || label,
        };
      });
    }
    if (activeTab === 'inquiries') {
      return NAT_INQUIRIES.map((inq) => ({
        id: inq.id,
        shortLabel: inq.label,
        title: inq.label,
      }));
    }
    return effectiveCaseNotes.map((note) => ({
      id: note.id,
      shortLabel: note.title,
      title: note.title,
    }));
  }, [activeTab, inventory, effectiveCaseNotes]);

  const DEFAULT_DECEIT_RESONANCE_HINT =
    'သူမ၏ စကားသံထဲတွင် အေးစက်သော တုန်ခါမှုနှင့် ဖုံးကွယ်ထားသော ကွဲလွဲချက်တစ်ခု ခံစားမိသည်။';

  const triggerTabooStrike = (tabooText: string, shockAmount: number) => {
    try {
      sound.playGhostScreech();
    } catch {}
    setComposure((prev) => Math.max(0, Number((prev - shockAmount).toFixed(1))));
    if (propApplyComposureShock) {
      propApplyComposureShock(shockAmount);
    }
    setActiveResonanceHint(null);
    setIsShuddering(true);
    setIsScreenGlitching(true);
    setCurrentPose('warning');

    const nextCandles = Math.max(0, candlesRemaining - 1);
    setCandlesRemaining(nextCandles);
    onTabooStrike?.(nextCandles);

    if (nextCandles === 0) {
      setIsBanished(true);
      try {
        sound.playDoorSlam?.();
      } catch {}
      setActiveResponseText(
        '...မင်းကို သတိပေးပြီးသားပဲ! ဖယောင်းတိုင် ၃ တိုင်စလုံး ငြိမ်းသွားပြီ... ငါ့နတ်စင်ရှေ့က အခုချက်ချင်း ထွက်သွားစမ်း!'
      );
      setTimeout(() => {
        setIsShuddering(false);
        setIsScreenGlitching(false);
        if (onBanished) {
          onBanished();
        } else {
          onConcludeAudience();
        }
      }, 1800);
      return;
    }

    setActiveResponseText(`${tabooText} [ဖယောင်းတိုင် ${3 - nextCandles}/၃ ငြိမ်းသွားပြီ]`);
    setTimeout(() => {
      setIsShuddering(false);
      setIsScreenGlitching(false);
    }, 900);
  };

  // Repeatable cross-examination presentation evaluation with 0.8% question strain
  const handlePresentTarget = (targetId: string, type: 'inventory' | 'clues' | 'inquiries') => {
    if (isBanished) return;
    setSelectedTargetId(targetId);
    if (type !== 'inquiries') {
      onSelectTarget?.(targetId, type === 'inventory' ? 'item' : 'clue');
    }

    // Track repeatable inquiries without locking
    const updated = [...askedTopics, targetId];
    if (externalSetAskedTopics) {
      externalSetAskedTopics(updated);
    }
    setLocalAskedTopics(updated);

    // 1. Calculate and deduct the 0.8% question strain
    const questionTax = 0.8;
    setComposure((prev) => Math.max(0, Number((prev - questionTax).toFixed(1))));
    if (propApplyComposureShock) {
      propApplyComposureShock(questionTax);
    }

    // 2. General Questions (NAT_INQUIRIES) branch
    if (type === 'inquiries') {
      const inquiry = NAT_INQUIRIES.find((inq) => inq.id === targetId);
      const firstResp = inquiry?.natResponses[0];
      if (!inquiry || !firstResp) return;

      if (firstResp.veracity === 'forbidden_silence') {
        triggerTabooStrike(firstResp.text, 5);
        return;
      }

      try {
        sound.playMenuSelect();
      } catch {}
      setActiveResponseText(firstResp.text);
      setCurrentPose(firstResp.spritePose || 'neutral');
      if (hasSpiritualResonance && (firstResp.veracity === 'deceit' || firstResp.veracity === 'half_lie')) {
        setActiveResonanceHint(DEFAULT_DECEIT_RESONANCE_HINT);
      } else {
        setActiveResonanceHint(null);
      }

      if (inquiry.clueId && addDiscoveredClue && !effectiveClues.includes(inquiry.clueId)) {
        addDiscoveredClue(inquiry.clueId);
      }
      return;
    }

    // 3. Fetch Nat response from knowledge base
    const knowledge = getNatKnowledge(targetId);

    if (knowledge.tier === 'forbidden_taboo') {
      triggerTabooStrike(knowledge.response, knowledge.shockDamage || 5);
      return;
    }

    // Handle Truth / Deceit / Half-Lie uniformly without revealing tier label
    try {
      sound.playMenuSelect();
    } catch {}
    setActiveResponseText(knowledge.response);
    setCurrentPose(knowledge.spritePose);

    if (hasSpiritualResonance && (knowledge.tier === 'deceit' || knowledge.tier === 'half_lie')) {
      setActiveResonanceHint(knowledge.resonanceHint || DEFAULT_DECEIT_RESONANCE_HINT);
    } else {
      setActiveResonanceHint(null);
    }

    if (knowledge.caseNoteUnlock && addDiscoveredClue) {
      const testimonyKey = `nat_testimony_${knowledge.targetId}`;
      if (!effectiveClues.includes(testimonyKey)) {
        addDiscoveredClue(testimonyKey);
      }
    }
  };

  // Backward-compatibility wrapper for target selection
  const handleSelectTarget = (targetId: string, type: 'item' | 'clue') => {
    handlePresentTarget(targetId, type === 'item' ? 'inventory' : 'clues');
  };

  // Backward-compatibility wrapper for NatTopicDef
  const handleSelectTopic = (topic: NatTopicDef) => {
    handlePresentTarget(topic.topicId, 'clues');
  };

  // Global dialogue advance for Enter / Space keys
  const handleAdvanceDialogue = () => {
    if (!isOpeningComplete) {
      handleAdvanceOpening();
    } else {
      handleEndAudience();
    }
  };

  // Keep selectedIndex within bounds when switching tabs or list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [activeTab, activeList.length]);

  useEffect(() => {
    itemButtonRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // Keyboard navigation: W/S or Up/Down navigates questions, A/D or Left/Right/Tab switches tabs, Enter/Space asks/advances, Esc closes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const lower = key.toLowerCase();

      if (isBanished) return;

      if (key === 'Escape') {
        e.preventDefault();
        handleEndAudience();
        return;
      }

      if (!isOpeningComplete) {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          handleAdvanceOpening();
        }
        return;
      }

      if (key === 'ArrowUp' || lower === 'w') {
        e.preventDefault();
        if (activeList.length > 0) {
          setSelectedIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
        }
      } else if (key === 'ArrowDown' || lower === 's') {
        e.preventDefault();
        if (activeList.length > 0) {
          setSelectedIndex((prev) => (prev + 1) % activeList.length);
        }
      } else if (
        key === 'ArrowLeft' ||
        lower === 'a'
      ) {
        e.preventDefault();
        try {
          sound.playMenuSelect();
        } catch {}
        const tabs: ('inventory' | 'clues' | 'inquiries')[] = ['inventory', 'clues', 'inquiries'];
        setActiveTab((prev) => tabs[(tabs.indexOf(prev) - 1 + tabs.length) % tabs.length]);
      } else if (
        key === 'ArrowRight' ||
        lower === 'd' ||
        key === 'Tab'
      ) {
        e.preventDefault();
        try {
          sound.playMenuSelect();
        } catch {}
        const tabs: ('inventory' | 'clues' | 'inquiries')[] = ['inventory', 'clues', 'inquiries'];
        setActiveTab((prev) => tabs[(tabs.indexOf(prev) + 1) % tabs.length]);
      } else if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        if (activeList[selectedIndex]) {
          handlePresentTarget(activeList[selectedIndex].id, activeTab);
        }
      } else if (key >= '1' && key <= '9') {
        const index = parseInt(key, 10) - 1;
        if (activeList[index]) {
          e.preventDefault();
          setSelectedIndex(index);
          handlePresentTarget(activeList[index].id, activeTab);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpeningComplete, openingStep, activeTab, activeList, askedTopics, selectedIndex, isBanished, candlesRemaining]);

  // Conclude audience with the Nat
  const handleEndAudience = () => {
    try {
      sound.playMenuSelect();
    } catch {}
    onConcludeAudience();
  };

  const currentOpening = OPENING_SEQUENCE[openingStep] || OPENING_SEQUENCE[0];

  return (
    <div className="fixed inset-0 z-30 select-none animate-fade-in overflow-hidden pointer-events-none">
      {/* Ambient Dimming Overlay (2D mode only) */}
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

      {/* Character Staging — 2D mode only (3D mode shows the live 3D Nat & shrine directly) */}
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
            className={`w-full rounded-none p-4 md:p-5 pointer-events-auto flex flex-col justify-between cursor-pointer group ${
              is3DOverlay
                ? 'max-w-3xl bg-[#020504]/75 backdrop-blur-sm border border-[#6ea889]/25 min-h-[120px]'
                : 'max-w-4xl bg-[#020504]/96 backdrop-blur-md min-h-[140px]'
            }`}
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
        /* Cross-Examination Presentation & Response Box */
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none">
          <div
            className={`w-full rounded-none pointer-events-auto flex flex-col justify-between ${
              is3DOverlay
                ? 'max-w-3xl bg-[#020504]/75 backdrop-blur-sm border border-[#6ea889]/25 p-4 min-h-[190px]'
                : 'max-w-4xl bg-[#020504]/96 backdrop-blur-md p-5 min-h-[220px]'
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column: Two-Tab Presentation Selector */}
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between pb-1 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-none bg-[#4a7a60] animate-pulse" />
                    <span className="font-mono text-xs tracking-wider text-[#78b394] uppercase font-semibold">
                      Inquire
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#6a8f7b] tabular-nums">
                    W/S Select • A/D Tab • Enter Ask
                  </span>
                </div>

                {/* Tab Switcher */}
                <div className="flex flex-wrap gap-1.5 pb-2 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        sound.playMenuSelect();
                      } catch {}
                      setActiveTab('inventory');
                    }}
                    className={`px-2.5 py-1 rounded-none text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      activeTab === 'inventory'
                        ? 'bg-[#18291f] text-emerald-300 font-bold'
                        : 'text-[#628070] hover:text-[#9bc2ad]'
                    }`}
                  >
                    Present Item ({inventory.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        sound.playMenuSelect();
                      } catch {}
                      setActiveTab('clues');
                    }}
                    className={`px-2.5 py-1 rounded-none text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      activeTab === 'clues'
                        ? 'bg-[#18291f] text-emerald-300 font-bold'
                        : 'text-[#628070] hover:text-[#9bc2ad]'
                    }`}
                  >
                    Inquire on Clue ({effectiveCaseNotes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        sound.playMenuSelect();
                      } catch {}
                      setActiveTab('inquiries');
                    }}
                    className={`px-2.5 py-1 rounded-none text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      activeTab === 'inquiries'
                        ? 'bg-[#18291f] text-emerald-300 font-bold'
                        : 'text-[#628070] hover:text-[#9bc2ad]'
                    }`}
                  >
                    General ({NAT_INQUIRIES.length})
                  </button>
                </div>

                {/* Dynamic Inquiry Buttons List */}
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {activeList.length === 0 ? (
                    <div className="p-3 text-center font-mono text-xs text-[#52705f] italic rounded-none bg-[#080e0a]">
                      {activeTab === 'inventory'
                        ? '[No carried items in inventory to present]'
                        : '[No case notes or clues discovered yet to inquire about]'}
                    </div>
                  ) : (
                    activeList.map((entry, idx) => {
                      const isRowSelected = idx === selectedIndex;
                      return (
                        <button
                          key={entry.id}
                          ref={(el) => {
                            itemButtonRefs.current[idx] = el;
                          }}
                          type="button"
                          disabled={isBanished}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => {
                            setSelectedIndex(idx);
                            handlePresentTarget(entry.id, activeTab);
                          }}
                          className={`w-full text-left p-2 rounded-none text-xs font-burmese flex items-center justify-between transition-all leading-[1.75] ${
                            isBanished ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer group active:scale-[0.99]'
                          } ${
                            isRowSelected
                              ? 'bg-[#15261c]/95 ring-1 ring-[#6ea889]/70 text-[#e0f0e7]'
                              : 'bg-[#0b140f]/80 hover:bg-[#101c15] text-[#b1d4c2]'
                          }`}
                        >
                          <span className="group-hover:text-[#e0f0e7] transition-colors flex items-center">
                            <ChevronRight
                              className={`w-3.5 h-3.5 mr-1 shrink-0 ${
                                isRowSelected ? 'text-[#8fd4ae]' : 'text-[#6ea889]'
                              }`}
                            />
                            <span>
                              {activeTab === 'inventory'
                                ? `ပစ္စည်းမေးမည်: ${entry.title}`
                                : activeTab === 'inquiries'
                                ? entry.title
                                : `မှတ်စုမေးမည်: ${entry.title}`}
                            </span>
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-[#ba2929] group-hover:text-[#fca5a5] transition-colors">
                            -0.8%
                          </span>
                        </button>
                      );
                    })
                  )}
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
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#4e6b5c] uppercase">
                        Altar Candles
                      </span>
                      <div className="flex items-center gap-1" title={`Altar Candles Lit: ${candlesRemaining}/3`}>
                        {[1, 2, 3].map((idx) => (
                          <Flame
                            key={idx}
                            className={`w-3.5 h-3.5 transition-all duration-300 ${
                              idx <= candlesRemaining
                                ? 'text-cyan-300 fill-amber-400 drop-shadow-[0_0_6px_rgba(103,232,249,0.85)]'
                                : 'text-[#2c3a32] opacity-40'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Spoken Response Container */}
                  <div className="py-2 px-1 space-y-2">
                    <p className="font-burmese text-base md:text-lg text-[#e0f0e7] tracking-wide leading-[1.75] select-none min-h-[64px]">
                      "{activeResponseText}"
                    </p>
                    {activeResonanceHint && (
                      <div className="flex items-start gap-2 px-2.5 py-1.5 bg-[#0e1f17]/90 border-l-2 border-[#c7a458]/80 text-xs font-burmese text-[#e5cf8e] leading-[1.75]">
                        <Sparkles className="w-3.5 h-3.5 text-[#c7a458] shrink-0 mt-1 animate-pulse" />
                        <span>{activeResonanceHint}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-2 mt-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-red-400/80">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                    <span>Composure -1% / 8s</span>
                  </div>
                  <button
                    type="button"
                    disabled={isBanished}
                    onClick={handleEndAudience}
                    className={`px-4 py-1.5 rounded-none bg-[#18261f] text-xs font-mono text-[#a3c2b2] uppercase tracking-wider transition-all ${
                      isBanished ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#23382c] hover:text-white cursor-pointer active:scale-95'
                    }`}
                  >
                    Close [Esc]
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
