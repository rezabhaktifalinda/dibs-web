/* Keeps the free Supabase database from pausing after a quiet week.
   Runs on the schedule in vercel.json. It only reads the public vote totals: it writes nothing and returns no data. */
const URL = 'https://myxrzwqsnjroqngcqopd.supabase.co/rest/v1/rpc/drop_time_results';
const KEY = 'sb_publishable_1yt1XLbG9Wu1qqPVz25GGA_TNGpAoNo';   // the public key the pages already use

export default async function handler(req, res) {
  try {
    const r = await fetch(URL, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: '{}'
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok, database: r.status });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
}
