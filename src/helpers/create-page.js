import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { markdownToBlocks } from '../utils/markdown-to-blocks.js';

export function registerCreatePageHelper(program, globalOpts) {
  program.command('+create-page')
    .description('Quick page creation with markdown body')
    .requiredOption('--parent <id>', 'Parent page or database ID')
    .requiredOption('--title <text>', 'Page title')
    .option('--body <markdown>', 'Page body as markdown')
    .option('--db', 'Parent is a database (not a page)')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const parent = opts.db
          ? { database_id: opts.parent }
          : { page_id: opts.parent };

        const properties = opts.db
          ? { Name: { title: [{ type: 'text', text: { content: opts.title } }] } }
          : { title: [{ type: 'text', text: { content: opts.title } }] };

        const children = opts.body ? markdownToBlocks(opts.body) : [];

        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, parent, properties, children }, globalOpts().format);
          return;
        }

        const notion = getClient();
        await rateLimit();
        const page = await notion.pages.create({ parent, properties });

        // Append content blocks in chunks of 100
        if (children.length > 0) {
          for (let i = 0; i < children.length; i += 100) {
            await rateLimit();
            await notion.blocks.children.append({
              block_id: page.id,
              children: children.slice(i, i + 100)
            });
          }
        }

        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
