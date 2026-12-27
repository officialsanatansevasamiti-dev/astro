/**
 * DG VEDIC ENGINE — Traditional Vedic Metadata Constants
 * Complete multilingual (Sanskrit IAST, Devanagari, Hindi, English) tables for:
 * - 30 Tithis (Shukla & Krishna Paksha)
 * - 7 Vaars (Weekdays)
 * - 27 Nakshatras & 108 Pada Syllables
 * - 27 Nitya Yogas
 * - 11 Karanas (7 Chara + 4 Sthira)
 * - 12 Rashis
 * - 9 Grahas
 * - 12 Lunar/Solar Months, 60 Samvatsaras, 6 Ritus, 2 Ayanas
 */

export interface MultilingualName {
  english: string;
  sanskrit: string;
  sanskritDevanagari: string;
  hindi: string;
}

export const GRAHA_HINDI_MAP: Record<string, string> = {
  Surya: 'सूर्य',
  Chandra: 'चन्द्र',
  Mangal: 'मंगल',
  Budha: 'बुध',
  Guru: 'गुरु',
  Shukra: 'शुक्र',
  Shani: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
};

export interface RashiMeta extends MultilingualName {
  number: number; // 1..12
  lord: string;
  lordHindi: string;
  element: 'Agni' | 'Prithvi' | 'Vayu' | 'Jala';
  modality: 'Chara' | 'Sthira' | 'Dwiswabhava';
  modalityHi: 'चर' | 'स्थिर' | 'द्विस्वभाव';
}

export const RASHIS: readonly RashiMeta[] = [
  { number: 1, english: 'Aries', sanskrit: 'Mesha', sanskritDevanagari: 'मेष', hindi: 'मेष', lord: 'Mangal', lordHindi: 'मंगल', element: 'Agni', modality: 'Chara', modalityHi: 'चर' },
  { number: 2, english: 'Taurus', sanskrit: 'Vrishabha', sanskritDevanagari: 'वृषभ', hindi: 'वृषभ', lord: 'Shukra', lordHindi: 'शुक्र', element: 'Prithvi', modality: 'Sthira', modalityHi: 'स्थिर' },
  { number: 3, english: 'Gemini', sanskrit: 'Mithuna', sanskritDevanagari: 'मिथुन', hindi: 'मिथुन', lord: 'Budha', lordHindi: 'बुध', element: 'Vayu', modality: 'Dwiswabhava', modalityHi: 'द्विस्वभाव' },
  { number: 4, english: 'Cancer', sanskrit: 'Karka', sanskritDevanagari: 'कर्क', hindi: 'कर्क', lord: 'Chandra', lordHindi: 'चन्द्र', element: 'Jala', modality: 'Chara', modalityHi: 'चर' },
  { number: 5, english: 'Leo', sanskrit: 'Simha', sanskritDevanagari: 'सिंह', hindi: 'सिंह', lord: 'Surya', lordHindi: 'सूर्य', element: 'Agni', modality: 'Sthira', modalityHi: 'स्थिर' },
  { number: 6, english: 'Virgo', sanskrit: 'Kanya', sanskritDevanagari: 'कन्या', hindi: 'कन्या', lord: 'Budha', lordHindi: 'बुध', element: 'Prithvi', modality: 'Dwiswabhava', modalityHi: 'द्विस्वभाव' },
  { number: 7, english: 'Libra', sanskrit: 'Tula', sanskritDevanagari: 'तुला', hindi: 'तुला', lord: 'Shukra', lordHindi: 'शुक्र', element: 'Vayu', modality: 'Chara', modalityHi: 'चर' },
  { number: 8, english: 'Scorpio', sanskrit: 'Vrishchika', sanskritDevanagari: 'वृश्चिक', hindi: 'वृश्चिक', lord: 'Mangal', lordHindi: 'मंगल', element: 'Jala', modality: 'Sthira', modalityHi: 'स्थिर' },
  { number: 9, english: 'Sagittarius', sanskrit: 'Dhanu', sanskritDevanagari: 'धनु', hindi: 'धनु', lord: 'Guru', lordHindi: 'गुरु', element: 'Agni', modality: 'Dwiswabhava', modalityHi: 'द्विस्वभाव' },
  { number: 10, english: 'Capricorn', sanskrit: 'Makara', sanskritDevanagari: 'मकर', hindi: 'मकर', lord: 'Shani', lordHindi: 'शनि', element: 'Prithvi', modality: 'Chara', modalityHi: 'चर' },
  { number: 11, english: 'Aquarius', sanskrit: 'Kumbha', sanskritDevanagari: 'कुम्भ', hindi: 'कुंभ', lord: 'Shani', lordHindi: 'शनि', element: 'Vayu', modality: 'Sthira', modalityHi: 'स्थिर' },
  { number: 12, english: 'Pisces', sanskrit: 'Meena', sanskritDevanagari: 'मीन', hindi: 'मीन', lord: 'Guru', lordHindi: 'गुरु', element: 'Jala', modality: 'Dwiswabhava', modalityHi: 'द्विस्वभाव' },
];

