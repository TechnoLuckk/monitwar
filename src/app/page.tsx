'use client';

import { useEffect, useState } from 'react';

interface ConflictPost {
  id: string;
  title: string;
  subreddit: string;
  author: string;
  url: string;
  permalink: string;
  score: number;
  numComments: number;
  created_utc: number;
  isVideo: boolean;
  thumbnail: string;
  preview: string | null;
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000 - timestamp);
  const intervals = [
    { label: 'y', seconds: 31536000 },
    { label: 'mo', seconds: 2592000 },
    { label: 'd', seconds: 86400 },
    { label: 'h', seconds: 3600 },
    { label: 'm', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count}${interval.label} ago`;
    }
  }
  return 'just now';
}

export default function Home() {
  const [posts, setPosts] = useState<ConflictPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/conflicts')
      .then((res) => res.json())
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load conflicts. Make sure REDDIT credentials are set in .env');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
        <p className="text-zinc-400">Loading conflict news...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
        <div className="text-center max-w-md p-6">
          <p className="text-red-400 mb-4">{error}</p>
          <p className="text-zinc-400 text-sm">
            Copy .env.example to .env and add your Reddit credentials from
            https://www.reddit.com/prefs/apps
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-900 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Global Conflicts Monitor</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Real-time updates from Reddit: r/worldnews, r/conflicts, r/geopolitics
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-zinc-400">{posts.length} posts found</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors"
          >
            Refresh
          </button>
        </div>

        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 hover:border-zinc-600 transition-colors"
            >
              <div className="flex gap-4">
                {post.preview && !post.isVideo && (
                  <a
                    href={`https://reddit.com${post.permalink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0"
                  >
                    <img
                      src={post.preview}
                      alt=""
                      className="w-32 h-20 object-cover rounded-lg"
                    />
                  </a>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
                    <span className="text-blue-400 font-medium">{post.subreddit}</span>
                    <span>•</span>
                    <span>@{post.author}</span>
                    <span>•</span>
                    <span>{timeAgo(post.created_utc)}</span>
                  </div>
                  <h2 className="text-lg font-medium mb-2 line-clamp-2">
                    <a
                      href={post.isVideo ? `https://reddit.com${post.permalink}` : post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {post.title}
                    </a>
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-zinc-400">
                    <span>⬆ {post.score.toLocaleString()}</span>
                    <span>💬 {post.numComments.toLocaleString()}</span>
                    <a
                      href={`https://reddit.com${post.permalink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-zinc-200"
                    >
                      View on Reddit →
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
