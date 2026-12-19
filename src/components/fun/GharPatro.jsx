import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, PartyPopper } from 'lucide-react';
import { dateConfigMap } from 'nepali-date-converter';

const BS_EPOCH_AD = Date.UTC(1943, 3, 14); // 1 Baisakh 2000 BS
const BS_START_YEAR = 2000;

const NP_MONTHS = [
  ['बैशाख', 'Baisakh'],
  ['जेठ', 'Jestha'],
  ['असार', 'Asar'],
  ['साउन', 'Shrawan'],
  ['भदौ', 'Bhadra'],
  ['असोज', 'Aswin'],
  ['कार्तिक', 'Kartik'],
  ['मंसिर', 'Mangsir'],
  ['पुष', 'Poush'],
  ['माघ', 'Magh'],
  ['फागुन', 'Falgun'],
  ['चैत', 'Chaitra'],
];

const NP_DAYS = ['आइत', 'सोम', 'मङ्गल', 'बुध', 'बिहि', 'शुक्र', 'शनि'];
const NP_DAYS_FULL = ['आइतवार', 'सोमवार', 'मङ्गलवार', 'बुधवार', 'बिहिवार', 'शुक्रवार', 'शनिवार'];
const EN_DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const NP_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const toNpDigits = (value) => String(value).replace(/\d/g, (d) => NP_DIGITS[Number(d)]);

const bsMonthDays = (year, month) => {
  const cfg = dateConfigMap[year];
  if (!cfg) return 0;
  return Object.values(cfg)[month] || 0;
};

const bsYearDays = (year) => {
  const cfg = dateConfigMap[year];
  if (!cfg) return 0;
  return Object.values(cfg).reduce((sum, n) => sum + n, 0);
};

const bsToAdUtc = (year, month, date) => {
  let days = date - 1;
  for (let y = BS_START_YEAR; y < year; y += 1) days += bsYearDays(y);
  for (let m = 0; m < month; m += 1) days += bsMonthDays(year, m);
  return new Date(BS_EPOCH_AD + days * 86400000);
};

const adToBs = (y, m, d) => {
  let days = Math.round((Date.UTC(y, m, d) - BS_EPOCH_AD) / 86400000);
  if (days < 0 || !dateConfigMap[BS_START_YEAR]) return null;

  let year = BS_START_YEAR;
  for (;;) {
    const total = bsYearDays(year);
    if (!total) return null;
    if (days < total) break;
    days -= total;
    year += 1;
  }

  let month = 0;
  while (days >= bsMonthDays(year, month)) {
    days -= bsMonthDays(year, month);
    month += 1;
  }
  return { year, month, date: days + 1 };
};

/* ------------------------------------------------------------------
   Holidays and festivals (Bikram Sambat).
   type: 'public'   -> nationwide public holiday (red)
         'regional' -> holiday for a region only (amber)
         'community'-> holiday for a community / group (amber)
   ------------------------------------------------------------------ */

const HOLIDAYS = {};
const addHoliday = (year, month, day, np, en, type = 'public') => {
  const key = `${year}-${month}-${day}`;
  HOLIDAYS[key] = [...(HOLIDAYS[key] || []), { np, en, type }];
};

