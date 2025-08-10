'use client';

import { useEffect, useRef } from 'react';
import { ChatMessage } from './chat-message';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, LoaderCircle } from 'lucide-react';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollableContainerRef.current) {
      scrollableContainerRef.current.scrollTop = scrollableContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div className="space-y-4" ref={scrollableContainerRef}>
      {messages.map((message, index) => (
        <ChatMessage key={index} message={message} />
      ))}
      {isLoading && (
        <div className="flex items-start gap-3 justify-start">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <Bot className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          <div className="max-w-xs md:max-w-md rounded-lg p-3 text-sm shadow-sm bg-muted text-muted-foreground flex items-center space-x-2">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            <span>Generating...</span>
          </div>
        </div>
      )}
    </div>
  );
}
