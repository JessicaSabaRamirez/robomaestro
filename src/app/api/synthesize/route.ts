import { NextRequest, NextResponse } from 'next/server';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';

// Instantiates a client
const client = new TextToSpeechClient();

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const request = {
      input: { text },
      // Select the language code 'es-MX' for Mexican Spanish
      // and the female voice 'es-MX-Wavenet-B'.
      voice: { languageCode: 'es-US', name: 'es-US-Wavenet-A' },
      // select the type of audio encoding
      audioConfig: { audioEncoding: 'MP3' as const },
    };

    // Performs the text-to-speech request
    const [response] = await client.synthesizeSpeech(request);

    if (response.audioContent) {
      // The audio content is a Buffer. Convert it to base64 to send in JSON.
      const audioBase64 = Buffer.from(response.audioContent).toString('base64');
      return NextResponse.json({ audioContent: audioBase64 });
    } else {
      return NextResponse.json({ error: 'Failed to generate audio' }, { status: 500 });
    }
  } catch (error) {
    console.error('ERROR:', error);
    // Check if the error is an authentication error
    if (error instanceof Error && 'code' in error && (error as any).code === 7) {
        return NextResponse.json({ 
            error: 'Authentication failed. Please make sure you have authenticated with Google Cloud. You may need to run `gcloud auth application-default login`.' 
        }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred' }, { status: 500 });
  }
}
