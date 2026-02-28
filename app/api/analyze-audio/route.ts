import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { audio } = body;

    if (!audio) {
      return NextResponse.json(
        { error: 'No audio data provided' },
        { status: 400 }
      );
    }

    // Check payload size (approximate check on base64 string length)
    // 10MB limit for example
    const sizeInBytes = (audio.length * 3) / 4;
    if (sizeInBytes > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Audio file too large (Max 10MB)' },
        { status: 413 }
      );
    }

    // For now, we just acknowledge receipt. 
    // In Phase 3, we will send this to Gemini.
    console.log('Received audio payload of size:', sizeInBytes, 'bytes');

    return NextResponse.json({
      success: true,
      message: 'Audio received and processed successfully',
      receivedSize: sizeInBytes
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
