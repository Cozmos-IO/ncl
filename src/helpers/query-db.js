import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';

export function registerQueryDbHelper(program, globalOpts) {
  program.command('+query-db')
    .description('Quick database query with optional filter/sort')
    .argument('<dbId>', 'Database ID')
    .option('--filter <json>', 'Filter object (JSON)')
    .option('--sort <json>', 'Sort array (JSON)')
    .option('--limit <n>', 'Max results', '100')
    .action(async (dbId, opts) => {
      try {
        const notion = getClient();
        const filter = opts.filter ? JSON.parse(opts.filter) : undefined;
        const sorts = opts.sort ? JSON.parse(opts.sort) : undefined;
        const limit = parseInt(opts.limit);

        let allResults = [];
        let cursor = undefined;
        let hasMore = true;

        while (hasMore && allResults.length < limit) {
          await rateLimit();
          const resp = await notion.databases.query({
            database_id: dbId,
            filter, sorts,
            start_cursor: cursor,
            page_size: Math.min(100, limit - allResults.length)
          });
          allResults = allResults.concat(resp.results);
          hasMore = resp.has_more;
          cursor = resp.next_cursor;
        }

        allResults = allResults.slice(0, limit);
        formatOutput({ results: allResults, count: allResults.length }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
