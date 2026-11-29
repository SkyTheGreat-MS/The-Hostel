import { ITEMS } from './gameData';
import { ITEM_DATABASE } from './items';
import { MONOLOGUE_LINES } from './dialogues';

export type InspectEntryKind = 'document' | 'object';

export interface InspectableEntry {
  id: string;
  kind: InspectEntryKind;
  title: string;
  subtitle?: string;
  icon?: string;
  image?: string;
  /** For 'document': ONLY the actual written text on the page */
  documentHeader?: string;
  documentText?: string;
  documentSignature?: string;
  /** For 'object': purely diegetic physical observation (no puzzle spoilers) */
  observation?: string;
  physicalSpecs?: { label: string; value: string }[];
}

export const INSPECTION_REGISTRY: Record<string, InspectableEntry> = {
  // =========================================================================
  // READABLE DOCUMENTS & NOTES (Aged Paper Sheet — Written Text Only)
  // =========================================================================
  letter_ko_zaw: {
    id: 'letter_ko_zaw',
    kind: 'document',
    title: 'ခေါက်ထားသော မျဉ်းသားစာရွက်',
    subtitle: '၁၉၉၈ • လက်ရေးစာ',
    icon: 'mail',
    documentHeader: 'မေ —',
    documentText:
      'စာကို ငါတို့ပြောထားတဲ့အတိုင်း ၃၂၆ လေဝင်ပေါက်နောက်မှာ ထားခဲ့တယ်။ မင်းလော့ကာထဲက အခန်းသော့ကို စန္ဒာ့ကို လုံးဝမယူစေနဲ့။ ညမထွက်ရအမိန့် ခေါင်းလောင်းထိုးတာနဲ့ ဝရံတာမှာ လာတွေ့ပါ။',
    documentSignature: '— ကိုဇော်',
  },
  clue_letter_4b: {
    id: 'clue_letter_4b',
    kind: 'document',
    title: 'ခေါက်ထားသော မျဉ်းသားစာရွက်',
    subtitle: '၁၉၉၈ • လက်ရေးစာ',
    icon: 'mail',
    documentHeader: 'မေ —',
    documentText:
      'စာကို ငါတို့ပြောထားတဲ့အတိုင်း ၃၂၆ လေဝင်ပေါက်နောက်မှာ ထားခဲ့တယ်။ မင်းလော့ကာထဲက အခန်းသော့ကို စန္ဒာ့ကို လုံးဝမယူစေနဲ့။ ညမထွက်ရအမိန့် ခေါင်းလောင်းထိုးတာနဲ့ ဝရံတာမှာ လာတွေ့ပါ။',
    documentSignature: '— ကိုဇော်',
  },
  desk_clue_note: {
    id: 'desk_clue_note',
    kind: 'document',
    title: 'ခေါက်ထားသော မျဉ်းသားစာရွက်',
    subtitle: '၁၉၉၈ • လက်ရေးစာ',
    icon: 'mail',
    documentHeader: 'မေ —',
    documentText:
      'စာကို ငါတို့ပြောထားတဲ့အတိုင်း ၃၂၆ လေဝင်ပေါက်နောက်မှာ ထားခဲ့တယ်။ မင်းလော့ကာထဲက အခန်းသော့ကို စန္ဒာ့ကို လုံးဝမယူစေနဲ့။ ညမထွက်ရအမိန့် ခေါင်းလောင်းထိုးတာနဲ့ ဝရံတာမှာ လာတွေ့ပါ။',
    documentSignature: '— ကိုဇော်',
  },
  duty_roster_1998: {
    id: 'duty_roster_1998',
    kind: 'document',
    title: 'တာဝန်ကျဇယား (ဩဂုတ် ၁၉၉၈)',
    subtitle: 'အဆောင် ၄B • မှတ်တမ်းစာရွက်',
    icon: 'file-text',
    documentHeader: 'တာဝန်ကျဇယား (အခန်း ၄-ခ) — ဩဂုတ် ၁၉၉၈',
    documentText:
      '၁၀-၈-၉၈  |  မေ        |  ကြမ်းတိုက်သန့်ရှင်းရေး\n၁၁-၈-၉၈  |  စန္ဒာ      |  အမှိုက်သိမ်း၊ ရေအိုးဖြည့်\n၁၂-၈-၉၈  |  မေ        |  ညနေခင်း စစ်ဆေးရေး\n၁၃-၈-၉၈  |  စန္ဒာ      |  စင်္ကြံမီးပိတ်၊ တံခါးစစ်\n၁၄-၈-၉၈  |  မေ        |  ည ၁၁:၃၀ မတိုင်မီ အခန်းဝင်ရန်',
    documentSignature: 'အဆောင်မှူးရုံး မှတ်တမ်း',
  },
  desk_clutter: {
    id: 'desk_clutter',
    kind: 'document',
    title: 'တာဝန်ကျဇယား (ဩဂုတ် ၁၉၉၈)',
    subtitle: 'စာကြည့်စားပွဲပေါ်ရှိ စာရွက်',
    icon: 'file-text',
    documentHeader: 'တာဝန်ကျဇယား (အခန်း ၄-ခ) — ဩဂုတ် ၁၉၉၈',
    documentText:
      '၁၀-၈-၉၈  |  မေ        |  ကြမ်းတိုက်သန့်ရှင်းရေး\n၁၁-၈-၉၈  |  စန္ဒာ      |  အမှိုက်သိမ်း၊ ရေအိုးဖြည့်\n၁၂-၈-၉၈  |  မေ        |  ညနေခင်း စစ်ဆေးရေး\n၁၃-၈-၉၈  |  စန္ဒာ      |  စင်္ကြံမီးပိတ်၊ တံခါးစစ်\n၁၄-၈-၉၈  |  မေ        |  ည ၁၁:၃၀ မတိုင်မီ အခန်းဝင်ရန်',
    documentSignature: 'အဆောင်မှူးရုံး မှတ်တမ်း',
  },
  wall_calendar_1998: {
    id: 'wall_calendar_1998',
    kind: 'document',
    title: '၁၉၉၈ ခုနှစ် ဩဂုတ်လ ပြက္ခဒိန်',
    subtitle: 'နံရံကပ် ပြက္ခဒိန်စာရွက်',
    icon: 'file-text',
    documentHeader: '၁၉၉၈ ခုနှစ် • ဩဂုတ်လ (AUGUST 1998)',
    documentText:
      'ဩဂုတ်လ ၁၂ ရက် — (မင်နီဖြင့် ဝိုင်းထားသည်)\nဩဂုတ်လ ၁၄ ရက် — (မင်နီဖြင့် ထူထပ်စွာ ဝိုင်းထားသည်)\n\n"ည ၁၁:၃၀ နာရီပြီးနောက် အဆောင်ထွက်ပေါက်အားလုံးကို သံကြိုးခတ်မည်။ ခွင့်ပြုချက်မရှိဘဲ မည်သူမျှ အပြင်မထွက်ရ။"',
    documentSignature: 'အဆောင်စည်းကမ်းထိန်းသိမ်းရေး',
  },
  diary_page: {
    id: 'diary_page',
    kind: 'document',
    title: 'စုတ်ပြဲနေသော နေ့စဉ်မှတ်တမ်းစာမျက်နှာ',
    subtitle: 'ဩဂုတ် ၁၉၉၈ • မမမေ ၏ လက်ရေး',
    icon: 'file-text',
    documentHeader: 'ဩဂုတ်လ ၁၉၉၈',
    documentText:
      'ဒီနေ့ လက်ဖက်ရည်ဆိုင်မှာ မိုးပြာရောင်သန်းတဲ့ ပန်းရောင်လုံချည် ဝတ်လာလို့ ကိုဇော် ဒေါသတကြီး အော်ဟစ်ခဲ့တယ်။ သူ ပန်းရောင်ကို အလွန်ရွံမုန်းတယ်... အဲ့ဒီအရောင်က သူ့ကို ပျို့အန်ချင်အောင် လုပ်တယ်တဲ့။',
    documentSignature: '— မေ',
  },
  cipher_note_32: {
    id: 'cipher_note_32',
    kind: 'document',
    title: 'စလစ်စက္ကူမှတ်စု (၃၂)',
    subtitle: 'ဟောင်းနွမ်းနေသော စက္ကူတို',
    icon: 'file-text',
    documentHeader: 'OFFICE PUSH-LATCH',
    documentText:
      '8  1  4  0  9  2\n\nမှတ်ချက် — အဆောင်မှူးသည် ဂဏန်းအစဉ်ကို ပြောင်းပြန်လှန် မှတ်သားထားတတ်သည်။',
  },
  sandar_kozaw_letters: {
    id: 'sandar_kozaw_letters',
    kind: 'document',
    title: 'ခေါက်ထားသော စာလွှာများ (K.Z.)',
    subtitle: 'မင်ပြာလက်ရေး • ခေါက်ရာထပ်နေသည်',
    icon: 'mail',
    documentHeader: 'Sandar —',
    documentText:
      'လက်ဖက်ရည်ဆိုင် သွားတဲ့ကိစ္စကို မေ ရိပ်မိနေပြီ။ ငါတို့အကြောင်း မေ သိသွားရင် ငါတို့နှစ်ယောက်စလုံး ဒီအဆောင်မှာ ဆက်နေလို့ မရတော့ဘူး။',
    documentSignature: '— K.Z.',
  },
  curfew_log: {
    id: 'curfew_log',
    kind: 'document',
    title: 'ညမထွက်ရ မှတ်တမ်းစာရွက်',
    subtitle: 'ဩဂုတ် ၁၉၉၈',
    icon: 'file-text',
    documentHeader: 'ညမထွက်ရ စစ်ဆေးမှု မှတ်တမ်း',
    documentText:
      'ရက်စွဲ — ၁၄-၈-၁၉၉၈\nအချိန် — ည ၁၁:၄၅ နာရီ\nအဆောင်အထွက်တံခါးများအားလုံးကို ပိတ်သိမ်းစစ်ဆေးပြီးဖြစ်သည်။',
  },

  // =========================================================================
  // INVENTORY TOOLS, KEYS & RELICS (Pure Physical Observation — Zero Spoilers)
  // =========================================================================
  bobby_pin: {
    id: 'bobby_pin',
    kind: 'object',
    title: 'သံမဏိဆံညှပ်',
    subtitle: 'သတ္တု • ကွေးကောက်နေသည်',
    icon: 'key',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Spring Steel' },
      { label: 'အခြေအနေ', value: 'အဖျားကွေး၊ ဆေးကွာ' },
    ],
    observation:
      'ပါးလွှာပြီး ခိုင်ခံ့သည့် သံမဏိဆံညှပ်ငယ်။ အနက်ရောင်ဆေးသားများ တစ်စိတ်တစ်ပိုင်း ကွာကျနေပြီး လက်မနှင့်ဖိကြည့်ပါက မာကျောစွာ ပြန်ကန်ထွက်သည့် အနေအထားရှိသည်။',
  },
  desk_hairpin: {
    id: 'desk_hairpin',
    kind: 'object',
    title: 'သံမဏိဆံညှပ်',
    subtitle: 'သတ္တုခွက်ထဲရှိ ဆံညှပ်',
    icon: 'key',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Spring Steel' },
      { label: 'အခြေအနေ', value: 'ကွေးနေသည်' },
    ],
    observation:
      'သံမဏိခဲတံခွက်ထဲတွင် ကျန်ရစ်နေသော ငွေရောင်သန်းသည့် ဆံညှပ်တစ်ချောင်း။ ခြောက်သွေ့နေသော မင်စက်ဟောင်းများ အနည်းငယ် ကပ်ငြိနေသည်။',
  },
  wooden_bat: {
    id: 'wooden_bat',
    kind: 'object',
    title: 'ကျွန်းပျဉ်တုံးကြီး',
    subtitle: '၁.၁ မီတာ • ကျွန်းသားဟောင်း',
    icon: 'hammer',
    image: '/assets/scenes/room_4b_wardrobe_bat.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Aged Teak' },
      { label: 'အလေးချိန်', value: 'လေးလံ' },
    ],
    observation:
      '၁.၁ မီတာခန့် ရှည်လျားပြီး ထုထည်မာကျောသည့် ကျွန်းပျဉ်ပြားတုံးကြီး။ အောက်ခြေပိုင်းတွင် စိုထိုင်းမှုကြောင့် အရောင်ရင့်နေပြီး သံချောင်းဖြုတ်ထားသည့် အပေါက်ဟောင်းများ ကျန်ရှိနေသည်။',
  },
  wooden_table_leg: {
    id: 'wooden_table_leg',
    kind: 'object',
    title: 'ကျွန်းသား စားပွဲခြေတံ',
    subtitle: 'ကျိုးပဲ့နေသော သစ်သားတုံး',
    icon: 'hammer',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Teak Timber' },
      { label: 'အခြေအနေ', value: 'အဖျားကွဲအက်' },
    ],
    observation:
      'လေးလံသည့် ကျွန်းသားတုံး။ အဆက်နေရာတွင် သစ်သားမျှင်များ ကွဲအက်နေပြီး လက်ဆုပ်ကိုင်ရန် ခိုင်မာသည်။',
  },
  wooden_stick: {
    id: 'wooden_stick',
    kind: 'object',
    title: 'ကျွန်းပျဉ်တုံးကြီး',
    subtitle: 'နံရံမှီထားသော ပျဉ်ပြား',
    icon: 'hammer',
    image: '/assets/scenes/room_4b_wardrobe_bat.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Aged Teak' },
      { label: 'အလျား', value: '1.1 m' },
    ],
    observation:
      'အဝတ်ဗီရိုဘေး နံရံတွင် မှီထောင်ထားသည့် မာကျောသော ကျွန်းပျဉ်တုံး။ မျက်နှာပြင်တွင် ခြစ်ရာများနှင့် မှိုစွဲနေသော အကွက်များ ရှိနေသည်။',
  },
  magnetic_compass: {
    id: 'magnetic_compass',
    kind: 'object',
    title: 'ရှေးဟောင်း သံလိုက်အိမ်မြှောင်',
    subtitle: 'တုန်ခါနေသော ကြေးဝါအိမ်မြှောင်',
    icon: 'compass',
    image: '/assets/ui/magnetic_compass.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Tarnished Brass' },
      { label: 'အပ်အခြေအနေ', value: 'မငြိမ်မသက် တုန်ခါ' },
    ],
    observation:
      'N, E, S, W အမှတ်အသားများ ထွင်းထုထားသည့် လေးလံသော ကြေးဝါအိတ်ဆောင် အိမ်မြှောင်။ မှန်မျက်နှာပြင်တွင် ခြစ်ရာများ ထင်နေပြီး အတွင်းရှိ အနီရောင်သံလိုက်အပ်သည် မြောက်အရပ်သို့ မညွှန်ဘဲ တဆတ်ဆတ် တုန်ခါလည်ပတ်နေသည်။',
  },
  relic_compass: {
    id: 'relic_compass',
    kind: 'object',
    title: 'ရှေးဟောင်း သံလိုက်အိမ်မြှောင်',
    subtitle: 'ကြေးဝါ • ၁၉၉၈ မတိုင်မီ လက်ရာ',
    icon: 'compass',
    image: '/assets/ui/magnetic_compass.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Tarnished Brass' },
      { label: 'အခြေအနေ', value: 'အပ်တုန်ခါနေ' },
    ],
    observation:
      'သစ်သားသေတ္တာအတွင်းမှ တွေ့ရသည့် ကြေးဝါသံလိုက်အိမ်မြှောင်။ အဖုံးဘောင်တွင် စိမ်းညိုရောင် ကြေးချေးများ တက်နေသည်။',
  },
  small_brass_key_32: {
    id: 'small_brass_key_32',
    kind: 'object',
    title: 'ကြေးသော့ (၃၂)',
    subtitle: "တံဆိပ် — '32'",
    icon: 'key',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Tarnished Brass' },
      { label: 'အမှတ်အသား', value: '32' },
    ],
    observation:
      "မျက်နှာပြင်ပေါ်တွင် '32' ဟု နံပါတ်ရိုက်နှိပ်ထားသည့် သေးငယ်သော ကြေးဝါသော့ငယ်။ ဆပ်ပြာရည်စိမ်ထားသကဲ့သို့ အေးစက်စိုစွတ်နေပြီး သော့သွားများ ပါးလွှာသည်။",
  },
  brass_key: {
    id: 'brass_key',
    kind: 'object',
    title: 'ကြေးသော့ (၃၂)',
    subtitle: "တံဆိပ် — '32'",
    icon: 'key',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Tarnished Brass' },
      { label: 'အမှတ်အသား', value: '32' },
    ],
    observation:
      "မျက်နှာပြင်ပေါ်တွင် '32' ဟု နံပါတ်ရိုက်နှိပ်ထားသည့် သေးငယ်သော ကြေးဝါသော့ငယ်။",
  },
  key_14: {
    id: 'key_14',
    kind: 'object',
    title: 'သော့ (၁၄)',
    subtitle: "တံဆိပ် — '14'",
    icon: 'key',
    image: '/assets/items/key_14_drop.png',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Aged Brass' },
      { label: 'အမှတ်အသား', value: '14' },
    ],
    observation:
      "နံပါတ် '၁၄' ဟု ရိုက်နှိပ်ထားသည့် ကြေးဝါသော့ဟောင်း။ ခေါင်းပိုင်းတွင် ဖွာလန်နေသော နိုင်လွန်ကြိုးစတစ်စကို ချည်နှောင်ထားသည်။",
  },
  key_stairway_gate: {
    id: 'key_stairway_gate',
    kind: 'object',
    title: 'သံမည်းသော့ကြီး',
    subtitle: 'လေးလံသော သွန်းသံသော့',
    icon: 'key',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Blackened Iron' },
      { label: 'အလေးချိန်', value: 'လေးလံ' },
    ],
    observation:
      'လေးလံပြီး အရောင်မည်းနေသည့် သွန်းသံသော့ကြီး။ သော့သွားများ ထူထဲမာကျောပြီး အစွန်းများတွင် သံချေးအကွက်များ တက်နေသည်။',
  },
  coiled_nylon_rope: {
    id: 'coiled_nylon_rope',
    kind: 'object',
    title: 'နိုင်လွန်ကြိုးခွေ',
    subtitle: 'ကျစ်ထားသော ကြိုးခွေ',
    icon: 'wind',
    image: '/assets/scenes/washroom_rope_zoom.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Frayed Braided Cord' },
      { label: 'အခြေအနေ', value: 'စိုထိုင်း၊ ခိုင်ခံ့' },
    ],
    observation:
      'ခိုင်ခံ့စွာ ကျစ်ထားသည့် ကြိုးခွေ။ စိုထိုင်းမှုကြောင့် အနည်းငယ် တောင့်တင်းနေပြီး အစွန်းတစ်ဖက်တွင် ကြိုးမျှင်များ ဖွာနေသည်။',
  },
  nylon_rope: {
    id: 'nylon_rope',
    kind: 'object',
    title: 'နိုင်လွန်ကြိုးခွေ',
    subtitle: 'ကျစ်ထားသော နိုင်လွန်ကြိုး',
    icon: 'wind',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Braided Nylon' },
      { label: 'အခြေအနေ', value: 'ခိုင်ခံ့' },
    ],
    observation: 'အလေးချိန် ခံနိုင်ရည်ရှိသည့် ထူထဲသော နိုင်လွန်ကြိုးခွေ။',
  },
  black_beeswax_candle: {
    id: 'black_beeswax_candle',
    kind: 'object',
    title: 'ဖယောင်းတိုင်နက်',
    subtitle: 'ပျားဖယောင်းနက်',
    icon: 'flame',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Black Beeswax' },
      { label: 'အနံ့', value: 'ပျားဖယောင်းနှင့် ကျပ်ခိုးနံ့' },
    ],
    observation:
      'လက်ဖြင့် ကျစ်ထားသည့် ထူထဲသော အနက်ရောင် ပျားဖယောင်းတိုင်။ မျက်နှာပြင်တွင် လက်ဗွေရာများ ထင်ကျန်နေပြီး ချည်မီးစာမှာ ကျပ်ခိုးရောင် သန်းနေသည်။',
  },
  matchbox_three_stars: {
    id: 'matchbox_three_stars',
    kind: 'object',
    title: 'မီးခြစ်ဆံဗူး (ကြယ် ၃ လုံး)',
    subtitle: 'မီးခြစ်ဆံ ၃ ချောင်း ကျန်သည်',
    icon: 'flame',
    physicalSpecs: [
      { label: 'အမှတ်တံဆိပ်', value: 'Three Stars' },
      { label: 'အခြေအနေ', value: 'စက္ကူဗူး ဟောင်းနွမ်း' },
    ],
    observation:
      "၁၉၉၀ ပြည့်နှစ်ပိုင်း 'ကြယ်တံခွန် ၃ လုံး' တံဆိပ် စက္ကူမီးခြစ်ဗူးဟောင်း။ ဘေးဘက် ယမ်းပြားမှာ ပွန်းပဲ့နေပြီး အထဲတွင် ဆာလဖာထိပ်ဖူးပါ မီးခြစ်ဆံ ၃ ချောင်းသာ ကျန်ရှိတော့သည်။",
  },
  bronze_prayer_bell: {
    id: 'bronze_prayer_bell',
    kind: 'object',
    title: 'ကြေးခေါင်းလောင်းငယ်',
    subtitle: 'သွန်းကြေး • အက္ခရာထွင်းထုထားသည်',
    icon: 'bell',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Cast Bronze' },
      { label: 'အခြေအနေ', value: 'အစိမ်းရောင် ကြေးချေးတက်' },
    ],
    observation:
      'ရှေးဟောင်းအက္ခရာများ ဝိုင်းပတ်ထွင်းထုထားသည့် သွန်းကြေးခေါင်းလောင်းငယ်။ အပြင်ဘက်တွင် စိမ်းညိုရောင် ကြေးချေးများ တက်နေပြီး လက်ကိုင်မှာ အေးစက်လေးလံသည်။',
  },
  battery_pair: {
    id: 'battery_pair',
    kind: 'object',
    title: 'ဓာတ်ခဲအကြီး (၂) လုံး',
    subtitle: 'D-Cell Zinc-Carbon',
    icon: 'zap',
    physicalSpecs: [
      { label: 'အမျိုးအစား', value: 'Zinc-Carbon (D)' },
      { label: 'အခြေအနေ', value: 'ထိပ်စွန်း အနည်းငယ် စွန်းထင်း' },
    ],
    observation:
      '၁၉၉၈ ခုနှစ်ဝန်းကျင် ထုပ်ပိုးမှုပုံစံဖြင့် ဓာတ်ခဲအကြီး ၂ လုံး။ ကိုယ်ထည်မှာ ခြောက်သွေ့နေသော်လည်း သတ္တုခေါင်းပိုင်းတွင် အဖြူရောင် အောက်ဆိုဒ်မှုန့် အနည်းငယ် တက်နေသည်။',
  },
  iron_pulley: {
    id: 'iron_pulley',
    kind: 'object',
    title: 'သံဘီးကြီး',
    subtitle: 'ကြေးဝါချိတ်ပါ စက်သီးဘီး',
    icon: 'anchor',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Cast Iron & Brass' },
      { label: 'အခြေအနေ', value: 'ဆီချောနေ၊ ချောမွေ့' },
    ],
    observation:
      'ကြေးဝါချိတ်ကွင်း ပါရှိသည့် လေးလံသော သံသွန်းစက်သီးဘီး။ ဝင်ရိုးတွင် အမဲဆီများ သုတ်လိမ်းထားသဖြင့် လှည့်ကြည့်ပါက အသံမထွက်ဘဲ ချောမွေ့စွာ လည်ပတ်သည်။',
  },
  rusty_machete: {
    id: 'rusty_machete',
    kind: 'object',
    title: 'ဓားမကြီး',
    subtitle: 'သံမည်းဓားသွား • ရော်ဘာလက်ကိုင်',
    icon: 'sword',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Forged Iron' },
      { label: 'အခြေအနေ', value: 'သံချေးစွန်း၊ ဓားသွားတုံး' },
    ],
    observation:
      'ရော်ဘာကြိုးပတ်ထားသည့် လက်ကိုင်ပါ ဓားမကြီး။ ဓားသွားတစ်လျှောက် သံချေးအကွက်များနှင့် ထစ်ရာများ ရှိနေသော်လည်း ကိုယ်ထည်မှာ ထူထဲလေးလံသည်။',
  },
  cassette_tape_may: {
    id: 'cassette_tape_may',
    kind: 'object',
    title: 'မိုက်ခရို တိတ်ခွေ',
    subtitle: 'တံဆိပ်မဲ့ • 1998.08.12',
    icon: 'disc',
    physicalSpecs: [
      { label: 'ရက်စွဲမှတ်', value: '1998.08.12' },
      { label: 'အမျိုးအစား', value: 'Microcassette' },
    ],
    observation:
      "အပေါ်ဘက်တွင် မှိန်ဖျော့နေသော မင်ဖြင့် '1998.08.12' ဟု ရေးမှတ်ထားသည့် မိုက်ခရို တိတ်ခွေငယ်။ ပလတ်စတစ်မှန်ကွက်အတွင်း၌ သံလိုက်တိပ်ကြိုးခွေ ပြတ်တောက်ခြင်းမရှိဘဲ ကျန်ရှိနေသည်။",
  },

  // =========================================================================
  // 3D WORLD PROPS & ROOMS (Pure Physical Observation — Zero Spoilers)
  // =========================================================================
  room4b_desk_stool: {
    id: 'room4b_desk_stool',
    kind: 'object',
    title: 'ကျွန်းသားခုံပု',
    subtitle: 'အခန်း ၄B စာကြည့်ခုံ',
    icon: 'package',
    observation:
      'ဟောင်းနွမ်းနေသည့် ကျွန်းသားခုံပုလေး။ ခြေထောက်အဆက်များ အနည်းငယ် ချောင်နေသော်လည်း ထိုင်၍ရသေးသည်။',
  },
  room4b_wall_mirror: {
    id: 'room4b_wall_mirror',
    kind: 'object',
    title: 'နံရံကပ် မှန်ဝိုင်းဟောင်း',
    subtitle: 'အက်ကြောင်းနှင့် ရေငွေ့စွဲနေသည်',
    icon: 'eye',
    observation:
      'အစွန်းတစ်လျှောက် အက်ကြောင်းများနှင့် ရေငွေ့များ စွဲနေသည့် မှန်ဝိုင်းဟောင်း။ မှန်ပြင်နောက်ခံ ပြဒါးများ အစက်အပြောက် ဖြစ်နေသည်။',
  },
  underbed_box: {
    id: 'underbed_box',
    kind: 'object',
    title: 'ကျွန်းသား သေတ္တာငယ်',
    subtitle: 'ကုတင်အောက်ရှိ သစ်သားသေတ္တာ',
    icon: 'package',
    observation:
      'ဖုန်မှုန့်များ ဖုံးလွှမ်းနေသည့် ကျွန်းသားသေတ္တာငယ်။ ကြေးဝါသော့ခတ်ချိတ်မှာ သံချေးမတက်ဘဲ ပွတ်တိုက်ထားသလို ချောမွေ့နေသည်။',
  },
  box_lid: {
    id: 'box_lid',
    kind: 'object',
    title: 'သေတ္တာအဖုံး',
    subtitle: 'ကျွန်းသားပတ္တာတပ် အဖုံး',
    icon: 'package',
    observation:
      'ကြေးဝါပတ္တာငယ်များ တပ်ဆင်ထားသည့် ကျွန်းသားသေတ္တာအဖုံး။ အဖုံးအတွင်းဘက်တွင် ကတ္တီပါစဟောင်း အကြွင်းအကျန်များ ကပ်နေသည်။',
  },
  room4b_door: {
    id: 'room4b_door',
    kind: 'object',
    title: 'အခန်း ၄B ကျွန်းတံခါး',
    subtitle: 'အပြင်ဘက်မှ သော့ခတ်ထားသည်',
    icon: 'lock',
    observation:
      'ထူထဲသည့် ကျွန်းသားအခန်းတံခါး။ သော့ပေါက်အတွင်းဘက်တွင် သံမဏိသော့တံ တစ်စိတ်တစ်ပိုင်း ထိုးထွက်နေပြီး တံခါးဘောင်အောက်ခြေတွင် ရေစိုအကွက်များ စွဲနေသည်။',
  },
  desk_drawer: {
    id: 'desk_drawer',
    kind: 'object',
    title: 'စာကြည့်စားပွဲ အံဆွဲ',
    subtitle: 'ကျွန်းသားအံဆွဲ',
    icon: 'package',
    observation:
      '၁၉၉၈ ခုနှစ်ဟောင်း ကျွန်းသားစာကြည့်စားပွဲ အံဆွဲ။ အတွင်းဘက်တွင် ဖုန်မှုန့်နှင့် ခြောက်သွေ့နေသော သစ်သားစများမှလွဲ၍ ဗလာသာဖြစ်သည်။',
  },
  wooden_wardrobe: {
    id: 'wooden_wardrobe',
    kind: 'object',
    title: 'ကျွန်းသစ် အဝတ်ဗီရို',
    subtitle: 'အခန်း ၄B • နှစ်တံခါးဗီရို',
    icon: 'package',
    observation:
      'အရပ်မြင့်သော ကျွန်းသစ်အဝတ်ဗီရိုကြီး။ အတွင်းဘက်တွင် ပရုတ်လုံးနံ့ဟောင်းနှင့် စိုစွတ်သော သစ်သားနံ့တို့ ရောထွေးနေသည်။',
  },
  upstairs_blocked_door: {
    id: 'upstairs_blocked_door',
    kind: 'object',
    title: 'အပေါ်ထပ် လှေကားတံခါး',
    subtitle: 'သစ်သားပြားများဖြင့် ရိုက်ပိတ်ထားသည်',
    icon: 'lock',
    observation:
      'အပေါ်ထပ်သို့ တက်သည့် တံခါးကို ကြမ်းတမ်းသော သစ်သားပြားများဖြင့် ကန့်လန့်ဖြတ် ရိုက်ပိတ်ထားပြီး သံချေးတက်နေသည့် သော့ခလောက်ကြီး ချိတ်ဆွဲထားသည်။',
  },
  downstairs_steel_cage: {
    id: 'downstairs_steel_cage',
    kind: 'object',
    title: 'အောက်ထပ် သံတိုင်လှောင်အိမ်',
    subtitle: 'သံတိုင်များ • ညမထွက်ရ အတားအဆီး',
    icon: 'lock',
    observation:
      'လှေကားခြေရင်းကို ကာရံထားသည့် လေးလံသော သံတိုင်လှောင်အိမ်။ သံတိုင်ကြားမှ အပြင်ဘက် မှောင်မည်းနေသော မုတ်သုံမိုးရေထဲက ခြံဝင်းကို မြင်နေရသည်။',
  },
  locker_09: {
    id: 'locker_09',
    kind: 'object',
    title: 'သံမဏိလော့ကာ ၀၉',
    subtitle: "တံဆိပ် — '09'",
    icon: 'package',
    image: '/assets/scenes/locker_09_zoom.jpg',
    observation:
      'သံချေးတက်ပြီး ဆေးသားကွာကျနေသည့် အစိမ်းရင့်ရောင် သံမဏိလော့ကာ ၀၉။ လေဝင်ပေါက်တန်းများကြားတွင် ဖုန်မှုန့်များ ကပ်ငြိနေသည်။',
  },
  locker_10: {
    id: 'locker_10',
    kind: 'object',
    title: 'သံမဏိလော့ကာ ၁၀',
    subtitle: "တံဆိပ် — '10'",
    icon: 'package',
    image: '/assets/scenes/locker_10_interior.jpg',
    observation:
      'တံဆိပ် \'10\' ရိုက်နှိပ်ထားသည့် သံမဏိလော့ကာ။ အပေါ်ဘက် လေဝင်ပေါက်အနီးတွင် ပင့်ကူမျှင်များ တွဲလောင်းကျနေသည်။',
  },
  locker_10_notebook: {
    id: 'locker_10_notebook',
    kind: 'document',
    title: 'ဓာတုဗေဒ မှတ်စုစာအုပ်',
    subtitle: 'လော့ကာ ၁၀ • ၁၉၉၈',
    icon: 'file-text',
    documentHeader: 'CHEM LAB NOTES — 1998',
    documentText:
      'ရေစိုပျက်စီးနေသည့် ဓာတုဗေဒ မှတ်စုစာအုပ်ဟောင်း။ စာမျက်နှာအစွန်းဘေးတွင် ခဲတံဖြင့် ခပ်သဲ့သဲ့ ခြစ်ရေးထားသည် —\n\n"၁၀၄.၂ AM — သန်းခေါင်ကျော် ဂစ်တာသံစဉ် လွင့်ပျံ့ရာနေရာ"',
    observation:
      'စာအုပ်အဖုံးဘေးတွင် ခဲတံဖြင့် ခြစ်ရေးထားသည် - ၁၀၄.၂ AM။',
  },
  locker_12: {
    id: 'locker_12',
    kind: 'object',
    title: 'သံမဏိလော့ကာ ၁၂',
    subtitle: "တံဆိပ် — '12'",
    icon: 'package',
    observation:
      'အစိမ်းရင့်ရောင် ဆေးသားကွာကျနေသည့် လော့ကာ ၁၂။ သံချေးကွက်များနှင့် ဖုန်တက်နေသော လေဝင်ပေါက်များ ပါရှိသည်။',
  },
  locker_12_note: {
    id: 'locker_12_note',
    kind: 'document',
    title: 'စုတ်ပြဲနေသော အဆောင်သတိပေးစာ',
    subtitle: 'လော့ကာ ၁၂ • ၁၉၉၈',
    icon: 'file-text',
    documentHeader: 'အဆောင်မှူးရုံးခန်း သတိပေးချက် (၁၉၉၈)',
    documentText:
      'ည ၁၁:၃၀ နာရီ ညမထွက်ရအမိန့် ခေါင်းလောင်းသံ မတိုင်မီ ကျောင်းသူအားလုံး မိမိတို့အခန်းတွင်းသို့ ပြန်ဝင်ကြရမည်။\n\nစင်္ကြံမီးများ ငြှိမ်းသတ်ပြီးနောက် မည်သူမျှ စင်္ကြံနှင့် ရေချိုးခန်းဘက်သို့ မထွက်ရ။',
    observation:
      '၁၉၉၈ ခုနှစ် အဆောင်စည်းကမ်း သတိပေးစာရွက်ဟောင်း အပိုင်းအစ။',
  },
  locker_14: {
    id: 'locker_14',
    kind: 'object',
    title: 'သံမဏိလော့ကာ ၁၄',
    subtitle: "တံဆိပ် — '14'",
    icon: 'lock',
    image: '/assets/scenes/locker_14_zoom.jpg',
    observation:
      'လေးလံသည့် ကြေးဝါသော့ခလောက်တစ်လုံး ချိတ်ဆွဲထားသော လော့ကာ ၁၄။ သော့ကွင်းပတ်ပတ်လည်တွင် သတ္တုခြစ်ရာဟောင်းများ ထင်ကျန်နေသည်။',
  },
  locker_32: {
    id: 'locker_32',
    kind: 'object',
    title: 'သံမဏိလော့ကာ ၃၂',
    subtitle: "တံဆိပ် — '32'",
    icon: 'lock',
    image: '/assets/scenes/locker_32_zoom.jpg',
    observation:
      'အောက်တန်းရှိ \'32\' ဟု ရေးထားသည့် လော့ကာ။ သတ္တုချိတ်ကွင်းတွင် သံချေးတက်နေသော သော့ခလောက်တစ်လုံး ချိတ်ဆွဲထားသည်။',
  },
  locker_32_slip: {
    id: 'locker_32_slip',
    kind: 'document',
    title: 'အဆောင်ပြင်ဆင်ရေး စလစ်စက္ကူ',
    subtitle: 'လော့ကာ ၃၂ • ပန်းရောင်စလစ်',
    icon: 'file-text',
    documentHeader: 'HOSTEL SLIP — MAINTENANCE & ACCESS',
    documentText:
      "Warden Office Electronic Push-Latch Overwrite:\n[ 8  1  4  0  9  2 ]\n\nNote: Caretaker mirrors all sequence inputs for emergency security.\n(အရေးပေါ် လုံခြုံရေးအတွက် အဆောင်မှူးသည် ဂဏန်းအစဉ်အားလုံးကို ပြောင်းပြန်လှန် မှတ်သားထားသည်။)",
    observation:
      "ပန်းရောင်စလစ်စက္ကူပေါ်တွင် '8 1 4 0 9 2' ဟု ရေးမှတ်ထားသည်။",
  },
  locker_32_letters: {
    id: 'locker_32_letters',
    kind: 'document',
    title: 'ခေါက်ထားသော စာလွှာများ (K.Z.)',
    subtitle: 'စန္ဒာထံ လိပ်မူထားသော စာစည်း',
    icon: 'mail',
    documentHeader: 'စန္ဒာ ထံသို့ — (K.Z.)',
    documentText:
      "Sandar —\nလက်ဖက်ရည်ဆိုင် သွားတာတွေကို သူမ သံသယဝင်နေပြီ။\nအကယ်၍ May သာ ငါတို့အကြောင်း သိသွားရင် ငါတို့နှစ်ယောက်စလုံး ဒီအဆောင်မှာ ဆက်နေလို့မရတော့ဘူး။\n\n— K.Z.",
    documentSignature: '— ကိုဇော်',
    observation:
      "ကြိုးနီဖြင့် စည်းထားသည့် 'K.Z.' လက်မှတ်ပါ စာလွှာအစည်း။",
  },
  locker_32_books: {
    id: 'locker_32_books',
    kind: 'object',
    title: 'မြန်မာစာအုပ်အထပ်',
    subtitle: 'လော့ကာ ၃၂ • ကျောင်းသားသုံး ဖတ်စာအုပ်များ',
    icon: 'book-open',
    image: '/assets/scenes/locker_32_zoom.jpg',
    observation:
      'ဖုန်မှုန့်နှင့် ပင့်ကူမျှင်များ ကပ်ငြိနေသော စန္ဒာ၏ ဘူမိဗေဒနှင့် သင်္ချာဖတ်စာအုပ် ၃ အုပ်။ အပေါ်ဆုံးစာအုပ်တွင် "လျှို့ဝှက်နတ်စာ" ဟု ခေါင်းစဉ်တပ်ထားသည်။',
  },
  locker_32_notebook: {
    id: 'locker_32_notebook',
    kind: 'document',
    title: 'စပရိန်ချုပ် မှတ်တမ်းစာအုပ်',
    subtitle: 'လော့ကာ ၃၂ • အောက်တန်းစင်',
    icon: 'file-text',
    documentHeader: 'မှတ်တမ်းစာအုပ် (၁၉၉၈)',
    documentText:
      'မေ ပျောက်ဆုံးသည့်ည...\nစင်္ကြံအရှေ့ဘက် အဆောင်မှူးရုံးခန်းဘက်မှ အသံများ ကြားခဲ့ရသည်။\nသော့ခလောက်ဂဏန်းများကို အဆောင်မှူးက အမြဲ ပြောင်းပြန်မှတ်တတ်သည်။',
    observation:
      'လော့ကာ ၃၂ အောက်တန်းတွင် ထားခဲ့သော စပရိန်ချုပ် မှတ်တမ်းစာအုပ်ဟောင်း။',
  },
  caretaker_door: {
    id: 'caretaker_door',
    kind: 'object',
    title: 'အဆောင်မှူးနှင့် မှတ်တမ်းရုံး တံခါး',
    subtitle: 'Hostel Warden & Records Office - 1998',
    icon: 'lock',
    image: '/assets/scenes/caretaker_keypad_zoom.jpg',
    observation:
      'ကျွန်းသားတံခါးပေါ်တွင် "Hostel Warden & Records Office - 1998 / အဆောင်မှူးနှင့် မှတ်တမ်းရုံး - ၁၉၉၈" ဟု ရေးထားပြီး ဂဏန်း ၆ လုံးပါ ကြေးဝါသော့ခလောက် တပ်ဆင်ထားသည်။',
  },
  caretaker_plaque: {
    id: 'caretaker_plaque',
    kind: 'object',
    title: 'အဆောင်မှူးအခန်း နံပါတ်ပြား',
    subtitle: 'အခန်း ၁၀၁ • ၁၉၉၈',
    icon: 'file-text',
    observation:
      'အနက်ရောင်နှင့် ရွှေရောင်ဘောင်ခတ်ထားသော သတ္တုဆိုင်းဘုတ်တွင် "အဆောင်မှူး • အခန်း ၁၀၁ • ၁၉၉၈" ဟု ရေးထိုးထားသည်။',
  },
  caretaker_desk_ledger: {
    id: 'caretaker_desk_ledger',
    kind: 'document',
    title: 'အဆောင်မှူး ၁၉၉၈ မှတ်တမ်းစာအုပ်',
    subtitle: 'အဆောင်မှူးရုံးခန်း • စားပွဲပေါ်',
    icon: 'book-open',
    image: '/assets/scenes/caretaker_office_overview.jpg',
    documentHeader: 'အဆောင်မှူး နေ့စဉ်မှတ်တမ်း (၁၉၉၈)',
    documentText:
      'ဩဂုတ်လ ၁၉၉၈...\nမေ ပျောက်ဆုံးသွားသည့်ညတွင် မှတ်တမ်းများ ရုတ်တရက် ရပ်တန့်သွားသည်။\n\n"စန္ဒာ့ထံမှ ကျပ် ၅၀၀၀ လက်ခံရရှိပြီးနောက် ရေတွင်းဟောင်းကို အသေပိတ်ရန် စီစဉ်ခဲ့သည်။ — အဆောင်မှူး"',
    observation:
      'စားပွဲပေါ်တွင် ဖွင့်လှစ်ထားသော ၁၉၉၈ ခုနှစ် အဆောင်မှူး မှတ်တမ်းစာအုပ်ကြီး။',
  },
  caretaker_glass_cabinet: {
    id: 'caretaker_glass_cabinet',
    kind: 'object',
    title: 'မှန်ဘောင် ခင်းကျင်းဗီရို',
    subtitle: 'အဆောင်မှူးရုံးခန်း • ဘယ်ဘက်နံရံ',
    icon: 'eye',
    image: '/assets/scenes/caretaker_office_overview.jpg',
    observation:
      'ကတ္တီပါအနက်ခင်းထားသော မှန်ဘောင်ဗီရို။ အတွင်းတွင် ရှေးဟောင်း ရိုးရာကြေးဝါခေါင်းလောင်းတစ်လုံး သိမ်းဆည်းထားသည်။',
  },
  prayer_altar: {
    id: 'prayer_altar',
    kind: 'object',
    title: 'အစောင့်နတ်စင်',
    subtitle: 'ကျွန်းသားနတ်စင် • ဖုန်မှုန့်များ ဖုံးနေသည်',
    icon: 'flame',
    image: '/assets/scenes/prayer_altar_zoom.jpg',
    observation:
      'ကျွန်းသားဖြင့် ထုလုပ်ထားသည့် ရှေးဟောင်းနတ်စင်။ ဘေးနှစ်ဖက်တွင် ဒေါင်းရုပ်ထုများ ပါရှိပြီး ပင့်ကူမျှင်များ တွဲလောင်းကျနေသည်။',
  },
  prayer_stone_tablet: {
    id: 'prayer_stone_tablet',
    kind: 'document',
    title: 'ကျောက်စာတိုင် (နတ်စင်ကျောက်စာ)',
    subtitle: 'နတ်စင်စားပွဲ • ဘယ်ဘက်',
    icon: 'file-text',
    image: '/assets/scenes/prayer_altar_zoom.jpg',
    documentHeader: 'နယ်ခြားတံခါးစောင့် ကျောက်စာ',
    documentText:
      'မီးတိုင်သုံးတိုင်\nထောင်မတ်တောက်လောင်၍\nကြေးဝါသံ\nမြည်ဟည်းလာသောအခါ၊\nနယ်ခြားတံခါးစောင့်\nအရှင်သည်\nမိန့်တော်မူလိမ့်မည်။',
    observation:
      'မီးလျှံတံဆိပ် ထွင်းထုထားသော ကျောက်စာတိုင်ပေါ်တွင် ဖယောင်းတိုင် ၃ တိုင်ထွန်းညှိ၍ ကြေးဝါသံမြည်ဟည်းရန် ရေးထိုးထားသည်။',
  },
  balcony_door: {
    id: 'balcony_door',
    kind: 'object',
    title: 'ဝရံတာ မှန်တံခါး',
    subtitle: 'အရှေ့ဘက် စင်္ကြံအဆုံး',
    icon: 'eye',
    observation:
      'နှင်းခဲမှန်တပ်ထားသည့် ကျွန်းတံခါး။ မှန်ပြင်အပြင်ဘက်တွင် မုတ်သုံမိုးစက်များ ရိုက်ခတ်နေပြီး အေးစက်သော လေစီးကြောင်း တံခါးကြားမှ တိုးဝင်နေသည်။',
  },
  bathroom_mirrors: {
    id: 'bathroom_mirrors',
    kind: 'object',
    title: 'ရေချိုးခန်း မှန်ပြင်ကြီး',
    subtitle: 'မှန်အက်ကြောင်းနှင့် ဘောင်ပေါ်မှ ကုတ်ခြစ်စာ',
    icon: 'eye',
    image: '/assets/scenes/washroom_mirror_zoom.jpg',
    physicalSpecs: [
      { label: 'အမှတ်အသား', value: 'Locker 14 - 1998' },
      { label: 'ဘောင်စာတန်း', value: 'သုံးစွဲပစ္စည်းကာပံ - ၄' },
    ],
    observation:
      'ကျွန်းသားဘောင်ကြီးဖြင့် ကပ်ထားသည့် မှန်ပြင်ရှည်။ ဘယ်ဘက်မှန်သားတွင် ပင့်ကူမျှင်သဖွယ် အက်ကြောင်းများ ပြန့်နှံ့နေပြီး အစွန်းတစ်လျှောက် ရေငွေ့နှင့် မှိုစက်များ စွဲနေသည်။ အောက်ခြေသစ်သားဘောင်တွင် "Locker 14 - 1998" နှင့် "သုံးစွဲပစ္စည်းကာပံ - ၄" ဟု ခြစ်ထွင်းထားသည်ကို မြင်တွေ့ရသည်။',
  },
  washroom_overhead_rope: {
    id: 'washroom_overhead_rope',
    kind: 'object',
    title: 'မျက်နှာကြက် ရေပိုက်ပေါ်မှ ကြိုးခွေ',
    subtitle: 'သံချေးတက်ပိုက် • ကြိုးစ ဖွာလန်နေသည်',
    icon: 'wind',
    image: '/assets/scenes/washroom_rope_zoom.jpg',
    physicalSpecs: [
      { label: 'ပစ္စည်း', value: 'Frayed Hemp Rope' },
      { label: 'အခြေအနေ', value: 'စိုထိုင်းပြီး အမျှင်များ ဖွာနေသည်' },
    ],
    observation:
      'ရေစက်များ တတောက်တောက်ကျနေသည့် သံချေးတက် ရေပိုက်ကြီးပတ်လည်တွင် ထူထဲသည့် ကြိုးခွေတစ်ခွေကို တင်းတင်းကျပ်ကျပ် ရစ်ပတ်ထားသည်။ ဖွာလန်နေသည့် ကြိုးစနှစ်ဖက်မှာ အောက်ဘက် ရေချိုးခန်းတံခါးဝရှေ့သို့ တွဲလောင်းကျနေသည်။',
  },
  washroom_stall_door_1: {
    id: 'washroom_stall_door_1',
    kind: 'object',
    title: 'အိမ်သာခန်းတံခါး (၁)',
    subtitle: 'ကျွန်းသားတံခါး • အတွင်းမှ မင်းတုပ်ချထားသည်',
    icon: 'lock',
    observation:
      'စိုထိုင်းနေသည့် ကျွန်းသားတံခါးချပ်။ အတွင်းဘက်မှ သံမင်းတုပ်ဖြင့် ကျပ်နေအောင် ပိတ်ထားသဖြင့် တွန်းဖွင့်၍မရပါ။',
  },
  washroom_stall_door_2: {
    id: 'washroom_stall_door_2',
    kind: 'object',
    title: 'အိမ်သာခန်းတံခါး (၂)',
    subtitle: 'ကျွန်းသားတံခါး • မင်းတုပ်ပွင့်နေသည်',
    icon: 'eye',
    observation:
      'မှိုစွဲနေသော ကျွန်းသားတံခါးချပ်။ သံမင်းတုပ် ဖြုတ်ထားပြီး တွန်းဖွင့်ကြည့်ပါက အတွင်း၌ ရေညှိတက်နေသော အိမ်သာခွက်ကို မြင်တွေ့ရသည်။',
  },
  washroom_stall_door_3: {
    id: 'washroom_stall_door_3',
    kind: 'object',
    title: 'ပတ္တာကျိုးနေသော အိမ်သာခန်းတံခါး (၃)',
    subtitle: 'စောင်းငဲ့ပြီး တစ်ဝက်ဟနေသည်',
    icon: 'eye',
    observation:
      'အပေါ်ပတ္တာ ကျိုးပဲ့သွားသဖြင့် တံခါးဘောင်ထဲတွင် စောင်းငဲ့ပြီး ညပ်နေသည့် ကျွန်းတံခါးချပ်။ တံခါးကြားမှ အတွင်းဘက် အမှောင်ထုကို မြင်နေရသည်။',
  },
  washroom_stall_door_4: {
    id: 'washroom_stall_door_4',
    kind: 'object',
    title: 'ကုတ်ခြစ်ရာပါ အိမ်သာခန်းတံခါး (၄)',
    subtitle: 'ကုတ်ခြစ်ရာများ • အတွင်း၌ ရေလျှံနေသည်',
    icon: 'eye',
    image: '/assets/scenes/washroom_stall_zoom.jpg',
    physicalSpecs: [
      { label: 'တံခါး', value: 'ကျွန်းသား • လက်သည်းကုတ်ခြစ်ရာ' },
      { label: 'အတွင်းပစ္စည်း', value: 'ကွဲအက်နေသော အိမ်သာနှင့် မှန်ကွဲ' },
    ],
    observation:
      'ညာဘက်အစွန်ဆုံး ကျွန်းတံခါးပေါ်တွင် နက်ရှိုင်းသည့် လက်သည်းကုတ်ခြစ်ရာများ ခြစ်ထွင်းနေသည်။ အတွင်းဘက်ရှိ ကွဲအက်နေသော ကြွေအိမ်သာမှ ရေများလျှံကျနေပြီး ကြမ်းပြင်ပေါ်၌ မှန်ဝိုင်းကွဲတစ်ခုနှင့် ဖဲကြိုးအနီတစ်ခု လဲကျနေသည်။',
  },
  washroom_soaking_shirt: {
    id: 'washroom_soaking_shirt',
    kind: 'object',
    title: 'ရေစိမ်ထားသော ရှပ်အင်္ကျီ',
    subtitle: 'အစိမ်းနှင့်အဖြူ အကွက်စိပ်ရှပ်',
    icon: 'package',
    image: '/assets/scenes/washroom_basin_zoom.jpg',
    observation:
      'ရေကန်ထဲတွင် စိမ်ထားသည့် အစိမ်းနှင့်အဖြူ အကွက်စိပ် ကျောင်းသားရှပ်အင်္ကျီ။ ရေစိုနေသော ရင်ဘတ်အိတ်ကပ်ထဲတွင် မာကျောသည့် သတ္တုတစ်ခု စမ်းမိသကဲ့သို့ ဖောင်းကြွနေသည်။',
  },
  courtyard_gate: {
    id: 'courtyard_gate',
    kind: 'object',
    title: 'သံပန်းပင်မခြံဝင်းဂိတ်',
    subtitle: 'သံကြိုးနှင့် သံချေးတက်သော့ခလောက်',
    icon: 'lock',
    image: '/assets/scenes/compound_iron_gate_inspection.jpg',
    observation:
      'အပြင်ဘက်လမ်းမကြီးဆီသို့ ထွက်သည့် သံပန်းဂိတ်တံခါးကြီး။ ထူထဲသော သံကြိုးနှင့် သံချေးတက်နေသော သော့ခလောက်ကြီးဖြင့် အပြင်မှ တင်းကျပ်စွာ ပိတ်ဆို့ထားသည်။',
  },
  courtyard_gate_padlock: {
    id: 'courtyard_gate_padlock',
    kind: 'object',
    title: 'သံကြိုးနှင့် ကြေးဝါသော့ခလောက်',
    subtitle: 'အပြင်ဘက်မှ တင်းကျပ်စွာ ခတ်ထားသည်',
    icon: 'lock',
    image: '/assets/scenes/compound_iron_gate_inspection.jpg',
    observation:
      'လေးလံသော စက်မှုသုံးသံကြိုးကြီးများသည် ဂိတ်တံခါးအလယ်တိုင်နှစ်ခုကို ရစ်ပတ်ထားပြီး ဟောင်းနွမ်းနေသော ကြေးဝါသော့ခလောက်ကြီးဖြင့် အပြင်ဘက်မှ သော့ခတ်ထားသည်။',
  },
  courtyard_gate_sign: {
    id: 'courtyard_gate_sign',
    kind: 'object',
    title: 'သံကြွေသတိပေးဆိုင်းဘုတ်',
    subtitle: 'ကျောင်းဝင်းအတွင်း ခွင့်ပြုချက်မရှိဘဲ မဝင်ရ',
    icon: 'file_text',
    image: '/assets/scenes/compound_iron_gate_inspection.jpg',
    observation:
      'သံချေးတက်အနားသတ်များနှင့် မိုးရေစီးကြောင်းများ ထင်ဟပ်နေသည့် အဖြူရောင်သံကြွေဆိုင်းဘုတ် — "ကျောင်းဝင်းအတွင်း ခွင့်ပြုချက်မရှိဘဲ မဝင်ရ" ဟု ရေးသားထားသည်။',
  },
  courtyard_banyan_tree: {
    id: 'courtyard_banyan_tree',
    kind: 'object',
    title: 'ရှေးဟောင်းညောင်ပင်ကြီး',
    subtitle: 'လေရှူမြစ်များ တွဲလောင်းကျနေသည်',
    icon: 'eye',
    image: '/assets/scenes/banyan_wellhead_exterior.jpg',
    observation:
      'နှစ်ပေါင်းများစွာ သက်တမ်းရှိသည့် ညောင်ပင်ကြီး။ လိမ်ကောက်နေသော ပင်စည်ကြီးနှင့် လေရှူမြစ်ရှည်ကြီးများက ခြံဝင်းထောင့်ရှိ ကျောက်ရေတွင်းဟောင်းပေါ်သို့ အုပ်မိုးနေသည်။',
  },
  courtyard_stone_well: {
    id: 'courtyard_stone_well',
    kind: 'object',
    title: 'ရှေးဟောင်းကျောက်ရေတွင်း',
    subtitle: 'ညောင်ပင်အောက်ခြေရှိ နက်ရှိုင်းသော ရေတွင်း',
    icon: 'eye',
    image: '/assets/scenes/banyan_wellhead_exterior.jpg',
    observation:
      'ရေညှိများ စွဲကပ်နေသော ကျောက်တုံးစီ ရေတွင်းဝ။ အောက်ဘက်တွင်းနက်ထဲမှ အေးစက်သော လေစီးကြောင်းနှင့် ရေစက်ကျသံ သဲ့သဲ့ ထွက်ပေါ်နေသည်။',
  },
  courtyard_well_vines: {
    id: 'courtyard_well_vines',
    kind: 'object',
    title: 'ရေတွင်းဝပိတ် ညောင်နွယ်မြစ်များ',
    subtitle: 'ခုတ်ထွင်ရှင်းလင်းရန် လိုအပ်သည်',
    icon: 'eye',
    image: '/assets/scenes/banyan_wellhead_exterior.jpg',
    observation:
      'မာကျောထူထပ်သော ညောင်ပင်လေရှူမြစ်နွယ်များက ရေတွင်းပေါက်တစ်ခုလုံးကို သံတိုင်သဖွယ် ရစ်ပတ်ပိတ်ဆို့ထားသည်။ သံမဏိဓားမကြီးဖြင့် ခုတ်ဖြတ်မှသာ ပွင့်ထွက်မည်။',
  },
  courtyard_well_pillar: {
    id: 'courtyard_well_pillar',
    kind: 'object',
    title: 'ရေတွင်းထုပ်တန်းနှင့် သံမဏိကွင်း',
    subtitle: 'ကြိုးချည်ဆင်းသက်ရန် အထောက်တိုင်',
    icon: 'anchor',
    image: '/assets/scenes/banyan_wellhead_exterior.jpg',
    observation:
      'ကျောက်ရေတွင်းဝအထက်တွင် တပ်ဆင်ထားသည့် သစ်သားထုပ်တန်းနှင့် သံမဏိချိတ်ကွင်း။ ခိုင်ခံ့သော နိုင်လွန်ကြိုးခွေကို ဤနေရာ၌ ချည်နှောင်၍ တွင်းနက်ထဲသို့ ဆင်းသက်နိုင်သည်။',
  },
  courtyard_garage_bicycles: {
    id: 'courtyard_garage_bicycles',
    kind: 'object',
    title: '၁၉၉၀ ပြည့်လွန်နှစ် စက်ဘီးဟောင်းများ',
    subtitle: 'မြေအောက်စက်ဘီးဂိုဒေါင်',
    icon: 'eye',
    image: '/assets/scenes/garage_subterranean_rain.jpg',
    observation:
      'ရွှံ့ညွန်နှင့် သံချေးများ စွန်းထင်းနေသည့် ကျောင်းသူဟောင်းများ၏ စက်ဘီးတန်းများ။ ဘေးရှိ သစ်သားခုံပေါ်တွင် အဆောင်မှူး၏ ကိရိယာတန်ဆာပလာများ တင်ထားသည်။',
  },
  courtyard_props: {
    id: 'courtyard_props',
    kind: 'object',
    title: 'မိုးရေစို ပစ္စည်းများ',
    subtitle: 'ပစ်ချထားခဲ့သည့် အိတ်နှင့် စာအုပ်များ',
    icon: 'eye',
    image: '/assets/scenes/hostel_outer_grounds_rain.jpg',
    observation:
      'မိုးရေစိုရွှဲနေသည့် ရွက်ဖျင်အိတ်ဟောင်းတစ်လုံးနှင့် မြေအောက်ခန်းနံရံဘေးတွင် ပြန့်ကျဲနေသော ၁၉၉၈ ခုနှစ် မှတ်စုစာအုပ်အချို့။',
  },
  garage_drain_valve: {
    id: 'garage_drain_valve',
    kind: 'object',
    title: 'မြေအောက် ရေနုတ်အဆို့ရှင်ဘီး',
    subtitle: 'သံချေးတက်နေသော ရေဖောက်ဘီး',
    icon: 'lock',
    image: '/assets/scenes/garage_subterranean_rain_submerged.jpg',
    observation:
      'ကွန်ကရစ်တိုင်ပေါ်တွင် တပ်ဆင်ထားသည့် သံမဏိရေနုတ်အဆို့ရှင်ဘီး။ အားစိုက်လှည့်ဖွင့်ပါက မြေအောက်ခန်းတွင်း ရေလျှံမှုများကို စီးဆင်းသွားစေနိုင်သည်။',
  },
  garage_tool_cage: {
    id: 'garage_tool_cage',
    kind: 'object',
    title: 'သံဇကာ ကိရိယာလှောင်အိမ်',
    subtitle: 'သံချိန်းကြိုးများ ချိတ်ဆွဲထားသည်',
    icon: 'lock',
    image: '/assets/scenes/garage_subterranean_rain.jpg',
    observation:
      'ဘယ်ဘက်ခန်းထဲရှိ သံဇကာလှောင်အိမ်။ အတွင်း၌ သံချေးတက်နေသော ချိန်းကြိုးများနှင့် ချိတ်များ တွဲလောင်းချိတ်ဆွဲထားသည်။',
  },
  garage_chainlink_gate: {
    id: 'garage_chainlink_gate',
    kind: 'object',
    title: 'သံဇကာ နောက်ဖေးဂိတ်တံခါး',
    subtitle: 'သော့ခတ်ပိတ်ထားသည်',
    icon: 'lock',
    image: '/assets/scenes/garage_subterranean_rain.jpg',
    observation:
      'မြေအောက်ဂိုဒေါင် ညာဘက်ထွက်ပေါက်ရှိ သံဇကာဂိတ်တံခါး။ ကြေးဝါသော့ခလောက်ကြီးဖြင့် ပိတ်ထားပြီး အပြင်ဘက် မိုးရွာနေသော နောက်ဖေးလမ်းကြားကို မြင်နေရသည်။',
  },
  garage_toppled_lockers: {
    id: 'garage_toppled_lockers',
    kind: 'object',
    title: 'လဲပြိုနေသော သံလော့ကာဟောင်းများ',
    subtitle: '၁၉၉၀ ပြည့်လွန်နှစ် စွန့်ပစ်လော့ကာပုံ',
    icon: 'eye',
    image: '/assets/scenes/garage_subterranean_rain.jpg',
    observation:
      'နောက်ဘက်ထောင့်တွင် စုပုံလဲပြိုနေသည့် သံချေးတက် လော့ကာဟောင်းများ။ ရေစိုမှိုတက်နေပြီး အချို့တံခါးများ ပြုတ်ထွက်နေသည်။',
  },
  garage_workbench: {
    id: 'garage_workbench',
    kind: 'object',
    title: 'အဆောင်မှူး၏ သစ်သားစားပွဲခုံ',
    subtitle: 'ကိရိယာတင်ခုံ',
    icon: 'eye',
    image: '/assets/scenes/garage_subterranean_rain.jpg',
    observation:
      'မြေအောက်ခန်းအတွင်းရှိ ထူထဲသော သစ်သားစားပွဲခုံ။ အပေါ်တွင် ဓားမကြီးနှင့် သံသွန်းစက်သီးကြီးတို့ တင်ထားသည်။',
  },
};