export interface NakshatraMeta extends MultilingualName {
  number: number; // 1..27
  lord: string;
  lordHindi: string;
  deity: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  padas: readonly [string, string, string, string];
}

export const NAKSHATRAS: readonly NakshatraMeta[] = ([
  { number: 1, english: 'Ashwini', sanskrit: 'Aśvinī', sanskritDevanagari: 'अश्विनी', hindi: 'अश्विनी', lord: 'Ketu', deity: 'Ashwini Kumaras', gana: 'Deva', padas: ['Chu', 'Che', 'Cho', 'La'] },
  { number: 2, english: 'Bharani', sanskrit: 'Bharaṇī', sanskritDevanagari: 'भरणी', hindi: 'भरणी', lord: 'Shukra', deity: 'Yama', gana: 'Manushya', padas: ['Li', 'Lu', 'Le', 'Lo'] },
  { number: 3, english: 'Krittika', sanskrit: 'Kṛttikā', sanskritDevanagari: 'कृत्तिका', hindi: 'कृत्तिका', lord: 'Surya', deity: 'Agni', gana: 'Rakshasa', padas: ['A', 'I', 'U', 'E'] },
  { number: 4, english: 'Rohini', sanskrit: 'Rohiṇī', sanskritDevanagari: 'रोहिणी', hindi: 'रोहिणी', lord: 'Chandra', deity: 'Brahma / Prajapati', gana: 'Manushya', padas: ['O', 'Va', 'Vi', 'Vu'] },
  { number: 5, english: 'Mrigashira', sanskrit: 'Mṛgaśirā', sanskritDevanagari: 'मृगशिरा', hindi: 'मृगशिरा', lord: 'Mangal', deity: 'Soma', gana: 'Deva', padas: ['Ve', 'Vo', 'Ka', 'Ki'] },
  { number: 6, english: 'Ardra', sanskrit: 'Ārdrā', sanskritDevanagari: 'आर्द्रा', hindi: 'आर्द्रा', lord: 'Rahu', deity: 'Rudra', gana: 'Manushya', padas: ['Ku', 'Gha', 'Nga', 'Chha'] },
  { number: 7, english: 'Punarvasu', sanskrit: 'Punarvasu', sanskritDevanagari: 'पुनर्वसु', hindi: 'पुनर्वसु', lord: 'Guru', deity: 'Aditi', gana: 'Deva', padas: ['Ke', 'Ko', 'Ha', 'Hi'] },
  { number: 8, english: 'Pushya', sanskrit: 'Puṣya', sanskritDevanagari: 'पुष्य', hindi: 'पुष्य', lord: 'Shani', deity: 'Brihaspati', gana: 'Deva', padas: ['Hu', 'He', 'Ho', 'Da'] },
  { number: 9, english: 'Ashlesha', sanskrit: 'Āśleṣā', sanskritDevanagari: 'आश्लेषा', hindi: 'अश्लेषा', lord: 'Budha', deity: 'Nagas / Sarpa', gana: 'Rakshasa', padas: ['Di', 'Du', 'De', 'Do'] },
  { number: 10, english: 'Magha', sanskrit: 'Maghā', sanskritDevanagari: 'मघा', hindi: 'मघा', lord: 'Ketu', deity: 'Pitris', gana: 'Rakshasa', padas: ['Ma', 'Mi', 'Mu', 'Me'] },
  { number: 11, english: 'Purva Phalguni', sanskrit: 'Pūrva Phalgunī', sanskritDevanagari: 'पूर्वफाल्गुनी', hindi: 'पूर्वाफाल्गुनी', lord: 'Shukra', deity: 'Bhaga', gana: 'Manushya', padas: ['Mo', 'Ta', 'Ti', 'Tu'] },
  { number: 12, english: 'Uttara Phalguni', sanskrit: 'Uttara Phalgunī', sanskritDevanagari: 'उत्तरफाल्गुनी', hindi: 'उत्तराफाल्गुनी', lord: 'Surya', deity: 'Aryaman', gana: 'Manushya', padas: ['Te', 'To', 'Pa', 'Pi'] },
  { number: 13, english: 'Hasta', sanskrit: 'Hasta', sanskritDevanagari: 'हस्त', hindi: 'हस्त', lord: 'Chandra', deity: 'Savitar', gana: 'Deva', padas: ['Pu', 'Sha', 'Na', 'Tha'] },
  { number: 14, english: 'Chitra', sanskrit: 'Citrā', sanskritDevanagari: 'चित्रा', hindi: 'चित्रा', lord: 'Mangal', deity: 'Tvashtar / Vishwakarma', gana: 'Rakshasa', padas: ['Pe', 'Po', 'Ra', 'Ri'] },
  { number: 15, english: 'Swati', sanskrit: 'Svātī', sanskritDevanagari: 'स्वाती', hindi: 'स्वाति', lord: 'Rahu', deity: 'Vayu', gana: 'Deva', padas: ['Ru', 'Re', 'Ro', 'Ta'] },
  { number: 16, english: 'Vishakha', sanskrit: 'Viśākhā', sanskritDevanagari: 'विशाखा', hindi: 'विशाखा', lord: 'Guru', deity: 'Indra-Agni', gana: 'Rakshasa', padas: ['Ti', 'Tu', 'Te', 'To'] },
  { number: 17, english: 'Anuradha', sanskrit: 'Anurādhā', sanskritDevanagari: 'अनुराधा', hindi: 'अनुराधा', lord: 'Shani', deity: 'Mitra', gana: 'Deva', padas: ['Na', 'Ni', 'Nu', 'Ne'] },
  { number: 18, english: 'Jyeshtha', sanskrit: 'Jyeṣṭhā', sanskritDevanagari: 'ज्येष्ठा', hindi: 'ज्येष्ठा', lord: 'Budha', deity: 'Indra', gana: 'Rakshasa', padas: ['No', 'Ya', 'Yi', 'Yu'] },
  { number: 19, english: 'Mula', sanskrit: 'Mūla', sanskritDevanagari: 'मूल', hindi: 'मूल', lord: 'Ketu', deity: 'Nirriti', gana: 'Rakshasa', padas: ['Ye', 'Yo', 'Bha', 'Bhi'] },
  { number: 20, english: 'Purva Ashadha', sanskrit: 'Pūrvāṣāḍhā', sanskritDevanagari: 'पूर्वाषाढ़ा', hindi: 'पूर्वाषाढ़ा', lord: 'Shukra', deity: 'Apas', gana: 'Manushya', padas: ['Bhu', 'Dha', 'Pha', 'Dha'] },
  { number: 21, english: 'Uttara Ashadha', sanskrit: 'Uttarāṣāḍhā', sanskritDevanagari: 'उत्तराषाढ़ा', hindi: 'उत्तराषाढ़ा', lord: 'Surya', deity: 'Vishwadevas', gana: 'Manushya', padas: ['Bhe', 'Bho', 'Ja', 'Ji'] },
  { number: 22, english: 'Shravana', sanskrit: 'Śravaṇa', sanskritDevanagari: 'श्रवण', hindi: 'श्रवण', lord: 'Chandra', deity: 'Vishnu', gana: 'Deva', padas: ['Ju', 'Je', 'Jo', 'Gha'] },
  { number: 23, english: 'Dhanishta', sanskrit: 'Dhaniṣṭhā', sanskritDevanagari: 'धनिष्ठा', hindi: 'धनिष्ठा', lord: 'Mangal', deity: 'Ashta Vasus', gana: 'Rakshasa', padas: ['Ga', 'Gi', 'Gu', 'Ge'] },
  { number: 24, english: 'Shatabhisha', sanskrit: 'Śatabhiṣā', sanskritDevanagari: 'शतभिषा', hindi: 'शतभिषा', lord: 'Rahu', deity: 'Varuna', gana: 'Rakshasa', padas: ['Go', 'Sa', 'Si', 'Su'] },
  { number: 25, english: 'Purva Bhadrapada', sanskrit: 'Pūrva Bhādrapadā', sanskritDevanagari: 'पूर्वभाद्रपदा', hindi: 'पूर्वाभाद्रपद', lord: 'Guru', deity: 'Aja Ekapada', gana: 'Manushya', padas: ['Se', 'So', 'Da', 'Di'] },
  { number: 26, english: 'Uttara Bhadrapada', sanskrit: 'Uttara Bhādrapadā', sanskritDevanagari: 'उत्तरभाद्रपदा', hindi: 'उत्तराभाद्रपद', lord: 'Shani', deity: 'Ahir Budhnya', gana: 'Manushya', padas: ['Du', 'Tha', 'Jha', 'Nya'] },
  { number: 27, english: 'Revati', sanskrit: 'Revatī', sanskritDevanagari: 'रेवती', hindi: 'रेवती', lord: 'Budha', deity: 'Pushan', gana: 'Deva', padas: ['De', 'Do', 'Cha', 'Chi'] },
] as const).map((n) => ({
  ...n,
  lordHindi: GRAHA_HINDI_MAP[n.lord] ?? n.lord,
}));

