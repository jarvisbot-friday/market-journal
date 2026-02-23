// Terminal formatting utilities — clean dark-mode friendly output

const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
};

function statusColor(status) {
  switch (status) {
    case 'open': return c.cyan;
    case 'won': return c.green;
    case 'lost': return c.red;
    case 'closed': return c.yellow;
    default: return c.white;
  }
}

function pnlColor(val) {
  if (val > 0) return c.green;
  if (val < 0) return c.red;
  return c.dim;
}

function formatCurrency(val) {
  const sign = val >= 0 ? '+' : '';
  return `${sign}$${val.toFixed(2)}`;
}

function formatPercent(val) {
  const sign = val >= 0 ? '+' : '';
  return `${sign}${(val * 100).toFixed(1)}%`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function pad(str, len, align = 'left') {
  const s = String(str);
  if (align === 'right') return s.padStart(len);
  return s.padEnd(len);
}

function divider(len = 80) {
  return c.dim + '─'.repeat(len) + c.reset;
}

function header(text) {
  return `\n${c.bold}${c.white}  ${text}${c.reset}\n${divider()}`;
}

export { c, statusColor, pnlColor, formatCurrency, formatPercent, formatDate, pad, divider, header };
