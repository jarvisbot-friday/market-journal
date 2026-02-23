import { loadPositions, savePositions, generateId } from './store.js';
import { c, statusColor, pnlColor, formatCurrency, formatPercent, formatDate, pad, divider, header } from './format.js';
import { createInterface } from 'readline';

function prompt(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, answer => { rl.close(); resolve(answer.trim()); }));
}

// ─── ADD ───────────────────────────────────────────────────────────────────────

async function addPosition() {
  console.log(header('📝 New Position'));

  const market = await prompt(`  ${c.bold}Market question:${c.reset} `);
  if (!market) { console.log('  Cancelled.'); return; }

  const platform = await prompt(`  ${c.dim}Platform (polymarket/kalshi/metaculus/other) [polymarket]:${c.reset} `) || 'polymarket';
  const side = await prompt(`  ${c.bold}Your position (YES/NO):${c.reset} `);
  if (!side || !['yes', 'no', 'YES', 'NO', 'y', 'n'].includes(side.toLowerCase())) {
    console.log('  Must be YES or NO. Cancelled.'); return;
  }

  const priceStr = await prompt(`  ${c.bold}Entry price (0.01-0.99):${c.reset} `);
  const price = parseFloat(priceStr);
  if (isNaN(price) || price < 0.01 || price > 0.99) {
    console.log('  Invalid price. Cancelled.'); return;
  }

  const sharesStr = await prompt(`  ${c.bold}Number of shares:${c.reset} `);
  const shares = parseFloat(sharesStr);
  if (isNaN(shares) || shares <= 0) {
    console.log('  Invalid share count. Cancelled.'); return;
  }

  const thesis = await prompt(`  ${c.cyan}Your thesis (why this bet?):${c.reset} `);
  const confidence = await prompt(`  ${c.dim}Confidence level (1-10) [5]:${c.reset} `) || '5';
  const tags = await prompt(`  ${c.dim}Tags (comma-separated):${c.reset} `);
  const url = await prompt(`  ${c.dim}Market URL (optional):${c.reset} `);

  const position = {
    id: generateId(),
    market,
    platform: platform.toLowerCase(),
    side: side.toUpperCase().startsWith('Y') ? 'YES' : 'NO',
    entryPrice: price,
    shares,
    cost: +(price * shares).toFixed(2),
    thesis: thesis || null,
    confidence: parseInt(confidence) || 5,
    tags: tags ? tags.split(',').map(t => t.trim().toLowerCase()) : [],
    url: url || null,
    status: 'open',
    createdAt: new Date().toISOString(),
    resolvedAt: null,
    exitPrice: null,
    pnl: null,
    notes: [],
  };

  const positions = loadPositions();
  positions.push(position);
  savePositions(positions);

  console.log(`\n  ${c.green}✓ Position logged!${c.reset}`);
  console.log(`  ${c.dim}Cost: $${position.cost.toFixed(2)} | Max payout: $${(shares * 1).toFixed(2)} | Potential: ${formatCurrency(shares - position.cost)}${c.reset}`);
  console.log();
}

// ─── LIST ──────────────────────────────────────────────────────────────────────