// ---- 2082 BS ----
addHoliday(2082, 1, 1, 'नयाँ वर्ष / बिस्का: जात्रा', 'Nepali New Year');
addHoliday(2082, 1, 18, 'अन्तर्राष्ट्रिय श्रमिक दिवस / बुंगद्यो रथयात्रा', 'Labour Day / Bungadyo Rath Yatra');
addHoliday(2082, 1, 29, 'बुद्ध जयन्ती / उभौली पर्व', 'Buddha Jayanti / Ubhauli Parwa');
addHoliday(2082, 2, 15, 'गणतन्त्र दिवस', 'Republic Day');
addHoliday(2082, 2, 18, 'भोटो जात्रा / सिथि नख:', 'Bhoto Jatra / Sithi Nakha', 'regional');
addHoliday(2082, 2, 24, 'निर्जला एकादशी / बकर ईद', 'Nirjala Ekadashi / Bakar Eid');
addHoliday(2082, 4, 24, 'जनै पूर्णिमा / रक्षा बन्धन', 'Janai Purnima / Rakshya Bandhan');
addHoliday(2082, 4, 25, 'गाईजात्रा', 'Gai Jatra', 'regional');
addHoliday(2082, 4, 31, 'श्रीकृष्ण जन्माष्टमी', 'Krishna Janmashtami');
addHoliday(2082, 5, 10, 'हरितालिका तीज', 'Haritalika Teej', 'community');
addHoliday(2082, 5, 15, 'गौरा पर्व', 'Gaura Parva', 'community');
addHoliday(2082, 5, 21, 'इन्द्रजात्रा', 'Indra Jatra', 'regional');
addHoliday(2082, 5, 30, 'जितिया पर्व', 'Jitiya Parwa', 'community');
addHoliday(2082, 6, 1, 'विश्वकर्मा पूजा / कन्या सङ्क्रान्ति', 'Bishwakarma Puja / Kanya Sankranti');
addHoliday(2082, 6, 3, 'संविधान दिवस', 'Constitution Day');
addHoliday(2082, 6, 13, 'फूलपाती', 'Fulpati');
addHoliday(2082, 6, 15, 'महानवमी', 'Maha Navami');
addHoliday(2082, 6, 16, 'विजया दशमी', 'Vijaya Dashami');
addHoliday(2082, 6, 17, 'पापांकुशा एकादशी', 'Papakunsa Ekadashi');
addHoliday(2082, 6, 18, 'दशैं बिदा', 'Dashain Holiday');
addHoliday(2082, 7, 3, 'लक्ष्मी पूजा / कुकुर तिहार', 'Laxmi Puja / Kukur Tihar');
addHoliday(2082, 7, 4, 'तिहार बिदा', 'Tihar Holiday');
addHoliday(2082, 7, 5, 'गोवर्धन पूजा / म्ह पूजा', 'Gobardhan Puja / Mha Puja');
addHoliday(2082, 7, 6, 'भाइटीका', 'Bhai Tika');
addHoliday(2082, 7, 10, 'छठ पर्व', 'Chhath Parva');
addHoliday(2082, 7, 19, 'पूर्णिमा व्रत / गुरु नानक जयन्ती', 'Poornima Vrata / Guru Nanak Jayanti');
addHoliday(2082, 7, 25, 'फाल्गुनन्द जयन्ती', 'Falgunanda Jayanti', 'community');
addHoliday(2082, 8, 17, 'अन्तर्राष्ट्रिय अपाङ्ग दिवस', 'International Day of Persons with Disabilities', 'community');
addHoliday(2082, 8, 18, 'उधौली पर्व / धान्य पूर्णिमा', 'Udhauli Parwa / Dhanya Purnima');
addHoliday(2082, 9, 10, 'क्रिसमस', 'Christmas Day');
addHoliday(2082, 9, 15, 'तमु ल्होसार', 'Tamu Lhosar');
addHoliday(2082, 9, 27, 'पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस', 'Prithvi Jayanti / National Unity Day');
addHoliday(2082, 10, 1, 'माघे सङ्क्रान्ति / घ्यू चाकु', 'Maghe Sankranti / Ghiu Chaku');
addHoliday(2082, 10, 5, 'सोनाम ल्होसार', 'Sonam Lhosar');
addHoliday(2082, 10, 9, 'वसन्त पञ्चमी / सरस्वती पूजा', 'Basanta Panchami / Saraswati Puja', 'community');
addHoliday(2082, 10, 16, 'सहिद दिवस', "Martyrs' Day");
addHoliday(2082, 11, 3, 'महाशिवरात्रि / नेपाली सेना दिवस', 'Maha Shivaratri / Army Day');
addHoliday(2082, 11, 6, 'ग्याल्पो ल्होसार', 'Gyalpo Lhosar');
addHoliday(2082, 11, 7, 'प्रजातन्त्र दिवस', 'Democracy Day');
addHoliday(2082, 11, 18, 'फागु पूर्णिमा (पहाड)', 'Holi (Hills)');
addHoliday(2082, 11, 19, 'फागु पूर्णिमा (तराई)', 'Holi (Terai)');
addHoliday(2082, 11, 24, 'अन्तर्राष्ट्रिय नारी दिवस', "International Women's Day");
addHoliday(2082, 12, 4, 'घोडेजात्रा', 'Ghode Jatra', 'regional');
addHoliday(2082, 12, 13, 'श्रीराम नवमी', 'Ram Navami', 'community');

