import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Paperclip, Image, AlertTriangle, LockIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "@/components/ui/use-toast";

interface ChatMessage {
  _id: string;
  sender: {
    _id: string;
    name: string;
    image?: string;
  };
  content: string;
  attachments: string[];
  createdAt: string;
}

interface DealRoomChatProps {
  fundingRequestId: string;
}

export default function DealRoomChat({ fundingRequestId }: DealRoomChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Function to fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/deal-rooms/${fundingRequestId}/chat`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Error response:", response.status, errorData);

        if (response.status === 401) {
          toast({
            title: "Unauthorized",
            description: "Please sign in to access the chat.",
            variant: "destructive",
          });
          return;
        }

        if (response.status === 403) {
          setAccessDenied(true);
          toast({
            title: "Access Denied",
            description:
              "You don't have permission to access this chat. Only participants in this deal can view messages.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        throw new Error(errorData.error || "Failed to fetch messages");
      }

      // If we successfully fetched, we have access
      setAccessDenied(false);
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast({
        title: "Error",
        description: "Failed to load chat messages. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [fundingRequestId]);

  // Initial fetch of messages
  useEffect(() => {
    fetchMessages();

    // Poll for new messages every 30 seconds
    const intervalId = setInterval(fetchMessages, 30000);

    return () => clearInterval(intervalId);
  }, [fetchMessages]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle sending a new message
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      setSending(true);

      const response = await fetch(`/api/deal-rooms/${fundingRequestId}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newMessage,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Error response:", response.status, errorData);

        if (response.status === 401) {
          toast({
            title: "Unauthorized",
            description: "Please sign in to send messages.",
            variant: "destructive",
          });
          return;
        }

        if (response.status === 403) {
          toast({
            title: "Access Denied",
            description:
              "You don't have permission to send messages in this chat. Only participants in this deal can send messages.",
            variant: "destructive",
          });
          return;
        }

        throw new Error(errorData.error || "Failed to send message");
      }

      const data = await response.json();
      setMessages([...messages, data.message]);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  // Handle file upload
  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In a real app, you would upload the file to a storage service
    // and then include the URL in the message attachments

    toast({
      title: "File Upload",
      description:
        "File upload functionality will be implemented in a future update.",
    });
  };

  if (loading && messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
        <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-lg flex flex-col items-center mb-4">
          <LockIcon className="h-12 w-12 text-amber-500 mb-2" />
          <h3 className="text-lg font-semibold text-amber-700 dark:text-amber-400">
            Access Restricted
          </h3>
          <p className="text-amber-600 dark:text-amber-300 mt-2">
            You don't have permission to access this chat. Only participants in
            this deal can view and send messages.
          </p>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          To gain access, you need to be either the startup owner or an investor
          with a bid on this funding request.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] border rounded-md">
      {/* Chat messages */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
            <Send className="h-12 w-12 stroke-1 mb-2" />
            <p className="font-medium">No messages yet</p>
            <p className="text-sm">
              Start the conversation with the startup or investors
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`flex ${
                  message.sender._id === session?.user?.id
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div className="flex items-start max-w-[80%]">
                  {message.sender._id !== session?.user?.id && (
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarImage
                        src={
                          message.sender.image ||
                          "/placeholder.svg?height=32&width=32"
                        }
                        alt={message.sender.name}
                      />
                      <AvatarFallback>
                        {message.sender.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div>
                    {message.sender._id !== session?.user?.id && (
                      <p className="text-xs text-slate-500 mb-1">
                        {message.sender.name}
                      </p>
                    )}
                    <div
                      className={`rounded-lg p-3 ${
                        message.sender._id === session?.user?.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      {message.attachments &&
                        message.attachments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {message.attachments.map((attachment, i) => (
                              <a
                                key={i}
                                href={attachment}
                                className="flex items-center text-xs underline opacity-80 hover:opacity-100"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Paperclip className="h-3 w-3 mr-1" />
                                Attachment {i + 1}
                              </a>
                            ))}
                          </div>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message input */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <Textarea
            placeholder="Type your message..."
            className="min-h-[60px] resize-none"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={handleFileUpload}
              className="h-10 w-10"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button
              type="submit"
              size="icon"
              onClick={handleSendMessage}
              className="h-10 w-10"
              disabled={!newMessage.trim() || sending}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
}