export interface TithiMeta extends MultilingualName {
  number: number; // 1..30
  pakshaNumber: number; // 1..15
  paksha: 'Shukla' | 'Krishna';
  deity: string;
  category: 'Nanda' | 'Bhadra' | 'Jaya' | 'Rikta' | 'Purna';
}

const TITHI_NAMES_15: readonly {
  english: string;
  sanskrit: string;
  sanskritDev: string;
  hindi: string;
  deity: string;
  cat: 'Nanda' | 'Bhadra' | 'Jaya' | 'Rikta' | 'Purna';
}[] = [
  { english: 'Pratipada', sanskrit: 'Pratipat', sanskritDev: 'प्रतिपदा', hindi: 'प्रतिपदा', deity: 'Agni', cat: 'Nanda' },
  { english: 'Dwitiya', sanskrit: 'Dvitīyā', sanskritDev: 'द्वितीया', hindi: 'द्वितीया', deity: 'Brahma', cat: 'Bhadra' },
  { english: 'Tritiya', sanskrit: 'Tṛtīyā', sanskritDev: 'तृतीया', hindi: 'तृतीया', deity: 'Gauri', cat: 'Jaya' },
  { english: 'Chaturthi', sanskrit: 'Caturthī', sanskritDev: 'चतुर्थी', hindi: 'चतुर्थी', deity: 'Ganesha', cat: 'Rikta' },
  { english: 'Panchami', sanskrit: 'Pañcamī', sanskritDev: 'पञ्चमी', hindi: 'पंचमी', deity: 'Nagas', cat: 'Purna' },
  { english: 'Shashthi', sanskrit: 'Ṣaṣṭhī', sanskritDev: 'षष्ठी', hindi: 'षष्ठी', deity: 'Kartikeya', cat: 'Nanda' },
  { english: 'Saptami', sanskrit: 'Saptamī', sanskritDev: 'सप्तमी', hindi: 'सप्तमी', deity: 'Surya', cat: 'Bhadra' },
  { english: 'Ashtami', sanskrit: 'Aṣṭamī', sanskritDev: 'अष्टमी', hindi: 'अष्टमी', deity: 'Shiva', cat: 'Jaya' },
  { english: 'Navami', sanskrit: 'Navamī', sanskritDev: 'नवमी', hindi: 'नवमी', deity: 'Durga', cat: 'Rikta' },
  { english: 'Dashami', sanskrit: 'Daśamī', sanskritDev: 'दशमी', hindi: 'दशमी', deity: 'Yama', cat: 'Purna' },
  { english: 'Ekadashi', sanskrit: 'Ekādaśī', sanskritDev: 'एकादशी', hindi: 'एकादशी', deity: 'Vishwadevas', cat: 'Nanda' },
  { english: 'Dwadashi', sanskrit: 'Dvādaśī', sanskritDev: 'द्वादशी', hindi: 'द्वादशी', deity: 'Vishnu', cat: 'Bhadra' },
  { english: 'Trayodashi', sanskrit: 'Trayodaśī', sanskritDev: 'त्रयोदशी', hindi: 'त्रयोदशी', deity: 'Kamadeva', cat: 'Jaya' },
  { english: 'Chaturdashi', sanskrit: 'Caturdaśī', sanskritDev: 'चतुर्दशी', hindi: 'चतुर्दशी', deity: 'Shiva', cat: 'Rikta' },
  { english: 'Purnima', sanskrit: 'Pūrṇimā', sanskritDev: 'पूर्णिमा', hindi: 'पूर्णिमा', deity: 'Chandra', cat: 'Purna' },
];

