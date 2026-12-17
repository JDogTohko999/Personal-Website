import { handleCairn, redisStore } from '../server/cairn.js';

// The live cairn (Vercel Function). Needs an Upstash Redis database connected to the Vercel project, and
// CAIRN_ADMIN_KEY set to be able to wipe someone's initials.
// vercel.json reads it once a week, because Upstash deletes free databases that go 30 days unused.
export default {
  fetch(request) {
    return handleCairn(request, {
      store: redisStore(process.env),
      ip: request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
      adminKey: process.env.CAIRN_ADMIN_KEY,
    });
  },
};
