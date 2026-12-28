/**
 * DG KUNDLI ENGINE — Sade Sati & Shani Dhaiya Engine
 *
 * Computes Saturn transit phases across natal Moon rashi (12th, 1st, 2nd signs)
 * and Shani Dhaiya (4th and 8th from natal Moon).
 */

export interface SadeSatiPhase {
  phaseNameEn: string;
  phaseNameHi: string;
  signName: string;
  descriptionEn: string;
  approximateYears: string;
}

export interface SadeSatiReport {
  moonRashiName: string;
  isCurrentlyActive: boolean;
  activePhase: string | null;
  phases: SadeSatiPhase[];
  dhaiyaActive: boolean;
  dhaiyaHouse: number | null;
}

const RASHI_NAMES_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const RASHI_NAMES_HI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
];

export function computeSadeSati(moonRashiNumber: number, currentSaturnRashiNumber: number): SadeSatiReport {
  const mIdx = moonRashiNumber - 1; // 0..11
  const sIdx = currentSaturnRashiNumber - 1; // 0..11

  const risingIdx = (mIdx - 1 + 12) % 12;
  const peakIdx = mIdx;
  const settingIdx = (mIdx + 1) % 12;

  const isRising = sIdx === risingIdx;
  const isPeak = sIdx === peakIdx;
  const isSetting = sIdx === settingIdx;
  const isActive = isRising || isPeak || isSetting;

  const phases: SadeSatiPhase[] = [
    {
      phaseNameEn: 'Rising Phase (12th from Moon)',
      phaseNameHi: 'उदय चरण (चन्द्रमा से द्वादश)',
      signName: RASHI_NAMES_EN[risingIdx],
      descriptionEn: 'Saturn transits the 12th house from natal Moon.',
      approximateYears: '2.5 Years',
    },
    {
      phaseNameEn: 'Peak Phase (Janma Shani)',
      phaseNameHi: 'शिखर चरण (जन्म शनि)',
      signName: RASHI_NAMES_EN[peakIdx],
      descriptionEn: 'Saturn transits directly over the natal Moon.',
      approximateYears: '2.5 Years',
    },
    {
      phaseNameEn: 'Setting Phase (2nd from Moon)',
      phaseNameHi: 'अस्त चरण (चन्द्रमा से द्वितीय)',
      signName: RASHI_NAMES_EN[settingIdx],
      descriptionEn: 'Saturn transits the 2nd house from natal Moon.',
      approximateYears: '2.5 Years',
    },
  ];

  let activePhase: string | null = null;
  if (isRising) activePhase = 'Rising Phase (12th)';
  if (isPeak) activePhase = 'Peak Phase (Janma)';
  if (isSetting) activePhase = 'Setting Phase (2nd)';

  // Dhaiya check: 4th or 8th from Moon
  const houseFromMoon = ((sIdx - mIdx + 12) % 12) + 1;
  const dhaiyaActive = [4, 8].includes(houseFromMoon);

  return {
    moonRashiName: RASHI_NAMES_EN[mIdx],
    isCurrentlyActive: isActive,
    activePhase,
    phases,
    dhaiyaActive,
    dhaiyaHouse: dhaiyaActive ? houseFromMoon : null,
  };
}
