import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const JAKARTA_TIMEZONE = "Asia/Jakarta";

/**
 * Normalize a schedule time string to HH:mm 24-hour format.
 * Handles both plain 'HH:mm' strings and ISO date-time strings that browsers
 * render as AM/PM inside <input type="time"> controls.
 */
export function normalizeScheduleTime(value: any): string {
  if (!value) return "08:00";
  const str = String(value);
  // Already in HH:mm format — pass through after zero-padding
  if (/^\d{1,2}:\d{2}$/.test(str)) {
    const [h, m] = str.split(":");
    return `${h.padStart(2, "0")}:${m}`;
  }
  // ISO / UTC timestamp – extract Jakarta hours & minutes
  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return str;
    const hh = d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: JAKARTA_TIMEZONE,
    });
    return hh.replace(":", "");
  } catch {
    return str;
  }
}

/**
 * Format a date/time string to WIB (Jakarta) time as HH.MM
 * Uses Intl.DateTimeFormat with explicit Asia/Jakarta timezone for accuracy
 */
export function formatTimeInJakarta(timeString?: string | null): string {
  if (!timeString) return "--:--";
  try {
    const date = new Date(timeString);
    // Validate the date is parseable
    if (isNaN(date.getTime())) return timeString;
    const formatter = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: JAKARTA_TIMEZONE,
    });
    return formatter.format(date).replace(":", ".");
  } catch {
    return timeString ?? "--:--";
  }
}

/**
 * Get current time in Asia/Jakarta timezone as HH:MM:SS string
 * Jakarta is UTC+7
 * Uses UTC-based calculation for consistency
 */
export function getCurrentTimeInJakarta(): string {
  const now = new Date();
  
  // Get UTC time components
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const utcSeconds = now.getUTCSeconds();
  
  // Jakarta is UTC+7
  // Add 7 hours to UTC, normalize if overflow
  let jakartaHours = utcHours + 7;
  let jakartaMinutes = utcMinutes;
  let jakartaSeconds = utcSeconds;
  
  if (jakartaHours >= 24) {
    jakartaHours -= 24;
  }
  
  return `${String(jakartaHours).padStart(2, '0')}:${String(jakartaMinutes).padStart(2, '0')}:${String(jakartaSeconds).padStart(2, '0')}`;
}

/**
 * Get current time in Jakarta as integer minutes (0-1439)
 * Used for robust time comparisons
 */
export function getCurrentMinutesInJakarta(): number {
  const now = new Date();
  
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  
  // Jakarta is UTC+7
  let jakartaHours = utcHours + 7;
  
  // Handle day overflow
  if (jakartaHours >= 24) {
    jakartaHours -= 24;
  }
  
  return jakartaHours * 60 + utcMinutes;
}

/**
 * Check if current time in Jakarta is on or after a given hour:minute
 * @param hour Hour (0-23)
 * @param minute Minute (0-59)
 * @returns true if current time >= specified time
 */
export function isTimeAfterOrEqualInJakarta(hour: number, minute: number): boolean {
  const currentMinutes = getCurrentMinutesInJakarta();
  const targetMinutes = hour * 60 + minute;
  return currentMinutes >= targetMinutes;
}

/**
 * Check if current time in Jakarta is before a given hour:minute
 * @param hour Hour (0-23)
 * @param minute Minute (0-59)
 * @returns true if current time < specified time
 */
export function isTimeBeforeInJakarta(hour: number, minute: number): boolean {
  const currentMinutes = getCurrentMinutesInJakarta();
  const targetMinutes = hour * 60 + minute;
  return currentMinutes < targetMinutes;
}

/**
 * Check if current time in Jakarta is strictly greater than a given time
 * @param hour Hour (0-23)
 * @param minute Minute (0-59)
 * @returns true if current time > specified time
 */
export function isTimeAfterInJakarta(hour: number, minute: number): boolean {
  const currentMinutes = getCurrentMinutesInJakarta();
  const targetMinutes = hour * 60 + minute;
  return currentMinutes > targetMinutes;
}

