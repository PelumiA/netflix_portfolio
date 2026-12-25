import type { VercelRequest, VercelResponse } from '@vercel/node';

const LOGIN = 'PelumiA';

const QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

interface Calendar {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
}

/** Daily contribution counts only. Never add repo names here: most of them are private. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is not set');

    const gh = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-site' },
      body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!gh.ok) throw new Error(`GitHub responded ${gh.status}`);
    const body = (await gh.json()) as {
      data?: { user?: { contributionsCollection: { contributionCalendar: Calendar } } };
      errors?: { message: string }[];
    };
    const calendar = body.data?.user?.contributionsCollection.contributionCalendar;
    if (!calendar) throw new Error(body.errors?.[0]?.message ?? 'GitHub returned no calendar');

    // The CDN answers visitors; GitHub is asked about once an hour.
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400, stale-if-error=86400');
    return res.status(200).json({
      total: calendar.totalContributions,
      days: calendar.weeks.flatMap((w) =>
        w.contributionDays.map((d) => ({
          date: d.date,
          count: d.contributionCount,
          level: Math.max(0, LEVELS.indexOf(d.contributionLevel)),
        })),
      ),
    });
  } catch (err) {
    console.error(err);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Contributions are unavailable right now.' });
  }
}
