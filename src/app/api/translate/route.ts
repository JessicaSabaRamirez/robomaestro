import { NextRequest, NextResponse } from 'next/server';
import { Translate } from '@google-cloud/translate/build/src/v2';

// Instantiates a client
const translate = new Translate();

async function translateText(text: string) {
  // The `translate` method returns an array with the translation as the first element.
  const [translation] = await translate.translate(text, 'en');
  return translation;
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const translation = await translateText(text);

    return NextResponse.json({ translation });
  } catch (error) {
    console.error('ERROR:', error);
    if (error instanceof Error && 'code' in error && (error as any).code === 7) {
        return NextResponse.json({ 
            error: 'Authentication failed. Please make sure you have authenticated with Google Cloud. You may need to run `gcloud auth application-default login`.' 
        }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred during translation' }, { status: 500 });
  }
}
