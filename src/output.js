export function formatOutput(data, format = 'json') {
  switch (format) {
    case 'json':
      console.log(JSON.stringify(data, null, 2));
      break;
    case 'table':
      if (Array.isArray(data)) {
        console.table(data);
      } else if (data.results && Array.isArray(data.results)) {
        console.table(data.results);
      } else {
        console.log(JSON.stringify(data, null, 2));
      }
      break;
    case 'yaml':
      console.log(toYaml(data));
      break;
    case 'csv':
      console.log(toCsv(data));
      break;
    default:
      console.log(JSON.stringify(data, null, 2));
  }
}

// NDJSON: one JSON object per line (for pagination streaming)
export function outputNdjson(item) {
  console.log(JSON.stringify(item));
}

export function errorOut(message, details = null) {
  console.error(JSON.stringify({ error: message, details }));
  process.exit(1);
}

function toYaml(obj, indent = 0) {
  const prefix = '  '.repeat(indent);
  if (obj === null || obj === undefined) return `${prefix}null`;
  if (typeof obj === 'string') return `${prefix}${obj}`;
  if (typeof obj === 'number' || typeof obj === 'boolean') return `${prefix}${obj}`;
  if (Array.isArray(obj)) {
    return obj.map(item => {
      if (typeof item === 'object' && item !== null) {
        const inner = toYaml(item, indent + 1).trimStart();
        return `${prefix}- ${inner}`;
      }
      return `${prefix}- ${item}`;
    }).join('\n');
  }
  return Object.entries(obj).map(([key, val]) => {
    if (typeof val === 'object' && val !== null) {
      return `${prefix}${key}:\n${toYaml(val, indent + 1)}`;
    }
    return `${prefix}${key}: ${val}`;
  }).join('\n');
}

function toCsv(data) {
  const rows = Array.isArray(data) ? data : (data.results || [data]);
  if (rows.length === 0) return '';
  const keys = Object.keys(rows[0]);
  const header = keys.join(',');
  const lines = rows.map(row =>
    keys.map(k => {
      const v = row[k];
      const s = typeof v === 'object' ? JSON.stringify(v) : String(v ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(',')
  );
  return [header, ...lines].join('\n');
}