/**
 * Get current datetime in Jakarta timezone as a Date object
 * Returns the current UTC timestamp - when formatted with timeZone: 'Asia/Jakarta',
 * it will correctly display WIB time
 */
export function getCurrentJakartaDateTime(): Date {
  // JavaScript Date objects store UTC internally
  // Simply returning new Date() ensures correct UTC timestamp
  // The client-side formatting with Asia/Jakarta timezone will display correct WIB
  return new Date();
}

/**
 * Get today's start in Jakarta timezone as a UTC Date
 * Jakarta day (00:00-23:59 WIB) maps to:
 *   - 00:00 WIB = 17:00 UTC (previous day in UTC calendar)
 *   - 23:59 WIB = 16:59 UTC (same day in UTC calendar)
 * @returns Date object representing start of "today" in Jakarta time (00:00 WIB) as UTC timestamp
 */
export function getTodayStartInJakarta(): Date {
  const now = new Date();
  
  const utcYear = now.getUTCFullYear();
  const utcMonth = now.getUTCMonth();
  const utcDate = now.getUTCDate();
  const utcHours = now.getUTCHours();
  
  // Jakarta is UTC+7
  // Jakarta's current date is (UTC + 7 hours)
  // Jakarta day starts at 00:00 WIB = 17:00 UTC (previous UTC day)
  // Jakarta day ends at 23:59 WIB = 16:59 UTC next day
  
  // If it's 14:28 WIB (user's time), UTC is 07:28
  // Jakarta today is Jan 25 (in Jakarta)
  // Jakarta today started at 17:00 UTC Jan 24
  // Jakarta today ends at 16:59 UTC Jan 25
  
  // So we need to subtract 1 from UTC date if UTC < 17
  // Because 17:00 UTC of yesterday = 00:00 WIB today
  const jakartanDate = utcHours >= 17 ? utcDate : utcDate - 1;
  
  // Return 17:00 UTC which equals 00:00 Jakarta
  // For Jakarta today, this is 17:00 UTC of the day BEFORE Jakarta today starts
  // Wait, let's think again:
  // Jakarta today started at 17:00 UTC = 00:00 Jakarta
  // So if Jakarta today is Jan 25:
  //   - Start: 17:00 UTC Jan 24 = 00:00 WIB Jan 25
  //   - End: 17:00 UTC Jan 25 = 00:00 WIB Jan 26 (exclusive)
  
  // The UTC date for 17:00 that starts Jakarta's today
  // depends on what Jakarta's date is
  // UTC 07:28 = Jakarta 14:28, so Jakarta today = UTC date
  // But 17:00 UTC = 00:00 Jakarta next day? No!
  // UTC 17:00 = 00:00 Jakarta SAME day!
  
  // So the start of Jakarta today in UTC is:
  // - If UTC hours >= 17: 17:00 UTC today (which is 00:00 Jakarta today)
  // - If UTC hours < 17: 17:00 UTC yesterday? NO!
  //   - UTC 07:00 = Jakarta 14:00
  //   - Jakarta today = Jan 25
  //   - Jakarta today started at 00:00 WIB Jan 25 = 17:00 UTC Jan 24
  
  // So: start of Jakarta today = 17:00 UTC (current UTC date minus 0 or 1)
  // Which UTC date? The one where 17:00 = 00:00 Jakarta today
  // UTC 17:00 = 00:00 Jakarta (WIB)
  // UTC 17:00 Jan 24 = 00:00 Jakarta Jan 25
  // UTC 17:00 Jan 25 = 00:00 Jakarta Jan 26
  
  // So for Jakarta today (which is UTC date when Jakarta >= 00:00):
  // Start in UTC = 17:00 UTC of (Jakarta today - 1 day)
  // Jakarta today = UTC date + (0 if UTC >= 17 else -1)? Not quite...
  
  // Let's compute Jakarta date directly:
  const jakartaHours = utcHours >= 17 ? utcHours - 17 : utcHours + 7;
  // Wait, that's still wrong
  
  // Correct approach:
  // Jakarta time = UTC + 7
  // Jakarta date = UTC date if UTC hours + 7 < 24, else UTC date + 1
  const jakartaDate = utcHours >= 17 ? utcDate : utcDate; // 17:00 UTC = 00:00 Jakarta, so same UTC date
  
  // Actually 17:00 UTC = 00:00 Jakarta, so Jakarta date = UTC date
  // But if UTC is 07:00, Jakarta is 14:00, same UTC date
  // If UTC is 20:00, Jakarta is 03:00, which is NEXT UTC date
  // So Jakarta date can be UTC date or UTC date + 1
  
  // The start of Jakarta today (00:00 WIB) in UTC is:
  // 17:00 UTC of a specific UTC date
  // That UTC date = jakartaDate - 1 if we're in the part of the day where jakarta > UTC date
  // Or just jakartaDate - 1 always (because 17:00 UTC = 00:00 Jakarta)
  
  // Let me simplify:
  // 00:00 Jakarta = 17:00 UTC previous day
  // So start = 17:00 UTC of (current UTC date - 1)
  
  // But that's wrong too! If it's 22:00 WIB (03:00 UTC next day):
  // Jakarta today = Jan 25 (in Jakarta)
  // 00:00 Jakarta Jan 25 = 17:00 UTC Jan 24
  // Current UTC date is Jan 25 (since it's 03:00 Jan 25 UTC)
  // So start = 17:00 UTC Jan 24 = 17:00 UTC (Jan 25 - 1)? Yes!
  
  // If it's 10:00 WIB (03:00 UTC same day):
  // Jakarta today = Jan 25
  // Current UTC date is Jan 25
  // Start = 17:00 UTC Jan 24 = 17:00 UTC (Jan 25 - 1)? Yes!
  
  // So the answer is always: 17:00 UTC of (current UTC date - 1)
  // Wait no, that's wrong for midnight transition...
  
  // OK let's be very precise:
  // When is Jakarta's "today" the same as UTC's "today"?
  // Jakarta today starts at 00:00 WIB = 17:00 UTC
  // So from 17:00 UTC to next day 17:00 UTC is one Jakarta day
  
  // The UTC date calculation:
  // - UTC date starts at 00:00
  // - From 00:00 to 16:59 UTC: this is still part of Jakarta yesterday (or today?)
  //   - 00:00 UTC = 07:00 Jakarta
  //   - 16:59 UTC = 23:59 Jakarta
  //   - So this UTC day is Jakarta TODAY
  // - From 17:00 to 23:59 UTC: this starts a new Jakarta day
  //   - 17:00 UTC = 00:00 Jakarta next day
  
  // Therefore, Jakarta today started at:
  // - If UTC hours < 17: 17:00 UTC yesterday (which is 00:00 Jakarta today)
  // - If UTC hours >= 17: 17:00 UTC today (which is 00:00 Jakarta tomorrow!)
  
  // Wait, that can't be right either...
  
  // Let me think from the user's perspective:
  // User reports: it's 14:28 WIB in Jakarta, but check-out was allowed before 17:00 WIB
  // If server is in Jakarta (WIB):
  //   - Server time 14:28, should reject check-out
  // If server is in different timezone:
  //   - Server time in UTC: 14:28 - 7 = 07:28 UTC
  //   - Server must convert to Jakarta time for comparison
  
  // For the date query "today in Jakarta":
  // We need ALL records from 00:00 WIB to 23:59 WIB in Jakarta
  // This is: 17:00 UTC (yesterday) to 16:59 UTC (tomorrow)
  // In database terms: tanggal >= 17:00 UTC yesterday AND tanggal < 17:00 UTC tomorrow
  
  // So getTodayStartInJakarta() should return 17:00 UTC yesterday
  // where "yesterday" is relative to... what?
  
  // Actually, the correct formula is:
  // start = 17:00 UTC of the UTC day that contains 00:00 Jakarta today
  // 00:00 Jakarta = 17:00 UTC (previous day)
  // So start = 17:00 UTC (current UTC date - 1)
  
  // But wait, that means if it's 00:01 UTC, start = 17:00 UTC previous day?
  // Jakarta time = 07:01 WIB
  // Jakarta today started at 00:00 WIB = 17:00 UTC previous day? 
  // UTC previous day 17:00 = 00:00 Jakarta TODAY, so yes!
  
  // So the fix is simple: always return 17:00 UTC of previous UTC day
  return new Date(Date.UTC(utcYear, utcMonth, utcDate - 1, 17, 0, 0, 0));
}

