#!/usr/bin/env node

import { Command } from 'commander';
import { registerPages } from '../src/resources/pages.js';
import { registerDatabases } from '../src/resources/databases.js';
import { registerBlocks } from '../src/resources/blocks.js';
import { registerSearch } from '../src/resources/search.js';
import { registerUsers } from '../src/resources/users.js';
import { registerComments } from '../src/resources/comments.js';
import { registerFileUploads } from '../src/resources/file-uploads.js';
import { registerDataSources } from '../src/resources/data-sources.js';
import { registerSearchHelper } from '../src/helpers/search.js';
import { registerCreatePageHelper } from '../src/helpers/create-page.js';
import { registerQueryDbHelper } from '../src/helpers/query-db.js';
import { registerListDbsHelper } from '../src/helpers/list-dbs.js';
import { registerHealthHelper } from '../src/helpers/health.js';

const program = new Command();

program
  .name('ncl')
  .description('Notion CLI for OpenClaw — structured access to the Notion API')
  .version('1.0.0')
  .option('--format <format>', 'Output format: json, table, yaml, csv', 'json')
  .option('--dry-run', 'Show what would be sent without calling API')
  .option('--page-all', 'Auto-paginate (NDJSON output)')
  .option('--page-limit <n>', 'Max pages when using --page-all', '10')
  .option('--page-delay <ms>', 'Delay between pages in ms', '334');

// Accessor for global options (resolved lazily so subcommands can read them)
const globalOpts = () => program.opts();

// Resource commands
registerPages(program, globalOpts);
registerDatabases(program, globalOpts);
registerBlocks(program, globalOpts);
registerSearch(program, globalOpts);
registerUsers(program, globalOpts);
registerComments(program, globalOpts);
registerFileUploads(program, globalOpts);
registerDataSources(program, globalOpts);

// Helper commands (+prefix)
registerSearchHelper(program, globalOpts);
registerCreatePageHelper(program, globalOpts);
registerQueryDbHelper(program, globalOpts);
registerListDbsHelper(program, globalOpts);
registerHealthHelper(program, globalOpts);

program.parse();
