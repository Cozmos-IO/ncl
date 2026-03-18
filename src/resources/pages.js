import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { markdownToBlocks } from '../utils/markdown-to-blocks.js';

export function registerPages(program, globalOpts) {
  const pages = program.command('pages').description('Notion pages');

  pages.command('get')
    .description('Retrieve a page by ID')
    .requiredOption('--id <pageId>', 'Page ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const page = await getClient().pages.retrieve({ page_id: opts.id });
        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('create')
    .description('Create a new page')
    .requiredOption('--json <json>', 'JSON body: { parent, properties, children? }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'pages.create', body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const page = await getClient().pages.create(body);
        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('update')
    .description('Update page properties')
    .requiredOption('--id <pageId>', 'Page ID')
    .requiredOption('--json <json>', 'JSON body: { properties }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'pages.update', page_id: opts.id, body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const page = await getClient().pages.update({ page_id: opts.id, ...body });
        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('trash')
    .description('Archive (trash) a page')
    .requiredOption('--id <pageId>', 'Page ID')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'pages.update', page_id: opts.id, archived: true }, globalOpts().format);
          return;
        }
        await rateLimit();
        const page = await getClient().pages.update({ page_id: opts.id, archived: true });
        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('move')
    .description('Move a page to a new parent')
    .requiredOption('--id <pageId>', 'Page ID')
    .requiredOption('--json <json>', 'JSON body: { new_parent: { page_id | database_id } }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'pages.update', page_id: opts.id, parent: body.new_parent }, globalOpts().format);
          return;
        }
        await rateLimit();
        const page = await getClient().pages.update({ page_id: opts.id, parent: body.new_parent });
        formatOutput(page, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('get-markdown')
    .description('Get page content as markdown')
    .requiredOption('--id <pageId>', 'Page ID')
    .action(async (opts) => {
      try {
        const notion = getClient();
        // Fetch all children blocks
        let allBlocks = [];
        let cursor = undefined;
        let hasMore = true;
        while (hasMore) {
          await rateLimit();
          const resp = await notion.blocks.children.list({
            block_id: opts.id, start_cursor: cursor, page_size: 100
          });
          allBlocks = allBlocks.concat(resp.results);
          hasMore = resp.has_more;
          cursor = resp.next_cursor;
        }
        const markdown = blocksToMarkdown(allBlocks);
        formatOutput({ id: opts.id, markdown }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('update-markdown')
    .description('Replace page content with markdown')
    .requiredOption('--id <pageId>', 'Page ID')
    .requiredOption('--json <json>', 'JSON body: { markdown: "..." }')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        const body = JSON.parse(opts.json);
        const blocks = markdownToBlocks(body.markdown);
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'blocks.children.append', block_id: opts.id, children: blocks }, globalOpts().format);
          return;
        }
        const notion = getClient();
        // Delete existing children first
        let cursor = undefined;
        let hasMore = true;
        while (hasMore) {
          await rateLimit();
          const resp = await notion.blocks.children.list({
            block_id: opts.id, start_cursor: cursor, page_size: 100
          });
          for (const block of resp.results) {
            await rateLimit();
            await notion.blocks.delete({ block_id: block.id });
          }
          hasMore = resp.has_more;
          cursor = resp.next_cursor;
        }
        // Append new blocks in chunks of 100
        for (let i = 0; i < blocks.length; i += 100) {
          await rateLimit();
          await notion.blocks.children.append({
            block_id: opts.id, children: blocks.slice(i, i + 100)
          });
        }
        formatOutput({ success: true, id: opts.id, blocks_added: blocks.length }, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  pages.command('get-property')
    .description('Retrieve a specific page property')
    .requiredOption('--id <pageId>', 'Page ID')
    .requiredOption('--property-id <propId>', 'Property ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const prop = await getClient().pages.properties.retrieve({
          page_id: opts.id, property_id: opts.propertyId
        });
        formatOutput(prop, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}

function blocksToMarkdown(blocks) {
  return blocks.map(block => {
    const getText = (rt) => (rt || []).map(t => t.plain_text || '').join('');
    switch (block.type) {
      case 'heading_1': return `# ${getText(block.heading_1?.rich_text)}`;
      case 'heading_2': return `## ${getText(block.heading_2?.rich_text)}`;
      case 'heading_3': return `### ${getText(block.heading_3?.rich_text)}`;
      case 'paragraph': return getText(block.paragraph?.rich_text) || '';
      case 'bulleted_list_item': return `- ${getText(block.bulleted_list_item?.rich_text)}`;
      case 'numbered_list_item': return `1. ${getText(block.numbered_list_item?.rich_text)}`;
      case 'divider': return '---';
      case 'to_do': {
        const checked = block.to_do?.checked ? 'x' : ' ';
        return `- [${checked}] ${getText(block.to_do?.rich_text)}`;
      }
      case 'code': return `\`\`\`${block.code?.language || ''}\n${getText(block.code?.rich_text)}\n\`\`\``;
      case 'quote': return `> ${getText(block.quote?.rich_text)}`;
      case 'callout': return `> ${getText(block.callout?.rich_text)}`;
      default: return '';
    }
  }).join('\n');
}
