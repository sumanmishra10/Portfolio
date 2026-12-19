import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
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

const NP_DAYS = ['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'];
const NP_DAYS_FULL = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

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
  const todayAdWeekday = useMemo(() => new Date(today.y, today.m, today.d).getDay(), [today]);

  const [mode, setMode] = useState('bs');
  const [bsCursor, setBsCursor] = useState(() =>
    todayBs ? { year: todayBs.year, month: todayBs.month } : { year: 2083, month: 0 }
  );
  const [adCursor, setAdCursor] = useState(() => ({ year: today.y, month: today.m }));

  const step = (dir) => {
    if (mode === 'bs') {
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
    } else {
      setAdCursor((c) => {
        let month = c.month + dir;
        let year = c.year;
        if (month < 0) {
          month = 11;
          year -= 1;
        } else if (month > 11) {
          month = 0;
          year += 1;
        }
        return { year, month };
      });
    }
  };

  const goToday = () => {
    setAdCursor({ year: today.y, month: today.m });
    if (todayBs) setBsCursor({ year: todayBs.year, month: todayBs.month });
  };

  const isBsView = mode === 'bs';
  const totalDays = isBsView ? bsMonthDays(bsCursor.year, bsCursor.month) : new Date(adCursor.year, adCursor.month + 1, 0).getDate();
  const firstWeekday = isBsView
    ? bsToAdUtc(bsCursor.year, bsCursor.month, 1).getUTCDay()
    : new Date(adCursor.year, adCursor.month, 1).getDay();
  const cells = buildCells(firstWeekday, totalDays);

  const isToday = (day) => {
    if (!day) return false;
    if (isBsView) {
      return Boolean(todayBs) && day === todayBs.date && bsCursor.year === todayBs.year && bsCursor.month === todayBs.month;
    }
    return day === today.d && adCursor.year === today.y && adCursor.month === today.m;
  };

  const title = isBsView
    ? `${NP_MONTHS[bsCursor.month][1]} ${bsCursor.year}`
    : `${EN_MONTHS[adCursor.month]} ${adCursor.year}`;
  const subtitle = isBsView
    ? `${NP_MONTHS[bsCursor.month][0]} ${toNpDigits(bsCursor.year)}`
    : 'English calendar (A.D.)';

  const todayBsText = todayBs
    ? `${toNpDigits(todayBs.date)} ${NP_MONTHS[todayBs.month][0]} ${toNpDigits(todayBs.year)}`
    : '';
  const todayAdText = `${EN_DAYS_FULL[todayAdWeekday]}, ${today.d} ${EN_MONTHS[today.m]} ${today.y}`;

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <CalendarDays size={13} /> Ghar Patro · Calendar
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">{title}</h3>
          <p className="muted mt-1 text-[13px]">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="seg">
            <button type="button" className={isBsView ? 'on' : ''} onClick={() => setMode('bs')}>
              नेपाली · B.S.
            </button>
            <button type="button" className={!isBsView ? 'on' : ''} onClick={() => setMode('ad')}>
              English · A.D.
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="cal-today">
          <span className="dot" />
          <span>
            <strong>Today:</strong> {todayAdText}
            {todayBs && <> · <strong>{todayBsText} B.S.</strong></>}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="pill-btn" onClick={goToday}>
            Today
          </button>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="cal-grid mt-5">
        {(isBsView ? NP_DAYS : EN_DAYS).map((label, i) => (
          <div key={label} className={`cal-head ${i === 6 ? 'sat' : ''}`}>
            {label}
          </div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} className="cal-cell empty" />;
          const weekday = i % 7;
          const todayCell = isToday(day);
          const adDate = isBsView ? bsToAdUtc(bsCursor.year, bsCursor.month, day) : null;
          return (
            <div
              key={`d-${day}`}
              className={`cal-cell ${weekday === 6 ? 'sat' : ''} ${todayCell ? 'today' : ''}`}
              title={
                isBsView && adDate
                  ? `${day} ${NP_MONTHS[bsCursor.month][1]} ${bsCursor.year} BS = ${adDate.getUTCDate()} ${EN_MONTHS[adDate.getUTCMonth()]} ${adDate.getUTCFullYear()} AD`
                  : undefined
              }
            >
              <span className="n">{isBsView ? toNpDigits(day) : day}</span>
              <span className="s">{isBsView ? day : ''}</span>
            </div>
          );
        })}
      </div>

      <p className="muted mt-4 text-[12px] leading-relaxed">
        Nepali dates follow the Bikram Sambat (B.S.) calendar. Saturdays (शनिबार) are the weekly holiday in Nepal.
      </p>
    </div>
  );
};

export default GharPatro;
