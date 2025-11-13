"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { analyzeScreenAndProvideGuidance } from "@/ai/flows/analyze-screen-and-provide-guidance";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { HelpCircle, X } from "lucide-react";
import { WelcomeScreen } from "@/components/welcome-screen";
import { AssistanceControls } from "@/components/assistance-controls";

const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));

export default function Home() {
  const [isAssistanceActive, setIsAssistanceActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("en-US");

  const { toast } = useToast();
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleProcessRequest = useCallback(async (userRequest: string) => {
    if (!userRequest.trim()) return;

    setIsLoading(true);
    setTranscript("");
    try {
      if (!videoRef.current) throw new Error("Screen not being shared.");

      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get canvas context.");
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const screenDataUri = canvas.toDataURL("image/jpeg");

      const { guidanceAudioUri } = await analyzeScreenAndProvideGuidance({
        screenDataUri,
        userRequest,
        nativeLanguage: language.split("-")[0],
      });

      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(guidanceAudioUri);
      audioRef.current = audio;
      audio.play();

    } catch (error) {
      console.error("Error processing request:", error);
      toast({
        variant: "destructive",
        title: "Guidance Failed",
        description: error instanceof Error ? error.message : "Could not get guidance. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [language, toast]);
  
  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  useEffect(() => {
    if (!SpeechRecognition) {
      toast({
        variant: "destructive",
        title: "Browser not supported",
        description: "Speech recognition is not supported in your browser. Please use a modern browser like Chrome or Safari.",
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = language;
    
    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart;
        } else {
          interimTranscript += transcriptPart;
        }
      }
      setTranscript(interimTranscript);
      if (finalTranscript) {
        handleProcessRequest(finalTranscript.trim());
      }
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      if (event.error !== 'aborted') {
        toast({
          variant: "destructive",
          title: "Speech Recognition Error",
          description: `An error occurred: ${event.error}`,
        });
      }
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    }
  }, [language, toast, handleProcessRequest]);

  const stopAssistance = useCallback(() => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    screenStreamRef.current = null;
    videoRef.current = null;
    if(audioRef.current) audioRef.current.pause();
    audioRef.current = null;
    if(recognitionRef.current) recognitionRef.current.abort();

    setIsAssistanceActive(false);
    setIsListening(false);
    setIsLoading(false);
    setTranscript("");
    toast({
      title: "Assistance Stopped",
    });
  }, [toast]);

  const startAssistance = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: "always" }, audio: false });
      screenStreamRef.current = stream;

      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      videoRef.current = video;

      setIsAssistanceActive(true);
      toast({
        title: "Assistance Started",
        description: "Share your screen and use the mic to ask for help.",
      });

      startListening();

      stream.getVideoTracks()[0].onended = () => stopAssistance();

    } catch (error) {
      console.error("Error starting screen share:", error);
      toast({
        variant: "destructive",
        title: "Screen Share Failed",
        description: "Could not start screen sharing. Please grant permissions.",
      });
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      startListening();
    }
  };

  useEffect(() => {
    return () => {
        stopAssistance();
    };
  }, [stopAssistance]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 border-b flex justify-between items-center bg-card shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-full">
            <HelpCircle className="w-6 h-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold font-headline text-primary">Aadhar Sahayak</h1>
        </div>
        {isAssistanceActive && (
          <Button variant="destructive" size="sm" onClick={stopAssistance}>
            <X className="mr-2 h-4 w-4" /> Stop
          </Button>
        )}
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-4 text-center">
        {!isAssistanceActive ? (
          <WelcomeScreen 
            language={language}
            onLanguageChange={setLanguage}
            onStartAssistance={startAssistance}
          />
        ) : (
          <AssistanceControls 
            isListening={isListening}
            isLoading={isLoading}
            transcript={transcript}
            onToggleListening={toggleListening}
          />
        )}
      </main>
    </div>
  );
}
