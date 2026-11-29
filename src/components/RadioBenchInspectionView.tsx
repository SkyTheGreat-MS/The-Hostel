import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { sound } from '../engine/audioEngine';

export interface RadioTunerModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onTuned: () => void;
  setActiveMonologue?: (message: string | null) => void;
}

const MIN_FREQ = 88.0;
const MAX_FREQ = 108.0;
const LOCK_MIN = 104.1;
const LOCK_MAX = 104.3;

export const RadioTunerModal: React.FC<RadioTunerModalProps> = ({
  isOpen,
  onClose,
  onTuned,
  setActiveMonologue,
}) => {
  const [frequency, setFrequency] = useState(88.0);
  const [isLocked, setIsLocked] = useState(false);
  const lastClickFreq = useRef<number>(Math.floor(88.0));
  const sliderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFrequency(88.0);
    setIsLocked(false);
    lastClickFreq.current = 88;
    sound.playRadioStaticBurst();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !isLocked) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, isLocked, onClose]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const val = parseFloat(e.target.value);
    setFrequency(val);

    const wholeNum = Math.floor(val);
    if (wholeNum !== lastClickFreq.current) {
      lastClickFreq.current = wholeNum;
      sound.playDialClick();
      sound.playRadioStaticBurst();
    }
  };

  const handleSliderRelease = () => {
    if (isLocked) return;
    if (frequency >= LOCK_MIN && frequency <= LOCK_MAX) {
      setFrequency(104.2);
      setIsLocked(true);
      sound.playRadioBallad();
      setActiveMonologue?.(
        '— ဆူညံနေသော လှိုင်းသံများ ပျောက်ကွယ်သွားပြီး သာယာငြိမ့်ညောင်းသော ဂစ်တာသံစဉ် ထွက်ပေါ်လာကာ... မိုးသည်းထန်နေသော အမှောင်ထုထဲ ပျံ့လွင့်သွားသည်။ —'
      );
      setTimeout(() => {
        onTuned();
      }, 1100);
    }
  };

  const sliderPercent = ((frequency - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-80 rounded-none bg-[#060b08]/96 p-5 text-center backdrop-blur-md shadow-2xl"
        >
          {onClose && !isLocked && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 p-1 rounded-none text-[#6ea889] hover:text-[#e0f0e7] cursor-pointer transition-colors"
              aria-label="Close radio tuner"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-[#447d60]">
            FM Band • 88–108 MHz
          </div>

          {/* Frequency Readout */}
          <div
            className={`mb-5 font-mono tabular-nums text-3xl tracking-wider transition-colors duration-300 ${
              isLocked ? 'text-[#6ea889]' : 'text-[#d9eadf]'
            }`}
          >
            {frequency.toFixed(1)} <span className="text-sm text-[#8fa89b]">MHz</span>
          </div>

          {/* Analog Slider Track */}
          <div className="relative mb-3 h-8">
            <div className="absolute left-0 top-1/2 h-1.5 w-full -translate-y-1/2 rounded-none bg-[#112319]" />
            <div
              className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-none transition-all duration-75"
              style={{
                width: `${sliderPercent}%`,
                background: isLocked
                  ? 'linear-gradient(90deg, #29543e, #6ea889)'
                  : 'linear-gradient(90deg, #193828, #447d60)',
              }}
            />
            {[88, 92, 96, 100, 104, 108].map((tick) => {
              const pos = ((tick - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100;
              return (
                <div
                  key={tick}
                  className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-[#447d60]/50"
                  style={{ left: `${pos}%` }}
                />
              );
            })}
            <input
              ref={sliderRef}
              type="range"
              min={MIN_FREQ}
              max={MAX_FREQ}
              step={0.1}
              value={frequency}
              onChange={handleSliderChange}
              onMouseUp={handleSliderRelease}
              onTouchEnd={handleSliderRelease}
              disabled={isLocked}
              className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing appearance-none bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:bg-[#6ea889] [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:bg-[#6ea889]"
            />
          </div>

          {/* Band labels */}
          <div className="flex justify-between px-1 font-mono text-[9px] text-[#447d60]/80 tabular-nums">
            <span>88</span>
            <span>92</span>
            <span>96</span>
            <span>100</span>
            <span>104</span>
            <span>108</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export interface RadioBenchInspectionViewProps {
  inventory: string[];
  setInventory: React.Dispatch<React.SetStateAction<string[]>>;
  radioHasBatteries: boolean;
  setRadioHasBatteries: React.Dispatch<React.SetStateAction<boolean>>;
  onReturn: () => void;
  onTuned: () => void;
  setActiveMonologue: (message: string | null) => void;
}

export const RadioBenchInspectionView: React.FC<RadioBenchInspectionViewProps> = ({
  inventory,
  setInventory,
  radioHasBatteries,
  setRadioHasBatteries,
  onReturn,
  onTuned,
  setActiveMonologue,
}) => {
  const [showBatteryPrompt, setShowBatteryPrompt] = useState(false);
  const [isTuning, setIsTuning] = useState(false);
  const [hoveredHotspot, setHoveredHotspot] = useState<{ text: string; x: number; y: number } | null>(null);
  const staticAudioRef = useRef<HTMLAudioElement | null>(null);

  const startStaticLoop = useCallback(() => {
    sound.playRadioStaticBurst();
  }, []);

  const stopStaticLoop = useCallback(() => {
    if (!staticAudioRef.current) return;
    try {
      staticAudioRef.current.pause();
      staticAudioRef.current.currentTime = 0;
    } catch { }
    staticAudioRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopStaticLoop();
    };
  }, [stopStaticLoop]);

  const hasBatteries = inventory.includes('battery_pair');

  const handleBatteryCompartmentClick = () => {
    if (radioHasBatteries) {
      setActiveMonologue(
        '— ဇင့်-ကာဗွန် ဓာတ်ခဲနှစ်လုံး ခွေကွိုင်များထဲတွင် တင်းကျပ်စွာ တပ်ဆင်ထားသည်။ လျှပ်စီးပတ်လမ်း အပြည့်အဝ ချိတ်ဆက်သွားပြီ။ —'
      );
      return;
    }
    if (!hasBatteries) {
      setActiveMonologue(
        '— ဓာတ်ခဲထည့်သည့်အပေါက် ဗလာဖြစ်နေသည်။ စပရင်များ ခြောက်သွေ့နေသည်။ ရေဒီယိုဖွင့်ရန် D-cell ဓာတ်ခဲကြီး နှစ်လုံး လိုအပ်သည်။ —'
      );
      return;
    }
    setActiveMonologue(null);
    setShowBatteryPrompt(true);
  };

  const insertBatteries = () => {
    sound.playBatteryInsert();
    setInventory((items) => {
      const index = items.indexOf('battery_pair');
      return index === -1 ? items : [...items.slice(0, index), ...items.slice(index + 1)];
    });
    setRadioHasBatteries(true);
    setShowBatteryPrompt(false);
    setActiveMonologue(
      '— စပရင်များ ဓာတ်ခဲခေါင်းနှင့် ထိကပ်သွားသည်။ စပီကာဇကာပေါက်မှ အသံတိုးတိုး တုန်ခါမြည်လာသည်။ —'
    );
  };

  const handleTuningDialClick = () => {
    if (!radioHasBatteries) {
      setActiveMonologue(
        '— ဓာတ်အားမရှိပါ။ ဓာတ်ခဲမထည့်မချင်း လှိုင်းညွှန်တံ ရွေ့မည်မဟုတ်ပါ။ —'
      );
      return;
    }
    setIsTuning(true);
    startStaticLoop();
  };

  const batteryCompartmentTooltip = radioHasBatteries
    ? 'ဓာတ်ခဲထည့်သည့်အပေါက် (ဓာတ်အားပြည့်)'
    : 'ဓာတ်ခဲထည့်သည့်အပေါက်ကို စစ်ဆေးမည်';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black select-none">
      <img
        src="/assets/scenes/radio_bench_inspection.jpg"
        alt="Transistor radio on the balcony bench"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/15 pointer-events-none" />

      <div className="absolute inset-0 z-30 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Battery Compartment - Lower right open hatch with spring terminals */}
          <polygon
            id="hotspot-battery-compartment"
            points="65,50 77.2,50.0 77.0,84 65,88"
            className="pointer-events-auto cursor-pointer fill-transparent hover:fill-emerald-500/15 stroke-transparent hover:stroke-emerald-400 hover:stroke-[0.8] hover:[stroke-dasharray:2,2] transition-all duration-200"
            onMouseEnter={() => {
              sound.playMenuHover();
              setHoveredHotspot({ text: batteryCompartmentTooltip, x: 69.4, y: 46 });
            }}
            onMouseLeave={() => setHoveredHotspot(null)}
            onClick={handleBatteryCompartmentClick}
          >
            <title>{batteryCompartmentTooltip}</title>
          </polygon>

          {/* Tuning Dial - Center frequency knob */}
          <ellipse
            cx="53"
            cy="40"
            rx="8"
            ry="16"
            className="pointer-events-auto cursor-pointer fill-transparent hover:fill-emerald-500/15 stroke-transparent hover:stroke-emerald-400 hover:stroke-[0.8] hover:[stroke-dasharray:2,2] transition-all duration-200"
            onMouseEnter={() => {
              sound.playMenuHover();
              setHoveredHotspot({ text: 'လှိုင်းချိန်ခလုတ်ကို လှည့်မည်', x: 50, y: 30 });
            }}
            onMouseLeave={() => setHoveredHotspot(null)}
            onClick={handleTuningDialClick}
          >
            <title>လှိုင်းချိန်ခလုတ်ကို လှည့်မည်</title>
          </ellipse>
        </svg>

        {/* Hover tooltip anchored above the hovered hotspot */}
        {hoveredHotspot && (
          <span
            className="absolute px-2.5 py-1 rounded-none bg-[#020504]/90 text-[10px] font-mono text-[#82a996] whitespace-nowrap pointer-events-none -translate-x-1/2 -translate-y-full mb-2 z-40"
            style={{ left: `${hoveredHotspot.x}%`, top: `${hoveredHotspot.y}%` }}
          >
            {hoveredHotspot.text}
          </span>
        )}
      </div>

      <AnimatePresence>
        {showBatteryPrompt && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={insertBatteries}
            className="absolute bottom-10 left-1/2 z-40 -translate-x-1/2 rounded-none bg-[#0b120e]/95 px-5 py-3 font-burmese text-xs font-bold tracking-wider leading-[1.75] text-[#c5ded0] transition hover:text-white cursor-pointer"
          >
            [ D-Cell ဓာတ်ခဲ ၂ လုံး ထည့်မည် ]
          </motion.button>
        )}
      </AnimatePresence>

      {isTuning && (
        <div className="absolute inset-0 z-40 flex items-center justify-center">
          <RadioTunerModal
            isOpen={isTuning}
            onClose={() => {
              stopStaticLoop();
              setIsTuning(false);
            }}
            onTuned={() => {
              stopStaticLoop();
              setIsTuning(false);
              onTuned();
            }}
            setActiveMonologue={setActiveMonologue}
          />
        </div>
      )}
    </div>
  );
};

export default RadioBenchInspectionView;
