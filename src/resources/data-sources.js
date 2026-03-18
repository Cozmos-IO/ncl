import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerDataSources(program, globalOpts) {
  const ds = program.command('data-sources').alias('ds').description('Notion data sources');

  ds.command('create')
    .description('Create a data source')
    .requiredOption('--json <json>', 'JSON body: { parent, properties, title?, icon? }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'POST data_sources', body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const result = await getClient().request({
          path: 'data_sources',
          method: 'post',
          body
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  ds.command('get')
    .description('Retrieve a data source by ID')
    .requiredOption('--id <dataSourceId>', 'Data source ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const result = await getClient().request({
          path: `data_sources/${opts.id}`,
          method: 'get'
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  ds.command('update')
    .description('Update a data source')
    .requiredOption('--id <dataSourceId>', 'Data source ID')
    .requiredOption('--json <json>', 'JSON body: { title?, properties?, in_trash?, parent? }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'PATCH data_sources/:id', id: opts.id, body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const result = await getClient().request({
          path: `data_sources/${opts.id}`,
          method: 'patch',
          body
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  ds.command('query')
    .description('Query a data source')
    .requiredOption('--id <dataSourceId>', 'Data source ID')
    .option('--json <json>', 'JSON body: { filter?, sorts?, page_size? }')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const body = opts.json ? JSON.parse(opts.json) : {};

        const result = await paginate(
          (cursor) => getClient().request({
            path: `data_sources/${opts.id}/query`,
            method: 'post',
            body: { ...body, start_cursor: cursor || undefined }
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

  ds.command('templates')
    .description('List data source templates')
    .requiredOption('--id <dataSourceId>', 'Data source ID')
    .option('--name <filter>', 'Filter templates by name (case-insensitive)')
    .option('--page-size <n>', 'Results per page (1-100)')
    .action(async (opts) => {
      try {
        const query = {};
        if (opts.name) query.name = opts.name;
        if (opts.pageSize) query.page_size = parseInt(opts.pageSize);
        const qs = Object.entries(query).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
        await rateLimit();
        const result = await getClient().request({
          path: `data_sources/${opts.id}/templates${qs ? '?' + qs : ''}`,
          method: 'get'
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
