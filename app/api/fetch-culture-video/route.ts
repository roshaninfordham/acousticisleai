import { NextResponse } from 'next/server';
import { google } from 'googleapis';

const youtube = google.youtube('v3');

export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'YouTube API key not configured' }, { status: 500 });
    }

    const response = await youtube.search.list({
      key: apiKey,
      part: ['snippet'],
      q: query,
      maxResults: 2,
      type: ['video'],
      videoLicense: 'creativeCommon',
    });

    const videos = response.data.items?.map((item) => ({
      videoId: item.id?.videoId,
      title: item.snippet?.title,
      channelTitle: item.snippet?.channelTitle,
    })) || [];

    return NextResponse.json({ success: true, videos });
  } catch (error: any) {
    console.error('YouTube API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch videos' },
      { status: 500 }
    );
  }
}
