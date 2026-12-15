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

// Up to 500 rows with five whole digits and six decimal places fit in safe integers.
function microHours(value) {
  const parts = /^(\d{1,5})(?:\.(\d{1,6}))?$|^\.(\d{1,6})$/.exec(value);
  if (!parts) return null;
  return Number(parts[1] || 0) * 1e6 + Number((parts[2] || parts[3] || '').padEnd(6, '0'));
}

function nearestMinute(micro) {
  return Math.round(micro * 60 / 1e6);
}

function duration(value) {
  const match = /^(\d{1,5}):([0-5]\d)(?::([0-5]\d))?$/.exec(value);
  return match ? Number(match[1])*3600 + Number(match[2])*60 + Number(match[3] || 0) : null;
}

export function convertColumn(text, format, places) {
  if (!['minutes','duration','decimal','check'].includes(format) || ![2,3,4,6].includes(places)) throw new RangeError('Invalid format');
  const rows = text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n');
  if (rows.length > 500) return {error:'Use 500 rows or fewer.'};
  let seconds = 0, rounded = 0, count = 0, micro = 0;
  const output = [], differences = [];
  for (const [index,raw] of rows.entries()) {
    const row = index + 1;
    const cells = raw.split('\t').map(v=>v.trim());
    if (cells.length > (format==='check' ? 2 : 1)) {
      return {error:'Check row '+row+'. '+(format==='check' ? 'Paste two columns only.' : 'Paste just one column.')};
    }
    if (cells.every(v=>!v)) {
      output.push('');
      continue;
    }
    const [value,entered=''] = cells;
    if (format === 'decimal') {
      const amount = microHours(value);
      if (amount===null) return {error:'Use decimal hours on row '+row+', like 7.5.'};
      const mins = nearestMinute(amount);
      micro += amount;
      rounded += mins;
      output.push(elapsed(mins*60));
    } else {
      let n;
      if (format === 'minutes') {
        if (!/^\d{1,6}$/.test(value)) return {error:'Use whole minutes on row '+row+', from 0 to 999999.'};
        n = Number(value)*60;
      } else {
        n = duration(value);
        if (n===null) return {error:'Use H:MM or H:MM:SS on row '+row+', like 7:05 or 7:05:30.'};
      }
      const line = units(n,places);
      if (format === 'check') {
        const amount = microHours(entered);
        if (amount===null) return {error:'Row '+row+' needs decimal hours in column two. Copy both cells together, like 7:30 and 7.50.'};
        if (Math.round(amount / 10**(6-places)) !== line) {
          differences.push({row, time:value, entered, expected:fixed(line,places)});
        }
      }
      seconds += n;
      rounded += line;
      output.push(fixed(line,places));
    }
    count++;
  }
  if (!count) return {error:format==='check'?'Paste the time and decimal columns together.':'Paste a column or enter one value per row.'};
  const column = output.join('\n');
  if (format==='decimal') {
    return {column,count,total:elapsed(nearestMinute(micro)*60),separate:elapsed(rounded*60)};
  }
  return {
    column, count, elapsed:elapsed(seconds),
    total:decimalHours(seconds,places), separate:fixed(rounded,places),
    ...(format==='check' ? {differences} : {})
  };
}
