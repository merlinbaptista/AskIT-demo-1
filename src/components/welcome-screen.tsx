"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScreenShare, Settings, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ImagePlaceholder } from "@/lib/placeholder-images";

type WelcomeScreenProps = {
  heroImage: ImagePlaceholder | undefined;
  language: string;
  onLanguageChange: (lang: string) => void;
  onStartAssistance: () => void;
};

export function WelcomeScreen({ heroImage, language, onLanguageChange, onStartAssistance }: WelcomeScreenProps) {
  return (
    <Card className="w-full max-w-md shadow-xl animate-in fade-in zoom-in-95">
      <CardHeader>
        {heroImage && (
          <div className="aspect-video relative w-full mb-4 overflow-hidden rounded-t-lg">
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          </div>
        )}
        <CardTitle className="font-headline text-3xl">Welcome to Aadhar Sahayak</CardTitle>
        <CardDescription>
          Get voice-guided assistance in your native language to navigate government websites with ease.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>How it works</AlertTitle>
          <AlertDescription>
            <ol className="list-decimal list-inside text-left space-y-1">
              <li>Click "Start Assistance" and share your screen.</li>
              <li>Press the microphone button and speak your request.</li>
              <li>Listen to the voice guidance to complete your task.</li>
            </ol>
          </AlertDescription>
        </Alert>

        <div className="flex items-center justify-center gap-2">
          <Settings className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Language:</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="bg-card border border-input rounded-md px-2 py-1 text-sm focus:ring-ring focus:outline-none focus:ring-2"
            aria-label="Select language"
          >
            <option value="en-US">English (US)</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
            <option value="bn-IN">Bengali (বাংলা)</option>
            <option value="te-IN">Telugu (తెలుగు)</option>
          </select>
        </div>

        <Button size="lg" onClick={onStartAssistance} className="bg-primary hover:bg-primary/90">
          <ScreenShare className="mr-2 h-5 w-5" /> Start Assistance
        </Button>
      </CardContent>
    </Card>
  );
}
