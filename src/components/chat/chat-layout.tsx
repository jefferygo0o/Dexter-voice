'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { ChatInput } from './chat-input';
import { ChatMessages, type Message } from './chat-messages';

interface ChatLayoutProps {
  messages: Message[];
  input: string;
  handleInputChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

export function ChatLayout({
  messages,
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
}: ChatLayoutProps) {
  return (
    <aside className="flex flex-col border-l lg:w-full lg:max-w-md">
      <div className="flex-1 overflow-y-auto p-4">
        <ChatMessages messages={messages} isLoading={isLoading} />
      </div>
      <ChatInput
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </aside>
  );
}
