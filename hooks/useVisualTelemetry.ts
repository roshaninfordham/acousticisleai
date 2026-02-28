'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";

interface TelemetryData {
  energyLevel: number;
  visualVibe: string;
}

export function useVisualTelemetry(isActive: boolean, ai: GoogleGenAI) {
  const [telemetry, setTelemetry] = useState<TelemetryData>({ energyLevel: 5, visualVibe: 'Neutral' });
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const captureFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !stream || !ai) return;

    const video = videoRef.current;
    // Ensure video is ready and has dimensions
    if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];

    if (!base64Image) return;

    try {
      let response;
      let retries = 2;
      let delay = 2000;

      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    inlineData: {
                      mimeType: "image/jpeg",
                      data: base64Image,
                    },
                  },
                  {
                    text: "Analyze the environmental telemetry of this frame.",
                  },
                ],
              },
            ],
            config: {
              systemInstruction: "You are an environmental telemetry agent. Look at this image and assess the kinetic energy and lighting of the room on a scale of 1-10 (1 being still/dark, 10 being highly active/bright). Return a strict JSON response with an energyLevel integer and a visualVibe string.",
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  energyLevel: {
                    type: Type.INTEGER,
                    description: "Kinetic energy and lighting level from 1 to 10.",
                  },
                  visualVibe: {
                    type: Type.STRING,
                    description: "A short description of the visual vibe.",
                  },
                },
                required: ["energyLevel", "visualVibe"],
              },
            },
          });
          break;
        } catch (err: any) {
          const isRetryable = err.message?.includes('503') || err.message?.includes('429') || err.message?.includes('high demand');
          if (isRetryable && retries > 1) {
            retries--;
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
          } else {
            throw err;
          }
        }
      }

      if (!response) return;

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText) as TelemetryData;
        setTelemetry(parsed);
      }
    } catch (error) {
      console.error('Vision telemetry error:', error);
    }
  }, [stream, ai]);

  useEffect(() => {
    let currentStream: MediaStream | null = null;

    if (isActive) {
      const startCamera = async () => {
        try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
          currentStream = mediaStream;
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        } catch (err) {
          console.error('Error accessing camera:', err);
        }
      };
      startCamera();
    }

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
      setStream(null);
    };
  }, [isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && stream) {
      interval = setInterval(captureFrame, 10000);
      // Initial capture
      captureFrame();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, stream, captureFrame]);

  return {
    videoRef,
    canvasRef,
    telemetry,
    hasStream: !!stream
  };
}
