import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerDatabases(program, globalOpts) {
  const dbs = program.command('databases').alias('db').description('Notion databases');

  dbs.command('get')
    .description('Retrieve a database by ID')
    .requiredOption('--id <dbId>', 'Database ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const db = await getClient().databases.retrieve({ database_id: opts.id });
        formatOutput(db, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  dbs.command('create')
    .description('Create a new database')
    .requiredOption('--json <json>', 'JSON body: { parent, title, properties }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'databases.create', body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const db = await getClient().databases.create(body);
        formatOutput(db, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  dbs.command('update')
    .description('Update a database')
    .requiredOption('--id <dbId>', 'Database ID')
    .requiredOption('--json <json>', 'JSON body: { title?, properties? }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'databases.update', database_id: opts.id, body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const db = await getClient().databases.update({ database_id: opts.id, ...body });
        formatOutput(db, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  dbs.command('query')
    .description('Query a database')
    .requiredOption('--id <dbId>', 'Database ID')
    .option('--filter <json>', 'Filter object (JSON)')
    .option('--sort <json>', 'Sort array (JSON)')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const filter = opts.filter ? JSON.parse(opts.filter) : undefined;
        const sorts = opts.sort ? JSON.parse(opts.sort) : undefined;
        const notion = getClient();

        const result = await paginate(
          (cursor) => notion.databases.query({
            database_id: opts.id,
            filter, sorts,
            start_cursor: cursor,
            page_size: 100
          }),
          {
            pageAll: opts.pageAll || globalOpts().pageAll,
            pageLimit: parseInt(opts.pageLimit),
            pageDelay: parseInt(opts.pageDelay)
          }
        );

        if (!result._streamed) {
          formatOutput(result, globalOpts().format);
        }
      } catch (e) { errorOut(e.message); }
    });

  dbs.command('list')
    .description('List all databases in workspace')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const notion = getClient();

        const result = await paginate(
          (cursor) => notion.search({
            filter: { property: 'object', value: 'data_source' },
            start_cursor: cursor,
            page_size: 100
          }),
          {
            pageAll: opts.pageAll || globalOpts().pageAll,
            pageLimit: parseInt(opts.pageLimit),
            pageDelay: parseInt(opts.pageDelay)
          }
        );

        if (!result._streamed) {
          formatOutput(result, globalOpts().format);
        }
      } catch (e) { errorOut(e.message); }
    });
}
