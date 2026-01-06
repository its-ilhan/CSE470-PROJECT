"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import MainNavbar from "@/components/main-navbar";
import ConversationList from "./components/ConversationList";
import MessageThread from "./components/MessageThread";
import MessageInput from "./components/MessageInput";
import ConversationHeader from "./components/ConversationHeader";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface Conversation {
  id: string;
  withUser: {
    id: string;
    name: string;
    image: string;
    role?: string;
    companyName?: string;
  };
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
    isFromMe: boolean;
  };
  unreadCount: number;
}

interface Message {
  id: string;
  content: string;
  isFromMe: boolean;
  sender: {
    id: string;
    name: string;
    image: string;
  };
  createdAt: string;
  isRead: boolean;
}

interface User {
  id: string;
  name: string;
  image: string;
  role?: string;
  companyName?: string;
}

export default function MessagesPage() {
  const { data: session, status } = useSession();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const searchParams = useSearchParams();
  const router = useRouter();

  // State for conversations and messages
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // State for UI
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null
  );
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileConversation, setShowMobileConversation] = useState(false);

  // Loading states
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Error states
  const [conversationsError, setConversationsError] = useState<string | null>(
    null
  );
  const [messagesError, setMessagesError] = useState<string | null>(null);

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    if (status !== "authenticated") return;

    setIsLoadingConversations(true);
    setConversationsError(null);

    try {
      const response = await fetch("/api/messages");

      if (!response.ok) {
        throw new Error("Failed to fetch conversations");
      }

      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      setConversationsError(
        error instanceof Error ? error.message : "An error occurred"
      );
    } finally {
      setIsLoadingConversations(false);
    }
  }, [status]);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(
    async (conversationId: string, userId: string | null = null) => {
      if (!conversationId || status !== "authenticated") return;

      setIsLoadingMessages(true);
      setMessagesError(null);

      try {
        console.log(
          "Fetching messages for:",
          conversationId,
          "User ID:",
          userId
        );

        // Try to fetch messages using the conversation ID
        const response = await fetch(`/api/messages/${conversationId}`);

        if (!response.ok) {
          // If 404, either this is a new conversation or the ID is a user ID
          if (response.status === 404) {
            // Set messages to empty array and don't show an error
            setMessages([]);

            // Determine which ID to use for user info - prefer userId if available
            const userIdToFetch = userId || conversationId;

            try {
              console.log(`Fetching user with ID: ${userIdToFetch}`);

              // First try the regular user API
              let userResponse = await fetch(`/api/users/${userIdToFetch}`);

              // If that fails, try the debug API
              if (!userResponse.ok) {
                console.log("Regular user API failed, trying debug API");
                userResponse = await fetch(`/api/debug/user/${userIdToFetch}`);
              }

              if (!userResponse.ok) {
                console.error(
                  `Failed to fetch user with status: ${userResponse.status}`
                );
                const errorData = await userResponse.json().catch(() => ({}));
                console.error("Error data:", errorData);
                throw new Error(
                  `Failed to load user information: ${
                    errorData.error || userResponse.statusText
                  }`
                );
              }

              const userData = await userResponse.json();
              if (!userData?.user) {
                console.error("Invalid user data received:", userData);
                throw new Error("Invalid user data received from server");
              }

              const user: User = {
                id: userData.user.id,
                name: userData.user.name || "Unknown User",
                image:
                  userData.user.image ||
                  `/placeholder.svg?height=40&width=40&text=${
                    userData.user.name?.charAt(0) || "?"
                  }`,
                role: userData.user.roles?.[0] || "",
                companyName: userData.user.companyName || "",
              };
              setCurrentUser(user);
            } catch (userError) {
              console.error("Error fetching user profile:", userError);
              setMessagesError(
                "Could not load user information. Please try again later."
              );
            }
            setIsLoadingMessages(false);
            return;
          }

          throw new Error(`Failed to fetch messages: ${response.statusText}`);
        }

        const data = await response.json();
        setMessages(data.messages || []);
        setCurrentUser(data.user || null);
      } catch (error) {
        console.error("Error fetching messages:", error);
        setMessagesError(
          error instanceof Error ? error.message : "An error occurred"
        );
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [status]
  );

  // Send a message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!activeConversation || !content.trim() || status !== "authenticated")
        return;

      setIsSendingMessage(true);

      try {
        console.log(
          "Sending message to:",
          activeConversation,
          "Content:",
          content.substring(0, 20) + (content.length > 20 ? "..." : "")
        );

        // For sending messages, we should always use the user ID (activeUserId or activeConversation)
        // This ensures we're properly directing the message to the right user
        const recipientId = activeUserId || activeConversation;

        const response = await fetch("/api/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            recipientId,
            content,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Failed to send message:", errorData);
          throw new Error(
            `Failed to send message: ${errorData.error || response.statusText}`
          );
        }

        // Refresh messages and conversations
        await fetchMessages(activeConversation, activeUserId);
        await fetchConversations();
      } catch (error) {
        console.error("Error sending message:", error);
        // Show error toast or notification
      } finally {
        setIsSendingMessage(false);
      }
    },
    [
      activeConversation,
      activeUserId,
      status,
      fetchMessages,
      fetchConversations,
    ]
  );

  // Mark conversation as read
  const markAsRead = useCallback(
    async (conversationId: string) => {
      if (!conversationId || status !== "authenticated") return;

      try {
        await fetch(`/api/messages/${conversationId}`, {
          method: "PUT",
        });

        // Update conversations list to reflect read status
        await fetchConversations();
      } catch (error) {
        console.error("Error marking conversation as read:", error);
      }
    },
    [status, fetchConversations]
  );

  // Handle opening a conversation
  const openConversation = useCallback(
    (id: string, userId: string | null = null) => {
      console.log("Opening conversation with ID:", id, "UserId:", userId);
      if (userId) {
        // If userId is provided, use that for API calls instead of the conversation ID
        setActiveConversation(userId);
        setActiveUserId(userId);
      } else {
        setActiveConversation(id);
        setActiveUserId(null);
      }
      setShowMobileConversation(true);

      // Always use userId for fetching if available (from profile clicks)
      fetchMessages(userId || id, userId);

      // For marking as read, we should use the conversation ID
      markAsRead(id);
    },
    [fetchMessages, markAsRead]
  );

  // Handle going back to conversation list on mobile
  const handleBack = useCallback(() => {
    setShowMobileConversation(false);
  }, []);

  // Handle recipient from query params
  useEffect(() => {
    const recipientId = searchParams.get("recipient");
    if (recipientId && status === "authenticated") {
      console.log("Opening message with recipient:", recipientId);

      // Check if we already have a conversation with this user
      // Important: Compare with withUser.id, not conversation.id
      const existingConversation = conversations.find(
        (conv) => conv.withUser.id === recipientId
      );

      if (existingConversation) {
        console.log(
          "Found existing conversation:",
          existingConversation.id,
          "with user:",
          recipientId
        );
        // When coming from a profile, always use the recipient ID, not the conversation ID
        // This ensures the API calls use the correct user ID
        setActiveConversation(recipientId);
        setActiveUserId(recipientId);
        setShowMobileConversation(true);

        // Call fetchMessages with the recipient ID to ensure we get the correct conversation
        fetchMessages(recipientId, recipientId);

        // But still mark existing conversation as read
        markAsRead(existingConversation.id);
      } else if (recipientId) {
        console.log("Creating new conversation with:", recipientId);
        // For new conversations, recipientId is the user ID
        setActiveConversation(recipientId);
        setActiveUserId(recipientId);
        setShowMobileConversation(true);
        setMessages([]); // Clear any previous messages

        // Load user info for the header
        fetch(`/api/users/${recipientId}`)
          .then((res) => {
            if (!res.ok) {
              console.error(`Failed to fetch user with status: ${res.status}`);
              throw new Error(
                `Failed to fetch user information: ${res.statusText}`
              );
            }
            return res.json();
          })
          .then((data) => {
            if (data?.user) {
              // The API now returns a properly formatted user object
              setCurrentUser({
                id: data.user.id,
                name: data.user.name || "Unknown User",
                image:
                  data.user.image ||
                  `/placeholder.svg?height=40&width=40&text=${
                    data.user.name?.charAt(0) || "?"
                  }`,
                role: data.user.roles?.[0] || "",
                companyName: data.user.companyName || "",
              });
            } else {
              console.error("Invalid user data received:", data);
              throw new Error("Invalid user data received from server");
            }
          })
          .catch((err) => {
            console.error("Failed to fetch recipient info:", err);
            // Show error in the conversation area
            setMessagesError(
              "Could not load user information. Please try again later."
            );
          });

        // Clear the recipient from URL to avoid reopening on refresh
        const newUrl = window.location.pathname;
        router.replace(newUrl);
      }
    }
  }, [
    searchParams,
    status,
    conversations,
    openConversation,
    router,
    setMessagesError,
    fetchMessages,
    markAsRead,
  ]);

  // Fetch conversations on initial load
  useEffect(() => {
    if (status === "authenticated") {
      fetchConversations();
    }
  }, [status, fetchConversations]);

  // Polling for new messages (every 10 seconds)
  useEffect(() => {
    if (!activeConversation || status !== "authenticated") return;

    const interval = setInterval(() => {
      fetchMessages(activeConversation, activeUserId);
      fetchConversations();
    }, 10000);

    return () => clearInterval(interval);
  }, [
    activeConversation,
    activeUserId,
    status,
    fetchMessages,
    fetchConversations,
  ]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
        <MainNavbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="text-slate-500">Loading...</div>
        </main>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
        <MainNavbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-xl font-bold mb-2">Sign in to view messages</h1>
            <p className="text-slate-500">
              You need to be signed in to access your messages
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <MainNavbar />

      <main className="flex-1 pt-16">
        <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row">
          {/* Conversation List - Hidden on mobile when a conversation is open */}
          <div
            className={`w-full md:w-80 md:flex-shrink-0 border-r border-slate-200 dark:border-slate-700 ${
              showMobileConversation ? "hidden md:block" : "block"
            }`}
          >
            <ConversationList
              conversations={conversations}
              activeConversation={activeConversation}
              openConversation={openConversation}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isLoading={isLoadingConversations}
            />
          </div>

          {/* Message Thread - Shown on mobile only when a conversation is selected */}
          <div
            className={`flex-1 flex flex-col ${
              !showMobileConversation ? "hidden md:flex" : "flex"
            }`}
          >
            <ConversationHeader
              user={currentUser}
              onBack={handleBack}
              isMobile={isMobile}
            />

            <MessageThread
              messages={messages}
              user={currentUser}
              isLoading={isLoadingMessages}
              error={messagesError}
            />

            <MessageInput
              sendMessage={sendMessage}
              isSending={isSendingMessage}
              conversationId={activeConversation}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
