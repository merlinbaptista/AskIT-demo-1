"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Mic } from "lucide-react";

type AssistanceControlsProps = {
  isListening: boolean;
  isLoading: boolean;
  transcript: string;
  onToggleListening: () => void;
};

export function AssistanceControls({
  isListening,
  isLoading,
  transcript,
  onToggleListening,
}: AssistanceControlsProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm flex flex-col items-center z-50 animate-in slide-in-from-bottom-12">
      <div className="h-12 flex items-center justify-center">
        {transcript && (
          <div className="mb-4 p-3 bg-muted rounded-lg text-center text-sm italic shadow-md max-w-md w-full animate-in fade-in">
            "{transcript}"
          </div>
        )}
      </div>
      <Button
        size="lg"
        className={`rounded-full w-20 h-20 transition-all duration-300 ease-in-out shadow-2xl transform hover:scale-110 focus:scale-110 ${
          isListening ? "bg-red-500 hover:bg-red-600 animate-pulse" : "bg-accent hover:bg-accent/90"
        }`}
        onClick={onToggleListening}
        disabled={isLoading}
        aria-label={isListening ? "Stop listening" : "Start listening"}
      >
        {isLoading ? (
          <Loader2 className="h-10 w-10 animate-spin" />
        ) : (
          <Mic className="h-10 w-10 text-accent-foreground" />
        )}
      </Button>
      <p className="mt-4 text-sm font-semibold text-foreground/80 h-5">
        {isLoading
          ? "Processing your request..."
          : isListening
          ? "Listening..."
          : "Tap the mic to speak"}
      </p>
    </div>
  );
}
