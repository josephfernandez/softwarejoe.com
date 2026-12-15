// Minutes on a printed schedule, independent of the reader's time zone.
// Keep the end-of-day boundary distinct until a range has been measured.
const pad = n => String(n).padStart(2, '0');

export function clockMinutes(value) {
  const input = value.trim().toLowerCase();
  if (input === 'midnight') return 0;
  if (input === 'noon') return 720;
  const match = /^(\d{1,2})(?::?(\d{2}))?(?:\s*([ap])\.?m\.?)?$/.exec(input);
  if (!match) return null;
  const h = Number(match[1]), m = Number(match[2] ?? 0), period = match[3];
  if (m > 59) return null;
  if (period) return h >= 1 && h <= 12 ? (h % 12 + (period === 'p' ? 12 : 0)) * 60 + m : null;
  if (!match[2] || h > 24 || (h === 24 && m)) return null;
  return h * 60 + m;
}

export function formats(minutes) {
  const hour = Math.floor(minutes / 60);
  const hh = pad(hour), mm = pad(minutes % 60);
  return {
    regular: (hour % 12 || 12) + ':' + mm + (hour >= 12 && hour < 24 ? ' PM' : ' AM'),
    military: hh + mm,
    clock: hh + ':' + mm,
  };
}

export function convertLine(line) {
  const times = line.trim().split(/\s*(?:[-–—]|\bto\b|\t)\s*/i);
  if (times.length > 2) return { error: 'Use one time or one pair per line.' };
  const [start, end] = times.map(clockMinutes);
  if (start === null || end === null) return { error: 'Use 1730, 17:30 or 5:30 PM. Check the hour and minutes.' };
  const a = formats(start);
  if (end === undefined) {
    const special = {0:'Midnight at the start of the day',720:'Noon',1440:'Midnight at the end of the day'};
    return { ...a, note: special[start] ?? '' };
  }
  if (start === 1440) return { error: 'Start a shift at 0000. Use 2400 only as an end time.' };
  const b = formats(end);
  const duration = end - start + (end < start ? 1440 : 0);
  const overnight = end < start || end === 1440;
  return {
    duration, start, end,
    regular: a.regular + ' – ' + b.regular,
    military: a.military + ' – ' + b.military,
    clock: a.clock + ' – ' + b.clock,
    note: (overnight ? 'Ends next day · ' : '') + Math.floor(duration / 60) + ' hr ' + duration % 60 + ' min',
  };
}

export function convertSchedule(value) {
  if (value.length > 8000) return { error: 'Use up to 8,000 characters at a time.' };
  const rows = value.split(/\r\n?|\n/).flatMap((line, index) =>
    line.trim() ? [{ line: index + 1, ...convertLine(line) }] : []);
  if (rows.length > 100) return { error: 'Split your list into groups of up to 100 lines.' };
  return { rows };
}

// Preserve the source row numbers so a skipped day cannot move another shift.
export function cardText(rows) {
  if (!rows.length || rows.at(-1).line > 14 ||
      rows.some(row => !(row.duration > 0 && row.duration < 1440))) return '';
  const days = Array(rows.at(-1).line).fill('off');
  for (const row of rows) {
    days[row.line - 1] = formats(row.start).military + '\t' + formats(row.end).military;
  }
  return days.join('\n');
}

export function plainText(rows) {
  return rows.map(r => [r.military, r.clock, r.regular, r.note].filter(Boolean).join('\t')).join('\n');
}
