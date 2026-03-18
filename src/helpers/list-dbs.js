import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';

export function registerListDbsHelper(program, globalOpts) {
  program.command('+list-dbs')
    .description('List all databases in workspace (simplified)')
    .action(async () => {
      try {
        const notion = getClient();
        let allDbs = [];
        let cursor = undefined;
        let hasMore = true;

        while (hasMore) {
          await rateLimit();
          const resp = await notion.search({
            filter: { property: 'object', value: 'data_source' },
            start_cursor: cursor,
            page_size: 100
          });
          allDbs = allDbs.concat(resp.results);
          hasMore = resp.has_more;
          cursor = resp.next_cursor;
        }

        const databases = allDbs.map(db => ({
          id: db.id,
          title: db.title?.[0]?.plain_text || 'Untitled',
          url: db.url,
          archived: db.archived || false,
          last_edited: db.last_edited_time
        }));

        formatOutput({ databases, count: databases.length }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