function listPositions(filter = 'all') {
  const positions = loadPositions();
  const filtered = filter === 'all' ? positions : positions.filter(p => p.status === filter);

  if (filtered.length === 0) {
    console.log(`\n  ${c.dim}No ${filter === 'all' ? '' : filter + ' '}positions found. Use 'mj add' to log one.${c.reset}\n`);
    return;
  }

  const statusLabel = filter === 'all' ? 'All Positions' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Positions`;
  console.log(header(`📊 ${statusLabel} (${filtered.length})`));

  for (const p of filtered) {
    const sc = statusColor(p.status);
    const sideEmoji = p.side === 'YES' ? '🟢' : '🔴';
    const statusBadge = `${sc}[${p.status.toUpperCase()}]${c.reset}`;
    const conf = '●'.repeat(p.confidence) + '○'.repeat(10 - p.confidence);

    console.log(`\n  ${c.bold}${p.market}${c.reset}`);
    console.log(`  ${sideEmoji} ${p.side} @ ${c.bold}${p.entryPrice.toFixed(2)}${c.reset} × ${p.shares} shares  ${statusBadge}  ${c.dim}${p.platform}${c.reset}`);
    console.log(`  ${c.dim}Cost: $${p.cost.toFixed(2)}${c.reset}  ${c.dim}Confidence: ${c.yellow}${conf}${c.reset}`);

    if (p.thesis) {
      console.log(`  ${c.cyan}Thesis: ${p.thesis}${c.reset}`);
    }

    if (p.pnl !== null) {
      const pc = pnlColor(p.pnl);
      console.log(`  ${pc}P&L: ${formatCurrency(p.pnl)} (${formatPercent(p.pnl / p.cost)})${c.reset}`);
    }

    if (p.tags.length > 0) {
      console.log(`  ${c.magenta}#${p.tags.join(' #')}${c.reset}`);
    }

    if (p.notes.length > 0) {
      const latest = p.notes[p.notes.length - 1];
      console.log(`  ${c.dim}Latest note (${formatDate(latest.date)}): ${latest.text}${c.reset}`);
    }

    console.log(`  ${c.dim}ID: ${p.id} | Opened: ${formatDate(p.createdAt)}${p.resolvedAt ? ' | Resolved: ' + formatDate(p.resolvedAt) : ''}${c.reset}`);
  }

  console.log('\n' + divider());

  // Summary stats
  const open = positions.filter(p => p.status === 'open');
  const resolved = positions.filter(p => ['won', 'lost', 'closed'].includes(p.status));
  const totalCost = open.reduce((s, p) => s + p.cost, 0);
  const totalPnl = resolved.reduce((s, p) => s + (p.pnl || 0), 0);
  const wins = positions.filter(p => p.status === 'won').length;
  const losses = positions.filter(p => p.status === 'lost').length;
  const winRate = (wins + losses) > 0 ? wins / (wins + losses) : 0;

  console.log(`  ${c.bold}Summary:${c.reset} ${open.length} open ($${totalCost.toFixed(2)} deployed) | ${resolved.length} resolved | ${pnlColor(totalPnl)}P&L: ${formatCurrency(totalPnl)}${c.reset}`);
  if (wins + losses > 0) {
    console.log(`  ${c.bold}Win rate:${c.reset} ${(winRate * 100).toFixed(0)}% (${wins}W / ${losses}L)`);
  }
  console.log();
}

// ─── RESOLVE ───────────────────────────────────────────────────────────────────

async function resolvePosition() {
  const positions = loadPositions();
  const open = positions.filter(p => p.status === 'open');

  if (open.length === 0) {
    console.log(`\n  ${c.dim}No open positions to resolve.${c.reset}\n`);
    return;
  }

  console.log(header('🏁 Resolve Position'));
  open.forEach((p, i) => {
    console.log(`  ${c.bold}${i + 1}.${c.reset} ${p.market} (${p.side} @ ${p.entryPrice})`);
  });

  const choice = await prompt(`\n  ${c.bold}Which position? (number):${c.reset} `);
  const idx = parseInt(choice) - 1;
  if (isNaN(idx) || idx < 0 || idx >= open.length) {
    console.log('  Invalid choice. Cancelled.'); return;
  }

  const pos = open[idx];
  const outcome = await prompt(`  ${c.bold}Outcome (won/lost/closed):${c.reset} `);
  if (!['won', 'lost', 'closed'].includes(outcome.toLowerCase())) {
    console.log('  Must be won, lost, or closed. Cancelled.'); return;
  }

  let exitPrice;
  if (outcome.toLowerCase() === 'won') {
    exitPrice = 1.0;
  } else if (outcome.toLowerCase() === 'lost') {
    exitPrice = 0.0;
  } else {
    const ep = await prompt(`  ${c.bold}Exit price (0.00-1.00):${c.reset} `);
    exitPrice = parseFloat(ep);
    if (isNaN(exitPrice)) { console.log('  Invalid price. Cancelled.'); return; }
  }

  // For NO positions, payout logic is inverted
  let pnl;
  if (pos.side === 'YES') {
    pnl = +((exitPrice * pos.shares) - pos.cost).toFixed(2);
  } else {
    // NO shares pay out (1 - exitPrice) per share
    pnl = +(((1 - exitPrice) * pos.shares) - pos.cost).toFixed(2);
  }

  const reflection = await prompt(`  ${c.cyan}Post-mortem (what did you learn?):${c.reset} `);

  // Update position in the main array
  const fullIdx = positions.findIndex(p => p.id === pos.id);
  positions[fullIdx].status = outcome.toLowerCase();
  positions[fullIdx].exitPrice = exitPrice;
  positions[fullIdx].pnl = pnl;
  positions[fullIdx].resolvedAt = new Date().toISOString();
  if (reflection) {
    positions[fullIdx].notes.push({ date: new Date().toISOString(), text: `[Post-mortem] ${reflection}` });
  }

  savePositions(positions);

  const pc = pnlColor(pnl);
  console.log(`\n  ${statusColor(outcome.toLowerCase())}✓ Marked as ${outcome.toUpperCase()}${c.reset}`);
  console.log(`  ${pc}P&L: ${formatCurrency(pnl)} (${formatPercent(pnl / pos.cost)})${c.reset}\n`);
}