/**
 * Get tomorrow's end in Jakarta timezone as a UTC Date
 * @returns Date object representing end of "today" in Jakarta time (as UTC timestamp)
 */
export function getTomorrowEndInJakarta(): Date {
  const todayStart = getTodayStartInJakarta();
  
  // Add 24 hours
  return new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
}

/**
 * Check if the current time is within a time range (inclusive)
 * @param startHour Start hour (0-23)
 * @param startMinute Start minute
 * @param endHour End hour (0-23)
 * @param endMinute End minute
 * @returns true if current time is within the range
 */
export function isTimeInRangeInJakarta(
  startHour: number, 
  startMinute: number, 
  endHour: number, 
  endMinute: number
): boolean {
  const currentMinutes = getCurrentMinutesInJakarta();
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;
  
  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}

/**
 * Get day name in Indonesian from a date string or Date object
 * @param dateString or Date object
 * @returns Day name in Indonesian (e.g., "Senin", "Selasa", etc.)
 */
export function getDayNameInIndonesian(dateString?: string | Date): string {
  if (!dateString) return "";
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  try {
    const date = typeof dateString === "string" ? new Date(dateString) : dateString;
    const dayIndex = date.getDay(); // 0 = Minggu, 1 = Senin, etc.
    return days[dayIndex];
  } catch {
    return "";
  }
}

