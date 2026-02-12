import { NextRequest, NextResponse } from 'next/server';
import { ImageAnnotatorClient } from '@google-cloud/vision';

// Instantiates a client
const client = new ImageAnnotatorClient();

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();

    if (!image) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const imageBuffer = Buffer.from(image, 'base64');

    const request = {
      image: {
        content: imageBuffer,
      },
    };

    // Performs text detection on the image file
    const [result] = await client.textDetection(request);
    const detections = result.textAnnotations;
    const text = detections?.[0]?.description ?? '';

    return NextResponse.json({ text });
  } catch (error) {
    console.error('ERROR:', error);
    if (error instanceof Error && 'code' in error && (error as any).code === 7) {
        return NextResponse.json({ 
            error: 'Authentication failed. Please make sure you have authenticated with Google Cloud. You may need to run `gcloud auth application-default login`.' 
        }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred during OCR' }, { status: 500 });
  }
}