// ─── NOTE ──────────────────────────────────────────────────────────────────────

async function addNote() {
  const positions = loadPositions();
  const open = positions.filter(p => p.status === 'open');

  if (open.length === 0) {
    console.log(`\n  ${c.dim}No open positions to annotate.${c.reset}\n`);
    return;
  }

  console.log(header('📌 Add Note'));
  open.forEach((p, i) => {
    console.log(`  ${c.bold}${i + 1}.${c.reset} ${p.market}`);
  });

  const choice = await prompt(`\n  ${c.bold}Which position? (number):${c.reset} `);
  const idx = parseInt(choice) - 1;
  if (isNaN(idx) || idx < 0 || idx >= open.length) {
    console.log('  Invalid choice.'); return;
  }

  const note = await prompt(`  ${c.bold}Note:${c.reset} `);
  if (!note) { console.log('  Cancelled.'); return; }

  const pos = open[idx];
  const fullIdx = positions.findIndex(p => p.id === pos.id);
  positions[fullIdx].notes.push({ date: new Date().toISOString(), text: note });
  savePositions(positions);

  console.log(`  ${c.green}✓ Note added.${c.reset}\n`);
}

// ─── STATS ─────────────────────────────────────────────────────────────────────

function showStats() {
  const positions = loadPositions();

  if (positions.length === 0) {
    console.log(`\n  ${c.dim}No data yet. Start logging positions with 'mj add'.${c.reset}\n`);
    return;
  }

  console.log(header('📈 Performance Stats'));

  const resolved = positions.filter(p => ['won', 'lost', 'closed'].includes(p.status));
  const open = positions.filter(p => p.status === 'open');
  const wins = positions.filter(p => p.status === 'won');
  const losses = positions.filter(p => p.status === 'lost');
  const totalPnl = resolved.reduce((s, p) => s + (p.pnl || 0), 0);
  const totalCost = resolved.reduce((s, p) => s + p.cost, 0);
  const openCost = open.reduce((s, p) => s + p.cost, 0);

  console.log(`  ${c.bold}Total positions:${c.reset} ${positions.length}`);
  console.log(`  ${c.bold}Open:${c.reset} ${open.length} ($${openCost.toFixed(2)} deployed)`);
  console.log(`  ${c.bold}Resolved:${c.reset} ${resolved.length}`);
  console.log(`  ${c.bold}Win/Loss:${c.reset} ${wins.length}W / ${losses.length}L`);

  if (wins.length + losses.length > 0) {
    const winRate = wins.length / (wins.length + losses.length);
    console.log(`  ${c.bold}Win rate:${c.reset} ${(winRate * 100).toFixed(1)}%`);
  }

  console.log(`  ${c.bold}Total P&L:${c.reset} ${pnlColor(totalPnl)}${formatCurrency(totalPnl)}${c.reset}`);
  if (totalCost > 0) {
    console.log(`  ${c.bold}ROI:${c.reset} ${pnlColor(totalPnl / totalCost)}${formatPercent(totalPnl / totalCost)}${c.reset}`);
  }

  // Platform breakdown
  const platforms = [...new Set(positions.map(p => p.platform))];
  if (platforms.length > 1) {
    console.log(`\n  ${c.bold}By Platform:${c.reset}`);
    for (const plat of platforms) {
      const pp = positions.filter(p => p.platform === plat);
      const pWins = pp.filter(p => p.status === 'won').length;
      const pLosses = pp.filter(p => p.status === 'lost').length;
      const pPnl = pp.filter(p => p.pnl !== null).reduce((s, p) => s + p.pnl, 0);
      console.log(`    ${c.cyan}${plat}:${c.reset} ${pp.length} positions, ${pWins}W/${pLosses}L, ${pnlColor(pPnl)}${formatCurrency(pPnl)}${c.reset}`);
    }
  }

  // Tag breakdown
  const allTags = positions.flatMap(p => p.tags);
  const uniqueTags = [...new Set(allTags)];
  if (uniqueTags.length > 0) {
    console.log(`\n  ${c.bold}By Tag:${c.reset}`);
    for (const tag of uniqueTags) {
      const tp = positions.filter(p => p.tags.includes(tag));
      const tWins = tp.filter(p => p.status === 'won').length;
      const tLosses = tp.filter(p => p.status === 'lost').length;
      const tPnl = tp.filter(p => p.pnl !== null).reduce((s, p) => s + p.pnl, 0);
      console.log(`    ${c.magenta}#${tag}:${c.reset} ${tp.length} positions, ${tWins}W/${tLosses}L, ${pnlColor(tPnl)}${formatCurrency(tPnl)}${c.reset}`);
    }
  }

  // Confidence calibration
  const confBuckets = {};
  for (const p of resolved) {
    const bucket = p.confidence;
    if (!confBuckets[bucket]) confBuckets[bucket] = { total: 0, wins: 0 };
    confBuckets[bucket].total++;
    if (p.status === 'won') confBuckets[bucket].wins++;
  }

  if (Object.keys(confBuckets).length > 0) {
    console.log(`\n  ${c.bold}Confidence Calibration:${c.reset}`);
    for (const [conf, data] of Object.entries(confBuckets).sort((a, b) => a[0] - b[0])) {
      const actual = data.total > 0 ? (data.wins / data.total * 100).toFixed(0) : '—';
      const expected = conf * 10;
      const bar = '█'.repeat(Math.round(data.wins / data.total * 10)) + '░'.repeat(10 - Math.round(data.wins / data.total * 10));
      console.log(`    ${c.dim}Conf ${conf}/10 →${c.reset} ${bar} ${actual}% actual (expected ~${expected}%) [n=${data.total}]`);
    }
    console.log(`  ${c.dim}↑ If actual consistently > expected, you're underconfident. If < expected, overconfident.${c.reset}`);
  }

  console.log();
}

