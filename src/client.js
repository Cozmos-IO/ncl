import { Client } from '@notionhq/client';

// Token-bucket rate limiter (3 requests/sec for Notion API)
class RateLimiter {
  constructor(maxTokens = 3, refillRate = 3) {
    this.tokens = maxTokens;
    this.maxTokens = maxTokens;
    this.refillRate = refillRate; // tokens per second
    this.lastRefill = Date.now();
  }

  async acquire() {
    this._refill();
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return;
    }
    // Wait until a token is available
    const waitMs = Math.ceil((1 - this.tokens) / this.refillRate * 1000);
    await new Promise(resolve => setTimeout(resolve, waitMs));
    this._refill();
    this.tokens -= 1;
  }

  _refill() {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsed * this.refillRate);
    this.lastRefill = now;
  }
}

const limiter = new RateLimiter();

let _client = null;

export function getClient() {
  if (!_client) {
    const key = process.env.NOTION_API_KEY;
    if (!key) {
      console.error(JSON.stringify({ error: 'NOTION_API_KEY environment variable is required' }));
      process.exit(1);
    }
    _client = new Client({ auth: key, notionVersion: '2026-03-11' });
  }
  return _client;
}

// Rate-limited wrapper — call before each API request
export async function rateLimit() {
  await limiter.acquire();
}