export const TITHIS: readonly TithiMeta[] = Array.from({ length: 30 }, (_, idx) => {
  const num = idx + 1;
  const isShukla = num <= 15;
  const pakshaNumber = isShukla ? num : num - 15;
  const base = TITHI_NAMES_15[pakshaNumber - 1];
  const isAmavasya = num === 30;
  return {
    number: num,
    pakshaNumber,
    paksha: isShukla ? 'Shukla' : 'Krishna',
    english: isAmavasya ? 'Amavasya' : `${isShukla ? 'Shukla' : 'Krishna'} ${base.english}`,
    sanskrit: isAmavasya ? 'Amāvāsyā' : `${isShukla ? 'Śukla' : 'Kṛṣṇa'} ${base.sanskrit}`,
    sanskritDevanagari: isAmavasya ? 'अमावस्या' : `${isShukla ? 'शुक्ल' : 'कृष्ण'} ${base.sanskritDev}`,
    hindi: isAmavasya ? 'अमावस्या' : `${isShukla ? 'शुक्ल' : 'कृष्ण'} ${base.hindi}`,
    deity: isAmavasya ? 'Pitris' : base.deity,
    category: base.cat,
  };
});

export interface VaarMeta extends MultilingualName {
  index: number; // 0 = Sunday ... 6 = Saturday
  lord: string;
}

