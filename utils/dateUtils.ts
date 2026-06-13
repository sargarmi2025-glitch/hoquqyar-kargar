import jalaali from 'jalaali-js';

export interface PersianDate {
  year: number;
  month: number;
  day: number;
}

export const persianMonths = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const persianWeekDays = [
  'شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'
];

export function toPersianDate(gregorianDate: Date): PersianDate {
  const { jy, jm, jd } = jalaali.toJalaali(
    gregorianDate.getFullYear(),
    gregorianDate.getMonth() + 1,
    gregorianDate.getDate()
  );
  return { year: jy, month: jm, day: jd };
}

export function toGregorianDate(persian: PersianDate): Date {
  const { gy, gm, gd } = jalaali.toGregorian(persian.year, persian.month, persian.day);
  return new Date(gy, gm - 1, gd);
}

export function getCurrentPersianDate(): PersianDate {
  return toPersianDate(new Date());
}

export function formatPersianDate(persian: PersianDate): string {
  return `${persian.day} ${persianMonths[persian.month - 1]} ${persian.year}`;
}

export function formatPersianDateShort(persian: PersianDate): string {
  return `${persian.year}/${persian.month.toString().padStart(2, '0')}/${persian.day.toString().padStart(2, '0')}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return jalaali.jalaaliMonthLength(year, month);
}

export function parsePersianDate(dateStr: string): PersianDate {
  const [year, month, day] = dateStr.split('/').map(Number);
  return { year, month, day };
}

export function persianDateToString(persian: PersianDate): string {
  return `${persian.year}/${persian.month.toString().padStart(2, '0')}/${persian.day.toString().padStart(2, '0')}`;
}

export function getWeekDay(persian: PersianDate): number {
  const greg = toGregorianDate(persian);
  const day = greg.getDay();
  return day === 6 ? 0 : day + 1;
}

export function getWeekDayName(persian: PersianDate): string {
  return persianWeekDays[getWeekDay(persian)];
}

export function isFriday(persian: PersianDate): boolean {
  return getWeekDay(persian) === 6;
}

export function addDays(persian: PersianDate, days: number): PersianDate {
  const greg = toGregorianDate(persian);
  const newDate = new Date(greg.getTime() + days * 24 * 60 * 60 * 1000);
  return toPersianDate(newDate);
}

export function diffDays(persian1: PersianDate, persian2: PersianDate): number {
  const greg1 = toGregorianDate(persian1);
  const greg2 = toGregorianDate(persian2);
  const diffTime = Math.abs(greg2.getTime() - greg1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function comparePersianDates(date1: PersianDate, date2: PersianDate): number {
  const str1 = persianDateToString(date1);
  const str2 = persianDateToString(date2);
  if (str1 < str2) return -1;
  if (str1 > str2) return 1;
  return 0;
}

export function toEnglishDigits(str: string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  let result = str;
  for (let i = 0; i < 10; i++) {
    result = result.replace(new RegExp(persianDigits[i], 'g'), i.toString());
    result = result.replace(new RegExp(arabicDigits[i], 'g'), i.toString());
  }
  return result;
}

export function toPersianDigits(num: number | string): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
}

export function formatCurrency(amount: number): string {
  return toPersianDigits(amount.toLocaleString()) + ' تومان';
}

export function formatNumber(num: number): string {
  return toPersianDigits(num.toLocaleString());
}

export function getCurrentTimeString(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}

export function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
}

export function calculateTimeDiff(start: string, end: string): number {
  const startTime = parseTime(start);
  const endTime = parseTime(end);
  const startMinutes = startTime.hours * 60 + startTime.minutes;
  let endMinutes = endTime.hours * 60 + endTime.minutes;

  if (endMinutes < startMinutes) {
    endMinutes += 24 * 60;
  }

  return (endMinutes - startMinutes) / 60;
}

export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${toPersianDigits(h)} ساعت و ${toPersianDigits(m)} دقیقه`;
}

export function formatHoursDecimal(hours: number): string {
  return `${toPersianDigits(hours.toFixed(1))} ساعت`;
}
