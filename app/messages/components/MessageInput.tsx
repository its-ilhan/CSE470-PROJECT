import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Smile, Paperclip } from "lucide-react";

interface MessageInputProps {
  sendMessage: (content: string) => void;
  isSending: boolean;
  conversationId: string | null;
}

export default function MessageInput({
  sendMessage,
  isSending,
  conversationId,
}: MessageInputProps) {
  const [messageText, setMessageText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus the input when conversation changes
  useEffect(() => {
    if (textareaRef.current && conversationId) {
      textareaRef.current.focus();
    }
  }, [conversationId]);

  // Auto-resize the textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "0px";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = scrollHeight + "px";
    }
  }, [messageText]);

  const handleSend = () => {
    if (messageText.trim() && !isSending) {
      sendMessage(messageText);
      setMessageText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-slate-200 dark:border-slate-700">
      <div className="relative flex items-end">
        <Textarea
          ref={textareaRef}
          placeholder="Type a message..."
          className="min-h-[60px] max-h-[160px] resize-none pr-24"
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!conversationId || isSending}
        />
        <div className="absolute bottom-2 right-2 flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="h-8 w-8 text-slate-500"
            disabled={!conversationId || isSending}
          >
            <Smile className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="h-8 w-8 text-slate-500"
            disabled={!conversationId || isSending}
          >
            <Paperclip className="h-5 w-5" />
          </Button>
          <Button
            variant="default"
            size="icon"
            type="button"
            className="h-8 w-8"
            onClick={handleSend}
            disabled={!messageText.trim() || !conversationId || isSending}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
      {isSending && (
        <div className="text-xs text-slate-500 mt-1">Sending message...</div>
      )}
    </div>
  );
}