export const VAARS: readonly VaarMeta[] = [
  { index: 0, english: 'Sunday', sanskrit: 'Ravivāsara', sanskritDevanagari: 'रविवासरः', hindi: 'रविवार', lord: 'Surya' },
  { index: 1, english: 'Monday', sanskrit: 'Somavāsara', sanskritDevanagari: 'सोमवासरः', hindi: 'सोमवार', lord: 'Chandra' },
  { index: 2, english: 'Tuesday', sanskrit: 'Maṅgalavāsara', sanskritDevanagari: 'मङ्गलवासरः', hindi: 'मंगलवार', lord: 'Mangal' },
  { index: 3, english: 'Wednesday', sanskrit: 'Budhavāsara', sanskritDevanagari: 'बुधवासरः', hindi: 'बुधवार', lord: 'Budha' },
  { index: 4, english: 'Thursday', sanskrit: 'Guruvāsara', sanskritDevanagari: 'गुरुवासरः', hindi: 'गुरुवार', lord: 'Guru' },
  { index: 5, english: 'Friday', sanskrit: 'Śukravāsara', sanskritDevanagari: 'शुक्रवासरः', hindi: 'शुक्रवार', lord: 'Shukra' },
  { index: 6, english: 'Saturday', sanskrit: 'Śanivāsara', sanskritDevanagari: 'शनिवासरः', hindi: 'शनिवार', lord: 'Shani' },
];

export interface NityaYogaMeta extends MultilingualName {
  number: number; // 1..27
  quality: 'Auspicious' | 'Mixed' | 'Inauspicious';
}

