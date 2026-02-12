"use client";

import { RobomaestroIcon } from '@/components/Icon';
import { useState, useRef, useCallback, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';

const Home: NextPage = () => {
  const [text, setText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [translation, setTranslation] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stopCamera = useCallback(() => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
  }, [mediaStream]);

  useEffect(() => {
    const startCamera = async () => {
      if (isCameraOpen && videoRef.current && !mediaStream) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setMediaStream(stream);
          videoRef.current.srcObject = stream;
        } catch (err) {
          setError("Could not access the camera. Please ensure permissions are granted.");
          console.error(err);
          setIsCameraOpen(false);
        }
      }
    };

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isCameraOpen, mediaStream, stopCamera]);


  const generateAudioAndTranslation = async (inputText: string) => {
    if (!inputText) return;
    setIsLoading(true);
    setError(null);
    setAudioUrl(null);
    setTranslation(null);

    try {
      const [audioResponse, translateResponse] = await Promise.all([
        fetch('/api/synthesize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: inputText }),
        }),
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: inputText }),
        }),
      ]);

      if (!audioResponse.ok) {
        const errorData = await audioResponse.json();
        throw new Error(errorData.error || 'Failed to generate audio');
      }
      if (!translateResponse.ok) {
        const errorData = await translateResponse.json();
        throw new Error(errorData.error || 'Failed to translate text');
      }

      const [{ audioContent }, { translation: translatedText }] = await Promise.all([
        audioResponse.json(),
        translateResponse.json(),
      ]);

      const newAudioUrl = `data:audio/mp3;base64,${audioContent}`;
      setAudioUrl(newAudioUrl);
      setTranslation(translatedText);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const processImageFromBase64 = async (base64Image: string) => {
    setIsOcrLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process image');
      }

      const { text: ocrText } = await response.json();
      setText(ocrText);
      await generateAudioAndTranslation(ocrText);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsOcrLoading(false);
    }
  }

  const handleGenerateAudio = () => {
    generateAudioAndTranslation(text);
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAudioUrl(null);
    setTranslation(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64Image = (reader.result as string).split(',')[1];
        await processImageFromBase64(base64Image);
      } catch (err: any) {
        setError(err.message);
      }
    };
    reader.onerror = (error) => {
      setError('Failed to read file');
    };
  };

  const handleOpenCamera = () => {
    if (navigator.mediaDevices) {
      setIsCameraOpen(true);
    } else {
      setError("Your browser does not support camera access.");
    }
  };

  const handleCloseCamera = () => {
    stopCamera();
    setIsCameraOpen(false);
  };

  const handleSnapPhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64Image = dataUrl.split(',')[1];
        
        handleCloseCamera();
        processImageFromBase64(base64Image);
      }
    }
  };


  return (
    <div className="flex flex-col items-center justify-start min-h-screen bg-brand-light pt-8">
      <Head>
        <title>Robomaestro</title>
        <meta name="description" content="Learn Spanish with Robomaestro" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {isCameraOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full max-w-4xl max-h-[70vh] object-contain bg-gray-800 rounded-lg" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex space-x-8 mt-6">
            <button onClick={handleSnapPhoto} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-full text-xl flex items-center justify-center">
              <svg className="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              Snap Photo
            </button>
            <button onClick={handleCloseCamera} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-full text-xl">Close</button>
          </div>
        </div>
      )}

      <main className="flex flex-col items-center justify-center w-full flex-1 px-4 sm:px-20 text-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 m-4 max-w-4xl w-full">
          <div className="flex items-center justify-center mb-6">
            <RobomaestroIcon className="w-12 h-12" />
            <h1 className="text-3xl font-bold ml-4 text-brand-dark">Robomaestro</h1>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col">
              <textarea
                className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary transition"
                placeholder="Escribe algo en español..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleGenerateAudio();
                  }
                }}
              />
              <div className="flex items-center justify-center gap-x-8 mt-4">
                <label className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg cursor-pointer transition">
                  <svg className="w-4 h-4 inline-block mr-2 text-brand-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  Upload Photo
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isOcrLoading} />
                </label>
                <button onClick={handleOpenCamera} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg cursor-pointer transition">
                  <svg className="w-6 h-6 inline-block mr-2 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Use Camera
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center mt-10">
              <button
                onClick={handleGenerateAudio}
                disabled={!text || isLoading}
                className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-full transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading || isOcrLoading ? (
                  <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  'Get Audio'
                )}
              </button>

              {audioUrl && (
                <div className="mt-8 w-full">
                  <audio controls autoPlay className="w-full" src={audioUrl}>
                    Your browser does not support the audio element.
                  </audio>
                </div>
              )}

              {translation && (
                <div className="mt-4 p-4 bg-gray-100 rounded-lg w-full">
                  <h3 className="font-bold text-lg text-gray-700 mb-2">Translation:</h3>
                  <p className="text-gray-600">{translation}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;