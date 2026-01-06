import React from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

interface ConversationType {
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

interface ConversationListProps {
  conversations: ConversationType[];
  activeConversation: string | null;
  openConversation: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
}

export default function ConversationList({
  conversations,
  activeConversation,
  openConversation,
  searchQuery,
  setSearchQuery,
  isLoading,
}: ConversationListProps) {
  const filteredConversations = conversations.filter((convo) =>
    convo.withUser.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadConversations = conversations.filter(
    (convo) => convo.unreadCount > 0
  );

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Messages</h1>
          <Button variant="ghost" size="icon">
            <Edit className="h-5 w-5" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search messages..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="flex-1">
        <div className="px-4 pt-2">
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1">
              All
            </TabsTrigger>
            <TabsTrigger value="unread" className="flex-1">
              Unread
              {unreadConversations.length > 0 && (
                <span className="ml-1 text-xs bg-primary text-white rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadConversations.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="starred" className="flex-1">
              Starred
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="all" className="flex-1 overflow-auto">
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading ? (
              <div className="p-4 text-center text-slate-500">
                Loading conversations...
              </div>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((convo) => (
                <ConversationItem
                  key={convo.id}
                  conversation={convo}
                  isActive={activeConversation === convo.withUser.id}
                  onClick={() => openConversation(convo.withUser.id)}
                />
              ))
            ) : (
              <div className="p-4 text-center text-slate-500">
                {searchQuery
                  ? "No conversations match your search"
                  : "No conversations yet"}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="unread" className="flex-1 overflow-auto">
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading ? (
              <div className="p-4 text-center text-slate-500">
                Loading conversations...
              </div>
            ) : unreadConversations.length > 0 ? (
              unreadConversations.map((convo) => (
                <ConversationItem
                  key={convo.id}
                  conversation={convo}
                  isActive={activeConversation === convo.withUser.id}
                  onClick={() => openConversation(convo.withUser.id)}
                />
              ))
            ) : (
              <div className="p-4 text-center text-slate-500">
                No unread messages
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="starred" className="flex-1 overflow-auto">
          <div className="p-4 text-center text-slate-500">
            No starred conversations yet
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ConversationItemProps {
  conversation: ConversationType;
  isActive: boolean;
  onClick: () => void;
}

function ConversationItem({
  conversation,
  isActive,
  onClick,
}: ConversationItemProps) {
  const { withUser, lastMessage, unreadCount } = conversation;

  // Format date for display
  const formattedDate = lastMessage.createdAt
    ? formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: true })
    : "";

  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${
        isActive ? "bg-slate-100 dark:bg-slate-800" : ""
      } ${unreadCount > 0 ? "font-semibold" : ""}`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="h-12 w-12 flex-shrink-0">
          <AvatarImage src={withUser.image} alt={withUser.name} />
          <AvatarFallback>
            {withUser.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div className="font-medium truncate">{withUser.name}</div>
            <div className="text-xs text-slate-500">{formattedDate}</div>
          </div>
          {withUser.role && (
            <div className="text-xs text-slate-500 mt-0.5">
              {withUser.role}
              {withUser.companyName && `, ${withUser.companyName}`}
            </div>
          )}
          <div
            className={`text-sm mt-1 truncate ${
              unreadCount > 0
                ? "text-slate-900 dark:text-slate-100"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {lastMessage.isFromMe && "You: "}
            {lastMessage.content}
          </div>
        </div>

        {unreadCount > 0 && (
          <div className="bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center flex-shrink-0">
            {unreadCount}
          </div>
        )}
      </div>
    </div>
  );
}
