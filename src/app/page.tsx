'use client';

import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import { submitPrompt } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import { ChatLayout } from '@/components/chat/chat-layout';
import type { Message } from '@/components/chat/chat-messages';
import Image from 'next/image';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your creative partner for video. Describe a scene, a story, or a concept, and I'll bring it to life.",
    },
  ]);
  const [currentVideoUri, setCurrentVideoUri] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (currentVideoUri && videoRef.current) {
      videoRef.current.load();
    }
  }, [currentVideoUri]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    const prompt = input;
    setInput('');
    setIsLoading(true);

    try {
      const result = await submitPrompt(currentVideoUri, prompt);

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error Generating Video',
          description: result.message,
        });
        setMessages(newMessages); // Keep user message, don't add error as assistant message
      } else {
        setMessages([
          ...newMessages,
          { role: 'assistant', content: result.message },
        ]);
        if (result.videoUri) {
          setCurrentVideoUri(result.videoUri);
        }
      }
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'An Unexpected Error Occurred',
        description: 'Please check the console for more details and try again.',
      });
      setMessages(newMessages);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex h-screen w-full flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6">
        <Logo />
        <div className="text-sm text-muted-foreground">Powered by Gemini & Veo</div>
      </header>
      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="flex flex-1 items-center justify-center bg-black p-4 lg:p-8">
          <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-lg bg-muted shadow-lg">
            {currentVideoUri ? (
              <video
                ref={videoRef}
                key={currentVideoUri}
                className="h-full w-full object-contain"
                controls
                autoPlay
              >
                <source src={currentVideoUri} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center" data-ai-hint="abstract technology">
                  <Image src="https://placehold.co/1280x720/222222/FFFFFF.png?text=VeoVerse" width={1280} height={720} alt="Video placeholder" className="object-cover w-full h-full"/>
                  <p className="absolute text-center text-lg text-muted-foreground p-4">Your generated video will appear here.
                  <br />
                  Describe a scene to get started.</p>
                </div>
            )}
          </div>
        </div>
        <ChatLayout
          messages={messages}
          input={input}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
