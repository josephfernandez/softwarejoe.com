// Work in whole seconds and integer decimal units. A half unit rounds up.
function units(seconds, places) {
  // Split off whole hours before scaling, even for a large column total.
  return Math.floor(seconds / 3600) * 10 ** places +
    Math.round((seconds % 3600) * 10 ** places / 3600);
}

function fixed(value, places) {
  const digits = String(value).padStart(places + 1, '0');
  return digits.slice(0, -places) + '.' + digits.slice(-places);
}

export function elapsed(seconds) {
  const pad = n => String(n).padStart(2,'0');
  return Math.floor(seconds / 3600) + ':' + pad(Math.floor(seconds / 60) % 60)
    + (seconds % 60 ? ':' + pad(seconds % 60) : '');
}

export function decimalHours(seconds, places) {
  return fixed(units(seconds, places), places);
}

// Round after multiplying the time. Also show the effect of adding rounded entries.
export function repeatedTime(seconds, count, places) {
  if (!Number.isSafeInteger(seconds) || seconds < 0 || seconds > 99999*3600 + 999999*61 ||
      !Number.isInteger(count) || count < 1 || count > 9999 || ![2,3,4,6].includes(places)) {
    throw new RangeError('Invalid duration, repetition count or precision');
  }
  return {
    total: decimalHours(seconds * count, places),
    elapsed: elapsed(seconds * count),
    single: decimalHours(seconds, places),
    separate: fixed(units(seconds, places) * count, places)
  };
}

export function convertColumn(text, format, places) {
  if (!['minutes','duration'].includes(format) || ![2,3,4,6].includes(places)) throw new RangeError('Invalid format');
  // A spreadsheet normally terminates the selection with one newline.
  const rows = text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n');
  if (rows.length > 500) return {error:'Use 500 rows or fewer.'};
  let seconds = 0, rounded = 0, count = 0;
  const output = [];
  for (const [index,raw] of rows.entries()) {
    if (raw.includes('\t')) return {error:'Paste just one column. Check row '+(index+1)+'.'};
    const value = raw.trim();
    if (!value) {
      output.push('');
      continue;
    }
    let n;
    if (format === 'minutes') {
      if (!/^\d{1,6}$/.test(value)) return {error:'Use whole minutes on row '+(index+1)+', from 0 to 999999.'};
      n = Number(value)*60;
    } else {
      const match = /^(\d{1,5}):([0-5]\d)(?::([0-5]\d))?$/.exec(value);
      if (!match) return {error:'Use H:MM or H:MM:SS on row '+(index+1)+', like 7:05 or 7:05:30.'};
      n = Number(match[1])*3600 + Number(match[2])*60 + Number(match[3] || 0);
    }
    const line = units(n, places);
    seconds += n;
    rounded += line;
    output.push(fixed(line,places));
    count++;
  }
  if (!count) return {error:'Paste a column or enter one value per row.'};
  return {
    column:output.join('\n'), count, elapsed:elapsed(seconds),
    total:decimalHours(seconds,places), separate:fixed(rounded,places)
  };
}
