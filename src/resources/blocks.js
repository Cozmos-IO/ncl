import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerBlocks(program, globalOpts) {
  const blocks = program.command('blocks').description('Notion blocks');

  blocks.command('get')
    .description('Retrieve a block by ID')
    .requiredOption('--id <blockId>', 'Block ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const block = await getClient().blocks.retrieve({ block_id: opts.id });
        formatOutput(block, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  blocks.command('update')
    .description('Update a block')
    .requiredOption('--id <blockId>', 'Block ID')
    .requiredOption('--json <json>', 'JSON body with block updates')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'blocks.update', block_id: opts.id, body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const block = await getClient().blocks.update({ block_id: opts.id, ...body });
        formatOutput(block, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  blocks.command('delete')
    .description('Delete a block')
    .requiredOption('--id <blockId>', 'Block ID')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'blocks.delete', block_id: opts.id }, globalOpts().format);
          return;
        }
        await rateLimit();
        const block = await getClient().blocks.delete({ block_id: opts.id });
        formatOutput(block, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  blocks.command('list-children')
    .description('List child blocks')
    .requiredOption('--id <blockId>', 'Block ID')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const notion = getClient();
        const result = await paginate(
          (cursor) => notion.blocks.children.list({
            block_id: opts.id, start_cursor: cursor, page_size: 100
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

  blocks.command('append-children')
    .description('Append child blocks')
    .requiredOption('--id <blockId>', 'Block ID')
    .requiredOption('--json <json>', 'JSON body: { children: [...] }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'blocks.children.append', block_id: opts.id, body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const result = await getClient().blocks.children.append({
          block_id: opts.id, children: body.children
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