// ─── EXPORT ────────────────────────────────────────────────────────────────────

function exportMarkdown() {
  const positions = loadPositions();
  if (positions.length === 0) {
    console.log(`\n  ${c.dim}Nothing to export.${c.reset}\n`);
    return;
  }

  const lines = ['# Market Journal Export', `*Generated: ${new Date().toISOString()}*`, ''];

  const open = positions.filter(p => p.status === 'open');
  const resolved = positions.filter(p => p.status !== 'open');

  if (open.length > 0) {
    lines.push('## Open Positions', '');
    for (const p of open) {
      lines.push(`### ${p.market}`);
      lines.push(`- **Side:** ${p.side} @ ${p.entryPrice} × ${p.shares} shares ($${p.cost.toFixed(2)})`);
      lines.push(`- **Platform:** ${p.platform}`);
      lines.push(`- **Confidence:** ${p.confidence}/10`);
      if (p.thesis) lines.push(`- **Thesis:** ${p.thesis}`);
      if (p.tags.length) lines.push(`- **Tags:** ${p.tags.map(t => `#${t}`).join(' ')}`);
      if (p.url) lines.push(`- **URL:** ${p.url}`);
      lines.push(`- **Opened:** ${formatDate(p.createdAt)}`);
      if (p.notes.length) {
        lines.push('- **Notes:**');
        for (const n of p.notes) lines.push(`  - ${formatDate(n.date)}: ${n.text}`);
      }
      lines.push('');
    }
  }

  if (resolved.length > 0) {
    lines.push('## Resolved Positions', '');
    for (const p of resolved) {
      const emoji = p.status === 'won' ? '✅' : p.status === 'lost' ? '❌' : '🔶';
      lines.push(`### ${emoji} ${p.market}`);
      lines.push(`- **Outcome:** ${p.status.toUpperCase()} | P&L: ${formatCurrency(p.pnl || 0)}`);
      lines.push(`- **Side:** ${p.side} @ ${p.entryPrice} → ${p.exitPrice}`);
      lines.push(`- **Platform:** ${p.platform}`);
      if (p.thesis) lines.push(`- **Thesis:** ${p.thesis}`);
      if (p.notes.length) {
        lines.push('- **Notes:**');
        for (const n of p.notes) lines.push(`  - ${formatDate(n.date)}: ${n.text}`);
      }
      lines.push('');
    }
  }

  const md = lines.join('\n');
  console.log(md);
}

export { addPosition, listPositions, resolvePosition, addNote, showStats, exportMarkdown };
