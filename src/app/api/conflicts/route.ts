import { NextResponse } from 'next/server';
import { getConflictPosts } from '@/lib/reddit';

export async function GET() {
  const posts = await getConflictPosts(50);
  return NextResponse.json(posts);
}
