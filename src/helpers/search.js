import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';

export function registerSearchHelper(program, globalOpts) {
  program.command('+search')
    .description('Quick search for pages or databases')
    .requiredOption('--query <text>', 'Search query')
    .option('--type <type>', 'Filter: page or database')
    .action(async (opts) => {
      try {
        const notion = getClient();
        const params = { query: opts.query, page_size: 100 };
        if (opts.type) {
          const typeValue = opts.type === 'database' ? 'data_source' : opts.type;
          params.filter = { property: 'object', value: typeValue };
        }

        let allResults = [];
        let cursor = undefined;
        let hasMore = true;

        while (hasMore) {
          await rateLimit();
          const resp = await notion.search({ ...params, start_cursor: cursor });
          allResults = allResults.concat(resp.results);
          hasMore = resp.has_more;
          cursor = resp.next_cursor;
        }

        // Simplify output for quick consumption
        const results = allResults.map(item => ({
          id: item.id,
          type: item.object,
          title: extractTitle(item),
          url: item.url,
          last_edited: item.last_edited_time
        }));

        formatOutput({ results, count: results.length }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}

function extractTitle(item) {
  if (item.object === 'database') {
    return item.title?.[0]?.plain_text || 'Untitled';
  }
  const props = item.properties || {};
  const titleProp = props.title || props.Title || props.Name;
  if (titleProp?.title) {
    return titleProp.title.map(t => t.plain_text).join('') || 'Untitled';
  }
  return 'Untitled';
}