export const NITYA_YOGAS: readonly NityaYogaMeta[] = [
  { number: 1, english: 'Vishkumbha', sanskrit: 'Viṣkumbha', sanskritDevanagari: 'विष्कम्भ', hindi: 'विष्कंभ', quality: 'Mixed' },
  { number: 2, english: 'Priti', sanskrit: 'Prīti', sanskritDevanagari: 'प्रीति', hindi: 'प्रीति', quality: 'Auspicious' },
  { number: 3, english: 'Ayushman', sanskrit: 'Āyuṣmān', sanskritDevanagari: 'आयुष्मान्', hindi: 'आयुष्मान', quality: 'Auspicious' },
  { number: 4, english: 'Saubhagya', sanskrit: 'Saubhāgya', sanskritDevanagari: 'सौभाग्य', hindi: 'सौभाग्य', quality: 'Auspicious' },
  { number: 5, english: 'Shobhana', sanskrit: 'Śobhana', sanskritDevanagari: 'शोभन', hindi: 'शोभन', quality: 'Auspicious' },
  { number: 6, english: 'Atiganda', sanskrit: 'Atigaṇḍa', sanskritDevanagari: 'अतिगण्ड', hindi: 'अतिगंड', quality: 'Inauspicious' },
  { number: 7, english: 'Sukarma', sanskrit: 'Sukarmā', sanskritDevanagari: 'सुकर्मा', hindi: 'सुकर्मा', quality: 'Auspicious' },
  { number: 8, english: 'Dhriti', sanskrit: 'Dhṛti', sanskritDevanagari: 'धृति', hindi: 'धृति', quality: 'Auspicious' },
  { number: 9, english: 'Shula', sanskrit: 'Śūla', sanskritDevanagari: 'शूल', hindi: 'शूल', quality: 'Inauspicious' },
  { number: 10, english: 'Ganda', sanskrit: 'Gaṇḍa', sanskritDevanagari: 'गण्ड', hindi: 'गंड', quality: 'Inauspicious' },
  { number: 11, english: 'Vriddhi', sanskrit: 'Vṛddhi', sanskritDevanagari: 'वृद्धि', hindi: 'वृद्धि', quality: 'Auspicious' },
  { number: 12, english: 'Dhruva', sanskrit: 'Dhruva', sanskritDevanagari: 'ध्रुव', hindi: 'ध्रुव', quality: 'Auspicious' },
  { number: 13, english: 'Vyaghata', sanskrit: 'Vyāghāta', sanskritDevanagari: 'व्याघात', hindi: 'व्याघात', quality: 'Inauspicious' },
  { number: 14, english: 'Harshana', sanskrit: 'Harṣaṇa', sanskritDevanagari: 'हर्षण', hindi: 'हर्षण', quality: 'Auspicious' },
  { number: 15, english: 'Vajra', sanskrit: 'Vajra', sanskritDevanagari: 'वज्र', hindi: 'वज्र', quality: 'Mixed' },
  { number: 16, english: 'Siddhi', sanskrit: 'Siddhi', sanskritDevanagari: 'सिद्धि', hindi: 'सिद्धि', quality: 'Auspicious' },
  { number: 17, english: 'Vyatipata', sanskrit: 'Vyatīpāta', sanskritDevanagari: 'व्यतीपात', hindi: 'व्यतीपात', quality: 'Inauspicious' },
  { number: 18, english: 'Variyan', sanskrit: 'Varīyān', sanskritDevanagari: 'वरीयान्', hindi: 'वरीयान', quality: 'Auspicious' },
  { number: 19, english: 'Parigha', sanskrit: 'Parigha', sanskritDevanagari: 'परिघ', hindi: 'परिघ', quality: 'Inauspicious' },
  { number: 20, english: 'Shiva', sanskrit: 'Śiva', sanskritDevanagari: 'शिव', hindi: 'शिव', quality: 'Auspicious' },
  { number: 21, english: 'Siddha', sanskrit: 'Siddha', sanskritDevanagari: 'सिद्ध', hindi: 'सिद्ध', quality: 'Auspicious' },
  { number: 22, english: 'Sadhya', sanskrit: 'Sādhya', sanskritDevanagari: 'साध्य', hindi: 'साध्य', quality: 'Auspicious' },
  { number: 23, english: 'Shubha', sanskrit: 'Śubha', sanskritDevanagari: 'शुभ', hindi: 'शुभ', quality: 'Auspicious' },
  { number: 24, english: 'Shukla', sanskrit: 'Śukla', sanskritDevanagari: 'शुक्ल', hindi: 'शुक्ल', quality: 'Auspicious' },
  { number: 25, english: 'Brahma', sanskrit: 'Brahma', sanskritDevanagari: 'ब्रह्म', hindi: 'ब्रह्म', quality: 'Auspicious' },
  { number: 26, english: 'Indra', sanskrit: 'Indra', sanskritDevanagari: 'इन्द्र', hindi: 'इंद्र', quality: 'Auspicious' },
  { number: 27, english: 'Vaidhriti', sanskrit: 'Vaidhṛti', sanskritDevanagari: 'वैधृति', hindi: 'वैधृति', quality: 'Inauspicious' },
];

