import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerUsers(program, globalOpts) {
  const users = program.command('users').description('Notion users');

  users.command('list')
    .description('List all users')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const notion = getClient();
        const result = await paginate(
          (cursor) => notion.users.list({ start_cursor: cursor, page_size: 100 }),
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

  users.command('get')
    .description('Get a user by ID')
    .requiredOption('--id <userId>', 'User ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const user = await getClient().users.retrieve({ user_id: opts.id });
        formatOutput(user, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  users.command('me')
    .description('Get the bot user')
    .action(async () => {
      try {
        await rateLimit();
        const user = await getClient().users.me({});
        formatOutput(user, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
