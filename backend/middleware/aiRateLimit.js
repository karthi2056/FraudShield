const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const buckets = new Map();

const aiRateLimit = (req, res, next) => {
    const now = Date.now();

    for (const [userId, bucket] of buckets) {
        if (bucket.resetAt <= now) {
            buckets.delete(userId);
        }
    }

    const userId = req.user.id;
    const route = req.route?.path || req.path;
    const bucketKey = `${userId}:${req.baseUrl}${route}`;
    let bucket = buckets.get(bucketKey);

    if (!bucket || bucket.resetAt <= now) {
        bucket = { count: 0, resetAt: now + WINDOW_MS };
        buckets.set(bucketKey, bucket);
    }

    if (bucket.count >= MAX_REQUESTS) {
        res.set('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
        return res.status(429).json({
            success: false,
            message: 'AI request limit reached. Try again later.'
        });
    }

    bucket.count += 1;
    return next();
};

module.exports = aiRateLimit;