export interface KaranaMeta extends MultilingualName {
  id: string;
  nature: 'Chara' | 'Sthira';
  isBhadra: boolean;
}

export const KARANA_TYPES: Record<string, KaranaMeta> = {
  Bava: { id: 'Bava', english: 'Bava', sanskrit: 'Bava', sanskritDevanagari: 'बव', hindi: 'बव', nature: 'Chara', isBhadra: false },
  Balava: { id: 'Balava', english: 'Balava', sanskrit: 'Bālava', sanskritDevanagari: 'बालव', hindi: 'बालव', nature: 'Chara', isBhadra: false },
  Kaulava: { id: 'Kaulava', english: 'Kaulava', sanskrit: 'Kaulava', sanskritDevanagari: 'कौलव', hindi: 'कौलव', nature: 'Chara', isBhadra: false },
  Taitila: { id: 'Taitila', english: 'Taitila', sanskrit: 'Taitila', sanskritDevanagari: 'तैतिल', hindi: 'तैतिल', nature: 'Chara', isBhadra: false },
  Garaja: { id: 'Garaja', english: 'Garaja', sanskrit: 'Garaja', sanskritDevanagari: 'गरज', hindi: 'गरज', nature: 'Chara', isBhadra: false },
  Vanija: { id: 'Vanija', english: 'Vanija', sanskrit: 'Vaṇija', sanskritDevanagari: 'वणिज', hindi: 'वणिज', nature: 'Chara', isBhadra: false },
  Vishti: { id: 'Vishti', english: 'Vishti (Bhadra)', sanskrit: 'Viṣṭi (Bhadrā)', sanskritDevanagari: 'विष्टि (भद्रा)', hindi: 'विष्टि (भद्रा)', nature: 'Chara', isBhadra: true },
  Shakuni: { id: 'Shakuni', english: 'Shakuni', sanskrit: 'Śakuni', sanskritDevanagari: 'शकुनि', hindi: 'शकुनि', nature: 'Sthira', isBhadra: false },
  Chatushpada: { id: 'Chatushpada', english: 'Chatushpada', sanskrit: 'Catuṣpada', sanskritDevanagari: 'चतुष्पद', hindi: 'चतुष्पद', nature: 'Sthira', isBhadra: false },
  Naga: { id: 'Naga', english: 'Naga', sanskrit: 'Nāga', sanskritDevanagari: 'नाग', hindi: 'नाग', nature: 'Sthira', isBhadra: false },
  Kimstughna: { id: 'Kimstughna', english: 'Kimstughna', sanskrit: 'Kiṃstughna', sanskritDevanagari: 'किंस्तुघ्न', hindi: 'किंस्तुघ्न', nature: 'Sthira', isBhadra: false },
};

const CHARA_CYCLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'] as const;

export function getKaranaMetaForHalfTithi(halfTithiIndex0: number): KaranaMeta {
  const idx = ((halfTithiIndex0 % 60) + 60) % 60;
  if (idx === 0) return KARANA_TYPES.Kimstughna;
  if (idx === 57) return KARANA_TYPES.Shakuni;
  if (idx === 58) return KARANA_TYPES.Chatushpada;
  if (idx === 59) return KARANA_TYPES.Naga;
  const charaKey = CHARA_CYCLE[(idx - 1) % 7];
  return KARANA_TYPES[charaKey];
}

