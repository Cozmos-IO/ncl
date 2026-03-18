import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerComments(program, globalOpts) {
  const comments = program.command('comments').description('Notion comments');

  comments.command('list')
    .description('List comments on a block or page')
    .requiredOption('--block-id <blockId>', 'Block or page ID')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const notion = getClient();
        const result = await paginate(
          (cursor) => notion.comments.list({
            block_id: opts.blockId, start_cursor: cursor, page_size: 100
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

  comments.command('get')
    .description('Get a comment by ID')
    .requiredOption('--id <commentId>', 'Comment ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const comment = await getClient().comments.retrieve({ comment_id: opts.id });
        formatOutput(comment, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  comments.command('create')
    .description('Create a comment')
    .requiredOption('--json <json>', 'JSON body: { parent: { page_id }, rich_text: [...] }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'comments.create', body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const comment = await getClient().comments.create(body);
        formatOutput(comment, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
