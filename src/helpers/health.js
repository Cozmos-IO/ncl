import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';

// Known databases — ported from health.js
const KNOWN_DATABASES = {
  'Brand Database': '2fca9fc26cb88121a128e3784c1f856e',
  'Creator Database': '2fca9fc26cb8817daf9dfd5b477ec9bd',
  'Content Ideas Hub': '2fca9fc26cb8816193e6f29db4cce390',
  'Outreach Pipeline': '2fea9fc26cb881a488b2df6d28b4f7b3',
  '2026 Crypto Conferences': '7f457b0a551f4861b4b23082251557a1'
};

const DASHBOARD_ID = '2fba9fc26cb8817cb0b7ec71c21d6226';

export function registerHealthHelper(program, globalOpts) {
  program.command('+health')
    .description('Check accessibility of all known databases')
    .action(async () => {
      try {
        const notion = getClient();
        const results = [];

        for (const [name, id] of Object.entries(KNOWN_DATABASES)) {
          try {
            await rateLimit();
            const db = await notion.databases.retrieve({ database_id: id });
            results.push({
              name, id, accessible: true,
              title: db.title?.[0]?.plain_text || name,
              archived: db.archived || false
            });
          } catch (error) {
            results.push({ name, id, accessible: false, error: error.message });
          }
        }

        // Check dashboard
        try {
          await rateLimit();
          const dashboard = await notion.pages.retrieve({ page_id: DASHBOARD_ID });
          results.push({
            name: 'Dashboard', id: DASHBOARD_ID, accessible: true,
            title: dashboard.properties?.title?.title?.[0]?.plain_text || 'Dashboard',
            archived: dashboard.archived || false
          });
        } catch (error) {
          results.push({
            name: 'Dashboard', id: DASHBOARD_ID,
            accessible: false, error: error.message
          });
        }

        const accessible = results.filter(r => r.accessible).length;
        const total = results.length;

        formatOutput({
          summary: { accessible, total, healthy: accessible === total },
          results
        }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