export const LUNAR_MONTHS: readonly MultilingualName[] = [
  { english: 'Chaitra', sanskrit: 'Caitra', sanskritDevanagari: 'चैत्र', hindi: 'चैत्र' },
  { english: 'Vaishakha', sanskrit: 'Vaiśākha', sanskritDevanagari: 'वैशाख', hindi: 'वैशाख' },
  { english: 'Jyeshtha', sanskrit: 'Jyeṣṭha', sanskritDevanagari: 'ज्येष्ठ', hindi: 'ज्येष्ठ' },
  { english: 'Ashadha', sanskrit: 'Āṣāḍha', sanskritDevanagari: 'आषाढ़', hindi: 'आषाढ़' },
  { english: 'Shravana', sanskrit: 'Śrāvaṇa', sanskritDevanagari: 'श्रावण', hindi: 'सावन' },
  { english: 'Bhadrapada', sanskrit: 'Bhādrapada', sanskritDevanagari: 'भाद्रपद', hindi: 'भाद्रपद' },
  { english: 'Ashwin', sanskrit: 'Āśvina', sanskritDevanagari: 'आश्विन', hindi: 'आश्विन' },
  { english: 'Kartika', sanskrit: 'Kārttika', sanskritDevanagari: 'कार्तिक', hindi: 'कार्तिक' },
  { english: 'Margashirsha', sanskrit: 'Mārgaśīrṣa', sanskritDevanagari: 'मार्गशीर्ष', hindi: 'मार्गशीर्ष' },
  { english: 'Pausha', sanskrit: 'Pauṣa', sanskritDevanagari: 'पौष', hindi: 'पौष' },
  { english: 'Magha', sanskrit: 'Māgha', sanskritDevanagari: 'माघ', hindi: 'माघ' },
  { english: 'Phalguna', sanskrit: 'Phālguna', sanskritDevanagari: 'फाल्गुन', hindi: 'फाल्गुन' },
];

export const SAMVATSARAS: readonly string[] = [
  'Prabhava', 'Vibhava', 'Shukla', 'Pramodoota', 'Prajothpatti',
  'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri',
  'Ishwara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha',
  'Chitrabhanu', 'Svabhanu', 'Tarana', 'Parthiva', 'Vyaya',
  'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara',
  'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
  'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava',
  'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishwavasu', 'Parabhava',
  'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit',
  'Paridhavi', 'Pramadicha', 'Ananda', 'Rakshasa', 'Nala',
  'Pingala', 'Kalayukti', 'Siddharthi', 'Raudri', 'Durmathi',
  'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya',
];

export const RITUS: readonly (MultilingualName & { rashiPair: string })[] = [
  { english: 'Vasanta (Spring)', sanskrit: 'Vasanta', sanskritDevanagari: 'वसन्त', hindi: 'वसंत', rashiPair: 'Meena–Mesha' },
  { english: 'Grishma (Summer)', sanskrit: 'Grīṣma', sanskritDevanagari: 'ग्रीष्म', hindi: 'ग्रीष्म', rashiPair: 'Vrishabha–Mithuna' },
  { english: 'Varsha (Monsoon)', sanskrit: 'Varṣā', sanskritDevanagari: 'वर्षा', hindi: 'वर्षा', rashiPair: 'Karka–Simha' },
  { english: 'Sharad (Autumn)', sanskrit: 'Śarad', sanskritDevanagari: 'शरद्', hindi: 'शरद', rashiPair: 'Kanya–Tula' },
  { english: 'Hemanta (Pre-Winter)', sanskrit: 'Hemanta', sanskritDevanagari: 'हेमन्त', hindi: 'हेमंत', rashiPair: 'Vrishchika–Dhanu' },
  { english: 'Shishira (Winter)', sanskrit: 'Śiśira', sanskritDevanagari: 'शिशिर', hindi: 'शिशिर', rashiPair: 'Makara–Kumbha' },
];