// ---- 2083 BS ----
addHoliday(2083, 1, 1, 'नयाँ वर्ष / बिस्का: जात्रा / मेष सङ्क्रान्ति', 'Nepali New Year / Biska Jatra');
addHoliday(2083, 1, 18, 'बुद्ध जयन्ती / उभौली पर्व / अन्तर्राष्ट्रिय श्रमिक दिवस', 'Buddha Jayanti / Ubhauli Parwa / Labour Day');
addHoliday(2083, 2, 14, 'बकर ईद / प्रदोष व्रत', 'Bakar Eid / Pradosh Vrata', 'community');
addHoliday(2083, 2, 15, 'गणतन्त्र दिवस / अन्तर्राष्ट्रिय सगरमाथा दिवस', 'Republic Day / Everest Day');
addHoliday(2083, 3, 6, 'भोटो जात्रा / सिथि नख:', 'Bhoto Jatra / Sithi Nakha', 'regional');
addHoliday(2083, 5, 10, 'प्रोफेट मोहम्मद जयन्ती', 'Prophet Muhammad Jayanti', 'community');
addHoliday(2083, 5, 12, 'जनै पूर्णिमा / रक्षा बन्धन / क्वाति खाने दिन', 'Janai Purnima / Rakshya Bandhan');
addHoliday(2083, 5, 13, 'गाईजात्रा', 'Gai Jatra', 'regional');
addHoliday(2083, 5, 19, 'श्रीकृष्ण जन्माष्टमी / गौरा पर्व / गोरखकाली पूजा', 'Krishna Janmashtami / Gaura Parva');
addHoliday(2083, 5, 29, 'हरितालिका तीज', 'Haritalika Teej', 'community');
addHoliday(2083, 6, 3, 'संविधान दिवस', 'Constitution Day');
addHoliday(2083, 6, 9, 'इन्द्रजात्रा', 'Indra Jatra', 'regional');
addHoliday(2083, 6, 18, 'जितिया पर्व', 'Jitiya Parwa', 'community');
addHoliday(2083, 6, 25, 'घटस्थापना', 'Ghatasthapana');
addHoliday(2083, 6, 31, 'फूलपाती / दशैं बिदा', 'Fulpati / Dashain Holiday');
addHoliday(2083, 7, 1, 'महा अष्टमी / दशैं बिदा', 'Maha Ashtami / Dashain Holiday');
addHoliday(2083, 7, 2, 'दशैं बिदा', 'Dashain Holiday');
addHoliday(2083, 7, 3, 'महा नवमी', 'Maha Navami');
addHoliday(2083, 7, 4, 'विजया दशमी', 'Vijaya Dashami');
addHoliday(2083, 7, 5, 'पापांकुशा एकादशी', 'Papakunsa Ekadashi');
addHoliday(2083, 7, 6, 'दशैं बिदा', 'Dashain Holiday');
addHoliday(2083, 7, 22, 'लक्ष्मी पूजा / कुकुर तिहार', 'Laxmi Puja / Kukur Tihar');
addHoliday(2083, 7, 23, 'गाई पूजा / तिहार बिदा', 'Gai Puja / Tihar Holiday');
addHoliday(2083, 7, 24, 'गोवर्धन पूजा / नेपाल संवत् ११४७ / म्ह पूजा', 'Gobardhan Puja / Nepal Sambat / Mha Puja');
addHoliday(2083, 7, 25, 'भाइटीका / फाल्गुनन्द जयन्ती', 'Bhai Tika / Falgunanda Jayanti');
addHoliday(2083, 7, 26, 'तिहार बिदा', 'Tihar Holiday');
addHoliday(2083, 7, 29, 'छठ पर्व', 'Chhath Parva');
addHoliday(2083, 7, 30, 'छठ व्रत समापन', 'Chhath Parva Conclusion');
addHoliday(2083, 8, 8, 'गुरु नानक जयन्ती', 'Guru Nanak Jayanti', 'community');
addHoliday(2083, 8, 17, 'अन्तर्राष्ट्रिय अपाङ्ग दिवस', 'International Day of Persons with Disabilities', 'community');
addHoliday(2083, 9, 9, 'उधौली पर्व / धान्य पूर्णिमा / योमरी पुन्हि', 'Udhauli Parwa / Dhanya Purnima / Yomari Punhi');
addHoliday(2083, 9, 10, 'क्रिसमस', 'Christmas Day');
addHoliday(2083, 9, 15, 'तमु ल्होसार / लेखनाथ जयन्ती', 'Tamu Lhosar / Lekhnath Jayanti');
addHoliday(2083, 9, 27, 'पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस', 'Prithvi Jayanti / National Unity Day');
addHoliday(2083, 10, 1, 'माघे सङ्क्रान्ति / घ्यू चाकु / उत्तरायण', 'Maghe Sankranti / Ghiu Chaku');
addHoliday(2083, 10, 16, 'सहिद दिवस', "Martyrs' Day");
addHoliday(2083, 10, 24, 'सोनाम ल्होसार', 'Sonam Lhosar');
addHoliday(2083, 10, 28, 'वसन्त पञ्चमी / सरस्वती पूजा', 'Basanta Panchami / Saraswati Puja', 'community');
addHoliday(2083, 11, 7, 'प्रजातन्त्र दिवस', 'Democracy Day');
addHoliday(2083, 11, 22, 'महाशिवरात्रि / नेपाली सेना दिवस', 'Maha Shivaratri / Army Day');
addHoliday(2083, 11, 24, 'अन्तर्राष्ट्रिय महिला दिवस', "International Women's Day");
addHoliday(2083, 11, 25, 'ग्याल्पो ल्होसार', 'Gyalpo Lhosar');
addHoliday(2083, 12, 7, 'फागु पूर्णिमा (पहाड)', 'Holi (Hills)');
addHoliday(2083, 12, 8, 'फागु पूर्णिमा (तराई)', 'Holi (Terai)');
addHoliday(2083, 12, 23, 'घोडेजात्रा', 'Ghode Jatra', 'regional');

