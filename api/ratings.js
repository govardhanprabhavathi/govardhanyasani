const RATINGS_HASH_KEY = 'portfolio:ratings:v2';

function getRedisConfig() {
  let url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  let token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

  // Support custom-prefixed Vercel Marketplace Redis env vars (e.g. RATINGS_KV_REST_API_URL)
  if (!url || !token) {
    for (const [k, v] of Object.entries(process.env)) {
      if (!url && k.endsWith('_REST_API_URL') && v) url = v;
      if (!token && k.endsWith('_REST_API_TOKEN') && !k.includes('READ_ONLY') && v) token = v;
    }
  }

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function runRedisPipeline(config, commands) {
  const res = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`Redis REST HTTP ${res.status}`);
  }
  return res.json();
}

function parseHgetall(rawResult) {
  const map = {};
  if (Array.isArray(rawResult)) {
    for (let i = 0; i < rawResult.length; i += 2) {
      map[rawResult[i]] = Number(rawResult[i + 1]) || 0;
    }
  } else if (rawResult && typeof rawResult === 'object') {
    for (const [k, v] of Object.entries(rawResult)) {
      map[k] = Number(v) || 0;
    }
  }

  const counts = {
    1: Math.max(0, map.star1 || 0),
    2: Math.max(0, map.star2 || 0),
    3: Math.max(0, map.star3 || 0),
    4: Math.max(0, map.star4 || 0),
    5: Math.max(0, map.star5 || 0),
  };

  const totalFromStars = counts[1] + counts[2] + counts[3] + counts[4] + counts[5];
  const total = totalFromStars > 0 ? totalFromStars : Math.max(0, map.total || 0);
  const sumFromStars =
    counts[1] * 1 + counts[2] * 2 + counts[3] * 3 + counts[4] * 4 + counts[5] * 5;
  const sum = totalFromStars > 0 ? sumFromStars : Math.max(0, map.sum || 0);
  const average = total > 0 ? Number((sum / total).toFixed(2)) : 0;

  return { total, sum, average, counts };
}

function parseValidStar(val) {
  const n = Number(val);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const redis = getRedisConfig();
  if (!redis) {
    return res.status(200).json({
      configured: false,
      mode: 'local-fallback',
      total: 0,
      sum: 0,
      average: 0,
      counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  }

  try {
    if (req.method === 'GET') {
      const results = await runRedisPipeline(redis, [['HGETALL', RATINGS_HASH_KEY]]);
      const stats = parseHgetall(results?.[0]?.result);
      return res.status(200).json({ configured: true, mode: 'redis', ...stats });
    }

    if (req.method === 'POST') {
      const body =
        typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const rating = parseValidStar(body.rating);
      const previousRating = parseValidStar(body.previousRating);

      if (!rating) {
        return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
      }

      const preRead = await runRedisPipeline(redis, [['HGETALL', RATINGS_HASH_KEY]]);
      const currentStats = parseHgetall(preRead?.[0]?.result);

      if (previousRating && previousRating === rating && currentStats.counts[rating] > 0) {
        return res.status(200).json({ configured: true, mode: 'redis', ...currentStats });
      }

      const commands = [];
      if (previousRating && currentStats.counts[previousRating] > 0) {
        commands.push(['HINCRBY', RATINGS_HASH_KEY, 'sum', rating - previousRating]);
        commands.push(['HINCRBY', RATINGS_HASH_KEY, `star${previousRating}`, -1]);
        commands.push(['HINCRBY', RATINGS_HASH_KEY, `star${rating}`, 1]);
      } else {
        commands.push(['HINCRBY', RATINGS_HASH_KEY, 'total', 1]);
        commands.push(['HINCRBY', RATINGS_HASH_KEY, 'sum', rating]);
        commands.push(['HINCRBY', RATINGS_HASH_KEY, `star${rating}`, 1]);
      }
      commands.push(['HGETALL', RATINGS_HASH_KEY]);

      const postResults = await runRedisPipeline(redis, commands);
      const updated = parseHgetall(postResults?.[postResults.length - 1]?.result);
      return res.status(200).json({ configured: true, mode: 'redis', ...updated });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Portfolio ratings API error:', err);
    return res.status(500).json({ error: 'Failed to process ratings' });
  }
}
