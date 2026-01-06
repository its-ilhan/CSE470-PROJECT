import React, { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { Message } from "@/app/messages/types";
import { User } from "@/app/messages/types";

interface MessageThreadProps {
  messages: Message[];
  user: User | null;
  isLoading: boolean;
  error?: string | null;
}

export default function MessageThread({
  messages,
  user,
  isLoading,
  error,
}: MessageThreadProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
        <div className="text-slate-500 dark:text-slate-400">
          Loading messages...
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
        <div className="text-red-500 dark:text-red-400 max-w-md p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="text-center font-medium mb-2">Error loading messages</p>
          <p className="text-sm text-center">{error}</p>
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1 bg-red-100 dark:bg-red-800 text-red-600 dark:text-red-200 rounded-md text-sm hover:bg-red-200 dark:hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show empty state when no user is selected or no messages
  if (!user) {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
        <div className="text-center text-slate-500 dark:text-slate-400">
          <p className="mb-2">Select a conversation to start messaging</p>
          <p className="text-sm">
            Or start a new conversation from a user's profile
          </p>
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
        <div className="text-center text-slate-500 dark:text-slate-400 max-w-md p-6">
          <p className="mb-2 text-lg font-medium">No messages yet</p>
          <p className="text-sm mb-6">
            Send a message to start a conversation with {user.name}
          </p>
          <div className="p-4 rounded-md bg-slate-100 dark:bg-slate-700 inline-block">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 mx-auto mb-2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
              />
            </svg>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Type a message below to get started
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800">
      <div className="space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.isFromMe ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 ${
                message.isFromMe
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <div
                className={`text-xs mt-1 ${
                  message.isFromMe
                    ? "text-primary-foreground/70"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {message.isFromMe && (
                  <span className="ml-1">{message.isRead ? "· Read" : ""}</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
