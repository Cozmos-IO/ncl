import { rateLimit } from './client.js';
import { outputNdjson } from './output.js';

/**
 * Auto-paginate a Notion API call that returns { results, has_more, next_cursor }.
 *
 * @param {Function} apiFn - async (startCursor) => response
 * @param {Object} opts - { pageAll, pageLimit, pageDelay }
 * @returns {Object} - { results, has_more, next_cursor } (aggregated if pageAll)
 */
export async function paginate(apiFn, opts = {}) {
  const { pageAll = false, pageLimit = 10, pageDelay = 334 } = opts;

  if (!pageAll) {
    await rateLimit();
    return apiFn(undefined);
  }

  // Auto-paginate mode: stream NDJSON
  let cursor = undefined;
  let pages = 0;
  let totalResults = [];

  while (pages < pageLimit) {
    await rateLimit();
    const response = await apiFn(cursor);

    for (const item of response.results) {
      outputNdjson(item);
      totalResults.push(item);
    }

    pages++;

    if (!response.has_more || !response.next_cursor) break;
    cursor = response.next_cursor;

    if (pageDelay > 0) {
      await new Promise(r => setTimeout(r, pageDelay));
    }
  }

  // Return silent — output was already streamed as NDJSON
  return { _streamed: true, count: totalResults.length, pages };
}
