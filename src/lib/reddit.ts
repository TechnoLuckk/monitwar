import snoowrap from 'snoowrap';

const r = new snoowrap({
  userAgent: 'conflict-monitor/1.0',
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  username: process.env.REDDIT_USERNAME,
  password: process.env.REDDIT_PASSWORD,
});

const CONFLICT_SUBREDDITS = [
  'worldnews',
  'News',
  'conflicts',
  'geopolitics',
  'UkraineWarVideo',
  'syriancivilwar',
  'IsraelPalestine',
];

const CONFLICT_KEYWORDS = [
  'war',
  'conflict',
  'military',
  'invasion',
  'attack',
  'ceasefire',
  'troops',
  'battle',
  'fighting',
  'offensive',
  'defense',
  'civil war',
  'escalation',
];

export async function getConflictPosts(limit = 50): Promise<any[]> {
  try {
    const posts: any[] = [];

    for (const subreddit of CONFLICT_SUBREDDITS) {
      const sub = r.getSubreddit(subreddit);
      const hotPosts = await sub.getHot({ limit: 25 });

      for (const post of hotPosts) {
        const title = post.title.toLowerCase();
        const matchesKeyword = CONFLICT_KEYWORDS.some((kw) =>
          title.includes(kw.toLowerCase())
        );

        if (matchesKeyword) {
          posts.push({
            id: post.id,
            title: post.title,
            subreddit: post.subreddit_name_prefixed,
            author: post.author.name,
            url: post.url,
            permalink: post.permalink,
            score: post.score,
            numComments: post.num_comments,
            created_utc: post.created_utc,
            isVideo: post.is_video,
            thumbnail: post.thumbnail,
            preview: post.preview?.images?.[0]?.source?.url || null,
          });
        }
      }
    }

    const sortedPosts = posts
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return sortedPosts;
  } catch (error) {
    console.error('Error fetching Reddit posts:', error);
    return [];
  }
}

export default r;
