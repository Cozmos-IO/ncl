import { readFileSync } from 'fs';
import { getClient, rateLimit } from '../client.js';
import { formatOutput, errorOut } from '../output.js';
import { paginate } from '../pagination.js';

export function registerFileUploads(program, globalOpts) {
  const fu = program.command('file-uploads').description('Notion file uploads');

  fu.command('create')
    .description('Create a file upload')
    .option('--json <json>', 'Full JSON body')
    .option('--filename <name>', 'Filename')
    .option('--content-type <type>', 'MIME content type')
    .option('--mode <mode>', 'Upload mode: single_part, multi_part, external_url', 'single_part')
    .option('--parts <n>', 'Number of parts (for multi_part mode)')
    .option('--url <url>', 'External URL (for external_url mode)')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        let body;
        if (opts.json) {
          body = JSON.parse(opts.json);
        } else {
          body = { mode: opts.mode };
          if (opts.filename) body.filename = opts.filename;
          if (opts.contentType) body.content_type = opts.contentType;
          if (opts.parts) body.number_of_parts = parseInt(opts.parts);
          if (opts.url) body.external_url = opts.url;
        }
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'POST file_uploads', body }, globalOpts().format);
          return;
        }
        await rateLimit();
        const result = await getClient().request({
          path: 'file_uploads',
          method: 'post',
          body
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  fu.command('send')
    .description('Upload file data to a file upload')
    .requiredOption('--id <fileUploadId>', 'File upload ID')
    .requiredOption('--file <path>', 'Path to file')
    .option('--part <n>', 'Part number (for multi-part uploads)')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'POST file_uploads/:id/send', id: opts.id, file: opts.file, part: opts.part }, globalOpts().format);
          return;
        }
        const fileData = readFileSync(opts.file);
        const url = `https://api.notion.comfile_uploads/${opts.id}/send`;
        const formData = new FormData();
        formData.append('file', new Blob([fileData]), opts.file.split('/').pop());
        if (opts.part) formData.append('part_number', opts.part);

        await rateLimit();
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.NOTION_API_KEY}`,
            'Notion-Version': '2026-03-11'
          },
          body: formData
        });
        if (!response.ok) {
          const err = await response.json().catch(() => ({ message: response.statusText }));
          errorOut(`${response.status}: ${err.message || JSON.stringify(err)}`);
        }
        const result = await response.json();
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  fu.command('complete')
    .description('Complete a file upload (finalize multi-part)')
    .requiredOption('--id <fileUploadId>', 'File upload ID')
    .option('--dry-run', 'Show payload without calling API')
    .action(async (opts) => {
      try {
        if (opts.dryRun || globalOpts().dryRun) {
          formatOutput({ dry_run: true, method: 'POST file_uploads/:id/complete', id: opts.id }, globalOpts().format);
          return;
        }
        await rateLimit();
        const result = await getClient().request({
          path: `file_uploads/${opts.id}/complete`,
          method: 'post',
          body: {}
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });

  fu.command('list')
    .description('List file uploads')
    .option('--status <status>', 'Filter by status: pending, uploaded, expired, failed')
    .option('--page-size <n>', 'Results per page (1-100)')
    .option('--page-all', 'Auto-paginate (NDJSON output)')
    .option('--page-limit <n>', 'Max pages', '10')
    .option('--page-delay <ms>', 'Delay between pages in ms', '334')
    .action(async (opts) => {
      try {
        const result = await paginate(
          (cursor) => {
            const query = {};
            if (opts.status) query.status = opts.status;
            if (opts.pageSize) query.page_size = parseInt(opts.pageSize);
            if (cursor) query.start_cursor = cursor;
            const qs = Object.entries(query).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
            return getClient().request({
              path: `file_uploads${qs ? '?' + qs : ''}`,
              method: 'get'
            });
          },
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

  fu.command('get')
    .description('Retrieve a file upload by ID')
    .requiredOption('--id <fileUploadId>', 'File upload ID')
    .action(async (opts) => {
      try {
        await rateLimit();
        const result = await getClient().request({
          path: `file_uploads/${opts.id}`,
          method: 'get'
        });
        formatOutput(result, globalOpts().format);
      } catch (e) { errorOut(e.message); }
    });
}