/**
 * Format date with Indonesian day name
 * @param dateString Date string
 * @returns Formatted date like "12 Nov 2026, Kamis"
 */
export function formatDateWithDay(dateString?: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    const dayName = getDayNameInIndonesian(date);
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "short",
      year: "numeric",
    };
    const formattedDate = date.toLocaleDateString("id-ID", options);
    return `${formattedDate}, ${dayName}`;
  } catch {
    return dateString || "";
  }
}

/**
 * Get first day of a month (as YYYY-MM-01) for a given year and month
 * @param year Year (e.g., 2026)
 * @param month Month (1-12)
 * @returns ISO date string for the first day of the month
 */
export function getFirstDayOfMonth(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}-01`;
}

/**
 * Get first day of next month for end date calculation
 * @param year Year (e.g., 2026)
 * @param month Month (1-12)
 * @returns ISO date string for the first day of next month
 */
export function getFirstDayOfNextMonth(year: number, month: number): string {
  const nextMonth = month + 1;
  const nextYear = nextMonth > 12 ? year + 1 : year;
  const normalizedMonth = nextMonth > 12 ? 1 : nextMonth;
  return `${nextYear}-${String(normalizedMonth).padStart(2, "0")}-01`;
}

/**
 * Get current date in Jakarta timezone as YYYY-MM-DD string
 * @returns Date string in Jakarta timezone (WIB)
 */
export function getCurrentDateInJakarta(): string {
  const now = new Date();

  // Use Intl.DateTimeFormat with Asia/Jakarta timezone
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: JAKARTA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(now);
  const year = parts.find(p => p.type === 'year')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  const day = parts.find(p => p.type === 'day')?.value || '';

  return `${year}-${month}-${day}`;
}

/**
 * Get the day-of-week index (0 = Minggu, 1 = Senin, ... 6 = Sabtu) for a date
 * as observed in the Asia/Jakarta timezone, independent of the browser's local
 * timezone.
 *
 * Used where a stored `tanggal` is 17:00 UTC (= 00:00 WIB of the Jakarta day):
 * adding the 7-hour offset and reading the UTC weekday yields the correct
 * Jakarta weekday. Passing a local `Date` would shift the day for users in a
 * non-WIB timezone.
 * @param date A Date (or ISO string) representing the moment.
 * @returns 0-6 index, or -1 if the value is unparseable.
 */
export function getDayIndexInJakarta(date?: string | Date | null): number {
  if (!date) return -1;
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return -1;
  const jakarta = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return jakarta.getUTCDay();
}
