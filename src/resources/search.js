import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerSearch(program, globalOpts) {
  const search = program.command('search').description('Search Notion');

  search
    .requiredOption('--json <json>', 'JSON body: { query, filter?, sort? }')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        const notion = getClient();

        const result = await paginate(
          (cursor) => notion.search({
            ...body,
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