export function resolveInspectableEntry(rawId: string): InspectableEntry {
  const aliasMap: Record<string, string> = {
    wardrobe_door_L: 'wooden_wardrobe',
    wardrobe_door_R: 'wooden_wardrobe',
    washroom_key_32: 'small_brass_key_32',
    washroom_shirt_pocket_flap: 'washroom_soaking_shirt',
    washroom_ajar_stall: 'washroom_stall_door_4',
    locker_door_09: 'locker_09',
    locker_door_10: 'locker_10',
    locker_door_12: 'locker_12',
    locker_door_14: 'locker_14',
    locker_padlock_14: 'locker_14',
    locker_door_32: 'locker_32',
    locker_padlock_32: 'locker_32',
    locker_09_candle: 'black_beeswax_candle',
    locker_09_matchbox: 'matchbox_three_stars',
    locker_10_batteries: 'battery_pair',
    locker_14_tape: 'cassette_tape_may',
    locker_14_gate_key: 'key_stairway_gate',
    caretaker_bronze_bell: 'bronze_prayer_bell',
    caretaker_candles: 'black_beeswax_candle',
    caretaker_candle_1: 'black_beeswax_candle',
    caretaker_candle_2: 'black_beeswax_candle',
    prayer_offering_table: 'prayer_altar',
    prayer_candle_tray: 'prayer_altar',
    prayer_candle_1: 'prayer_altar',
    prayer_candle_2: 'prayer_altar',
    prayer_candle_3: 'prayer_altar',
    prayer_placed_candles: 'prayer_altar',
    courtyard_rusty_machete: 'rusty_machete',
    courtyard_iron_pulley: 'iron_pulley',
    Well_Choking_Vines: 'courtyard_well_vines',
    Well_Pulley_Rope: 'courtyard_well_pillar',
  };
  const mappedId = aliasMap[rawId] || rawId;

  if (INSPECTION_REGISTRY[mappedId]) {
    return INSPECTION_REGISTRY[mappedId];
  }

  // Dormitory flanking room doors & plaques (from elongated central corridor)
  const dormPlaques: Record<string, { mm: string; code: string; locked: boolean }> = {
    dorm_door_4ga: { mm: '၄ဂ', code: '4C', locked: true },
    dorm_door_4nga: { mm: '၄င', code: '4E', locked: true },
    dorm_door_4hsa: { mm: '၄ဆ', code: '4G', locked: true },
    dorm_door_4zha: { mm: '၄ဈ', code: '4I', locked: true },
    dorm_door_4ta: { mm: '၄ဋ', code: '4K', locked: true },
    dorm_plaque_4ka: { mm: '၄က', code: '4A', locked: false },
    dorm_plaque_4gha: { mm: '၄ဃ', code: '4D', locked: false },
    dorm_plaque_4sa: { mm: '၄စ', code: '4F', locked: false },
    dorm_plaque_4za: { mm: '၄ဇ', code: '4H', locked: false },
    dorm_plaque_4nya: { mm: '၄ည', code: '4J', locked: false },
  };
  if (dormPlaques[mappedId]) {
    const info = dormPlaques[mappedId];
    return {
      id: mappedId,
      kind: 'object',
      title: `အခန်း ${info.mm} (${info.code})`,
      subtitle: info.locked ? 'ကြေးဝါနံပါတ်ပြား • သံတံခါးပိတ်' : 'ကြေးဝါနံပါတ်ပြား • အဆောင်ခန်း',
      icon: info.locked ? 'lock' : 'file-text',
      observation: info.locked
        ? `စိမ်းညိုရောင် သတ္တုနံပါတ်ပြားပေါ်တွင် '${info.mm}' ဟု ရေးထိုးထားသည်။ ကျွန်းတံခါးအား သံတုံးဖြင့် ကန့်လန့်ဖြတ် ပိတ်ထားပြီး သော့ခလောက်ဟောင်းတစ်လုံး ချိတ်ဆွဲထားသည်။`
        : `စိမ်းညိုရောင် သတ္တုနံပါတ်ပြားပေါ်တွင် '${info.mm}' ဟု ရေးထိုးထားသည်။ တံခါးမှာ တစ်ဝက်ပွင့်လျက် ပင့်ကူမျှင်များ တွဲလောင်းကျနေသည်။`,
    };
  }

  // Fallback for any item defined in ITEMS or ITEM_DATABASE (e.g., future keys, relics, notes)
  const itemDef = ITEMS[mappedId];
  const dbDef = ITEM_DATABASE[mappedId];

  if (itemDef || dbDef) {
    return {
      id: mappedId,
      kind: 'object',
      title: itemDef?.name || dbDef?.shortLabel || mappedId,
      subtitle: '၁၉၉၈ အဆောင်ပစ္စည်း',
      icon: dbDef?.icon || 'package',
      image: itemDef?.icon,
      observation:
        itemDef?.description ||
        '၁၉၉၈ ခုနှစ် အဆောင်တွင်းမှ တွေ့ရှိထားသော ပစ္စည်း။ အေးစက်ပြီး ဖုန်မှုန့်များ ကပ်ငြိနေသည်။',
    };
  }

  return {
    id: mappedId,
    kind: 'object',
    title: mappedId,
    subtitle: 'စစ်ဆေးတွေ့ရှိမှု',
    icon: 'eye',
    observation: MONOLOGUE_LINES.DESK_SURFACE_EMPTY,
  };
}
