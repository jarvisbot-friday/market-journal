#!/usr/bin/env node

import { addPosition, listPositions, resolvePosition, addNote, showStats, exportMarkdown } from '../lib/commands.js';

const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
};

const HELP = `
${c.bold}${c.white}  Market Journal${c.reset} ${c.dim}— prediction market trade journal${c.reset}

${c.bold}  Usage:${c.reset} mj <command>

${c.bold}  Commands:${c.reset}
    ${c.cyan}add${c.reset}        Log a new position (interactive)
    ${c.cyan}list${c.reset}       Show all positions
    ${c.cyan}open${c.reset}       Show open positions only
    ${c.cyan}resolved${c.reset}   Show resolved positions only
    ${c.cyan}resolve${c.reset}    Resolve an open position (won/lost/closed)
    ${c.cyan}note${c.reset}       Add a note to an open position
    ${c.cyan}stats${c.reset}      Performance analytics & calibration
    ${c.cyan}export${c.reset}     Export journal as markdown
    ${c.cyan}help${c.reset}       Show this help message

${c.bold}  Examples:${c.reset}
    ${c.dim}$ mj add${c.reset}         ${c.dim}# log a new prediction market position${c.reset}
    ${c.dim}$ mj list${c.reset}        ${c.dim}# see everything${c.reset}
    ${c.dim}$ mj stats${c.reset}       ${c.dim}# check your win rate & calibration${c.reset}
    ${c.dim}$ mj resolve${c.reset}     ${c.dim}# mark a position as won/lost${c.reset}
    ${c.dim}$ mj export > journal.md${c.reset}  ${c.dim}# export to markdown file${c.reset}

${c.dim}  Data stored locally in ./data/positions.json${c.reset}
`;

const [,, cmd] = process.argv;

switch (cmd) {
  case 'add':
    await addPosition();
    break;
  case 'list':
  case 'ls':
    listPositions('all');
    break;
  case 'open':
    listPositions('open');
    break;
  case 'resolved':
  case 'done':
    listPositions('won');
    listPositions('lost');
    listPositions('closed');
    break;
  case 'resolve':
    await resolvePosition();
    break;
  case 'note':
    await addNote();
    break;
  case 'stats':
    await showStats();
    break;
  case 'export':
    exportMarkdown();
    break;
  case 'help':
  case '--help':
  case '-h':
  case undefined:
    console.log(HELP);
    break;
  default:
    console.log(`\n  ${c.yellow}Unknown command: ${cmd}${c.reset}`);
    console.log(HELP);
    process.exit(1);
}