// ---- 2084 BS ----
addHoliday(2084, 1, 1, 'नयाँ वर्ष २०८४ / बिस्का: जात्रा', 'Nepali New Year 2084 / Biska Jatra');

const TYPE_META = {
  public: { badge: 'red', label: 'सार्वजनिक बिदा' },
  regional: { badge: 'amber', label: 'क्षेत्रीय बिदा' },
  community: { badge: 'amber', label: 'समुदाय विशेष' },
};

const buildCells = (firstWeekday, total) => {
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= total; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

const GharPatro = () => {
  const today = useMemo(() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
  }, []);

  const todayBs = useMemo(() => adToBs(today.y, today.m, today.d), [today]);
  const todayUtc = useMemo(() => Date.UTC(today.y, today.m, today.d), [today]);

  const [bsCursor, setBsCursor] = useState(() =>
    todayBs ? { year: todayBs.year, month: todayBs.month } : { year: 2083, month: 8 }
  );
  const [selected, setSelected] = useState(null);

  const step = (dir) => {
    setSelected(null);
    setBsCursor((c) => {
      let month = c.month + dir;
      let year = c.year;
      if (month < 0) {
        month = 11;
        year -= 1;
      } else if (month > 11) {
        month = 0;
        year += 1;
      }
      if (year < BS_START_YEAR || !dateConfigMap[year]) return c;
      return { year, month };
    });
  };

  const goToday = () => {
    setSelected(null);
    if (todayBs) setBsCursor({ year: todayBs.year, month: todayBs.month });
  };

  const totalDays = bsMonthDays(bsCursor.year, bsCursor.month);
  const firstWeekday = bsToAdUtc(bsCursor.year, bsCursor.month, 1).getUTCDay();
  const cells = buildCells(firstWeekday, totalDays);

  const firstAd = bsToAdUtc(bsCursor.year, bsCursor.month, 1);
  const lastAd = bsToAdUtc(bsCursor.year, bsCursor.month, totalDays || 1);
  const adRange = firstAd.getUTCMonth() === lastAd.getUTCMonth() && firstAd.getUTCFullYear() === lastAd.getUTCFullYear()
    ? `${EN_MONTHS_SHORT[lastAd.getUTCMonth()]} ${lastAd.getUTCFullYear()}`
    : `${EN_MONTHS_SHORT[firstAd.getUTCMonth()]}/${EN_MONTHS_SHORT[lastAd.getUTCMonth()]} ${lastAd.getUTCFullYear()}`;

  const monthHolidays = useMemo(() => {
    const out = [];
    for (let d = 1; d <= totalDays; d += 1) {
      const list = HOLIDAYS[`${bsCursor.year}-${bsCursor.month + 1}-${d}`];
      if (list) out.push({ year: bsCursor.year, month: bsCursor.month, date: d, list });
    }
    return out;
  }, [bsCursor, totalDays]);

  const upcoming = useMemo(() => {
    const out = [];
    Object.entries(HOLIDAYS).forEach(([key, list]) => {
      const [y, m, d] = key.split('-').map(Number);
      const ad = bsToAdUtc(y, m - 1, d);
      const diff = Math.round((ad.getTime() - todayUtc) / 86400000);
      if (diff < 0 || diff > 400) return;
      out.push({ key, year: y, month: m - 1, date: d, ad, diff, list });
    });
    out.sort((a, b) => a.ad - b.ad);
    return out.slice(0, 8);
  }, [todayUtc]);

  const detail = selected || todayBs;
  const detailIsToday = Boolean(
    detail && todayBs && detail.year === todayBs.year && detail.month === todayBs.month && detail.date === todayBs.date
  );
  const detailAd = detail ? bsToAdUtc(detail.year, detail.month, detail.date) : null;
  const detailWeekday = detailAd ? detailAd.getUTCDay() : 0;
  const detailHolidays = detail ? HOLIDAYS[`${detail.year}-${detail.month + 1}-${detail.date}`] || [] : [];

  const pickDate = (year, month, date) => {
    setBsCursor({ year, month });
    setSelected({ year, month, date });
  };

  const title = `${NP_MONTHS[bsCursor.month][0]} ${toNpDigits(bsCursor.year)}`;
  const subtitle = `${NP_MONTHS[bsCursor.month][1]} ${bsCursor.year} · ${adRange}`;
  const thisMonthKey = `${bsCursor.year}-${bsCursor.month + 1}`;

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="gp-head">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <CalendarDays size={13} /> Ghar Patro · नेपाली पात्रो
          </p>
          <h3 className="display mt-2 text-[clamp(1.6rem,3.4vw,2.2rem)]">{title}</h3>
          <p className="muted mt-1 text-[13px]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pill-btn" onClick={goToday}>
            आज · Today
          </button>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="gp-layout">
        <div className="gp-cal">
          <div className="gp-toolbar">
            <span className="gp-toolbar-title">
              {NP_MONTHS[bsCursor.month][0]} {toNpDigits(bsCursor.year)}
              <span className="gp-toolbar-en">{NP_MONTHS[bsCursor.month][1]} · {adRange}</span>
            </span>
            <span className="gp-toolbar-note">शनिबार साप्ताहिक बिदा</span>
          </div>

          <div className="gp-grid gp-headrow">
            {NP_DAYS.map((label, i) => (
              <div key={label} className={`gp-dow ${i === 6 ? 'sat' : ''}`}>
                {label}
                <small>{EN_DAYS_SHORT[i]}</small>
              </div>
            ))}
          </div>

          <div className="gp-grid gp-days">
            {cells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} className="gp-cell empty" />;
              const weekday = i % 7;
              const adDate = bsToAdUtc(bsCursor.year, bsCursor.month, day);
              const adDay = adDate.getUTCDate();
              const adMon = adDate.getUTCMonth();
              const holidays = HOLIDAYS[`${bsCursor.year}-${bsCursor.month + 1}-${day}`] || [];
              const hasPublic = holidays.some((h) => h.type === 'public');
              const hasSoft = holidays.length > 0 && !hasPublic;
              const isTodayCell = Boolean(
                todayBs && todayBs.year === bsCursor.year && todayBs.month === bsCursor.month && todayBs.date === day
              );
              const isSelected = Boolean(
                selected && selected.year === bsCursor.year && selected.month === bsCursor.month && selected.date === day
              );
              const evText = holidays.map((h) => h.np).join(' · ');
              return (
                <button
                  type="button"
                  key={`d-${day}`}
                  onClick={() => setSelected({ year: bsCursor.year, month: bsCursor.month, date: day })}
                  className={[
                    'gp-cell',
                    weekday === 6 ? 'sat' : '',
                    hasPublic ? 'holiday' : '',
                    hasSoft ? 'soft' : '',
                    isTodayCell ? 'today' : '',
                    isSelected ? 'selected' : '',
                  ].filter(Boolean).join(' ')}
                  title={`${toNpDigits(day)} ${NP_MONTHS[bsCursor.month][0]} ${toNpDigits(bsCursor.year)} = ${adDay} ${EN_MONTHS[adMon]} ${adDate.getUTCFullYear()}${evText ? ` · ${evText}` : ''}`}
                >
                  <span className="gp-ad">{adDay === 1 ? `${EN_MONTHS_SHORT[adMon]} 1` : adDay}</span>
                  <span className="gp-np">{toNpDigits(day)}</span>
                  <span className="gp-wd">{NP_DAYS[weekday]}</span>
                  {holidays.length > 0 && (
                    <span className={`gp-ev ${hasSoft ? 'soft' : ''}`}>{evText}</span>
                  )}
                  {isTodayCell && <span className="gp-today-tag">आज</span>}
                </button>
              );
            })}
          </div>
        </div>

        <aside className="gp-side">
          {detail && detailAd && (
            <div className="gp-card gp-todaycard">
              <span className="gp-kicker">
                <CalendarDays size={12} /> {detailIsToday ? 'आज · Today' : 'छानिएको मिति · Selected'}
              </span>
              <div className="gp-big">
                {toNpDigits(detail.date)} {NP_MONTHS[detail.month][0]} {toNpDigits(detail.year)}
              </div>
              <div className="gp-sub">
                {NP_DAYS_FULL[detailWeekday]} · {EN_DAYS_FULL[detailWeekday]}
              </div>
              <div className="gp-sub">
                {detailAd.getUTCDate()} {EN_MONTHS[detailAd.getUTCMonth()]} {detailAd.getUTCFullYear()} A.D.
              </div>
              {detailHolidays.length > 0 ? (
                <div className="gp-holi">
                  {detailHolidays.map((h) => (
                    <div key={h.np}>
                      <strong>{h.np}</strong>
                      <span className="gp-holi-en">{h.en}</span>
                    </div>
                  ))}
                </div>
              ) : detailWeekday === 6 ? (
                <div className="gp-holi">शनिबार · साप्ताहिक बिदा (Weekly holiday)</div>
              ) : (
                <div className="gp-holi gp-holi-none">यो दिन कुनै पर्व वा बिदा छैन।</div>
              )}
            </div>
          )}

          <div className="gp-card">
            <h4 className="gp-sect-title">
              <PartyPopper size={13} /> यो महिनाका पर्व तथा बिदा
            </h4>
            {monthHolidays.length === 0 ? (
              <p className="gp-empty">यो महिनामा पर्व वा बिदा छैन।</p>
            ) : (
              <div className="gp-list">
                {monthHolidays.map(({ date, list }) => {
                  const primary = list[0];
                  const meta = TYPE_META[primary.type] || TYPE_META.public;
                  const isSel = selected && selected.year === bsCursor.year && selected.month === bsCursor.month && selected.date === date;
                  return (
                    <button
                      type="button"
                      key={`m-${date}`}
                      className={`gp-row gp-row-btn ${isSel ? 'sel' : ''}`}
                      onClick={() => pickDate(bsCursor.year, bsCursor.month, date)}
                    >
                      <span className={`gp-daybadge ${meta.badge}`}>{toNpDigits(date)}</span>
                      <span className="gp-rowmain">
                        <span className="gp-npname">{list.map((h) => h.np).join(' · ')}</span>
                        <span className="gp-enname">{list.map((h) => h.en).join(' · ')}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="gp-card">
            <h4 className="gp-sect-title">
              <PartyPopper size={13} /> आगामी बिदा · Upcoming
            </h4>
            {upcoming.length === 0 ? (
              <p className="gp-empty">आगामी बिदा भेटिएन।</p>
            ) : (
              <div className="gp-list">
                {upcoming.map(({ key, year, month, date, ad, diff, list }) => {
                  const primary = list[0];
                  const meta = TYPE_META[primary.type] || TYPE_META.public;
                  const isSel = selected && selected.year === year && selected.month === month && selected.date === date;
                  return (
                    <button
                      type="button"
                      key={`u-${key}`}
                      className={`gp-row gp-row-btn ${isSel ? 'sel' : ''}`}
                      onClick={() => pickDate(year, month, date)}
                    >
                      <span className={`gp-daybadge ${meta.badge}`}>{toNpDigits(date)}</span>
                      <span className="gp-rowmain">
                        <span className="gp-npname">{list.map((h) => h.np).join(' · ')}</span>
                        <span className="gp-enname">{list.map((h) => h.en).join(' · ')}</span>
                        <span className="gp-enname">
                          {NP_MONTHS[month][0]} {toNpDigits(year)} · {ad.getUTCDate()} {EN_MONTHS_SHORT[ad.getUTCMonth()]} {ad.getUTCFullYear()}
                        </span>
                      </span>
                      <span className={`gp-chip ${diff === 0 ? 'today' : ''}`}>
                        {diff === 0 ? 'आज' : diff === 1 ? 'भोलि' : `in ${diff} days`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="gp-card">
            <div className="gp-legend">
              <span><i style={{ background: '#ffd9dd' }} /> सार्वजनिक बिदा</span>
              <span><i style={{ background: '#ffe9c4' }} /> क्षेत्रीय / समुदाय</span>
              <span><i style={{ background: '#6d5efc' }} /> आज</span>
              <span><i style={{ background: '#f1edff', border: '1px solid #c9c0ff' }} /> छानिएको दिन</span>
            </div>
            <p className="muted mt-3 text-[11.5px] leading-relaxed">
              Dates follow Bikram Sambat (B.S.). Each cell shows the B.S. date in Nepali digits and the A.D. date in small text. Red cells are public holidays. Amber cells are holidays for one region or community.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default GharPatro;
