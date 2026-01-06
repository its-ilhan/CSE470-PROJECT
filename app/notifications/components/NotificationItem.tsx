import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  Calendar,
  Check,
  FileText,
  MessageSquare,
  MoreHorizontal,
  User,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export interface NotificationType {
  id: string;
  type:
    | "message"
    | "connection_request"
    | "deal_room_invite"
    | "post_mention"
    | "comment"
    | "like"
    | "bid";
  content: string;
  createdAt: string;
  read: boolean;
  sender?: {
    id: string;
    name: string;
    image: string;
    roles?: string[];
    companyName?: string;
  };
  relatedEntity?: {
    type: "post" | "deal_room" | "comment" | "bid" | "funding_request";
    id: string;
  };
}

interface NotificationItemProps {
  notification: NotificationType;
  onMarkAsRead: (id: string) => void;
}

export default function NotificationItem({
  notification,
  onMarkAsRead,
}: NotificationItemProps) {
  const formattedDate = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
  });

  let link = "/notifications";
  if (notification.type === "message") {
    link = notification.sender
      ? `/messages/${notification.sender.id}`
      : "/messages";
  } else if (notification.type === "connection_request") {
    link = notification.sender
      ? `/profile/${notification.sender.id}`
      : "/search";
  } else if (
    notification.type === "deal_room_invite" &&
    notification.relatedEntity
  ) {
    if (notification.relatedEntity.type === "deal_room") {
      link = `/deal-rooms/${notification.relatedEntity.id}`;
    } else if (notification.relatedEntity.type === "funding_request") {
      link = `/deal-rooms/${notification.relatedEntity.id}`;
    }
  } else if (
    notification.type === "post_mention" &&
    notification.relatedEntity
  ) {
    link = `/posts/${notification.relatedEntity.id}`;
  } else if (notification.type === "comment" && notification.relatedEntity) {
    link = `/posts/${notification.relatedEntity.id}`;
  } else if (notification.type === "like" && notification.relatedEntity) {
    link = `/posts/${notification.relatedEntity.id}`;
  } else if (notification.type === "bid" && notification.relatedEntity) {
    if (notification.relatedEntity.type === "funding_request") {
      link = `/deal-rooms/${notification.relatedEntity.id}`;
    } else if (notification.relatedEntity.type === "bid") {
      link = `/deal-rooms/${notification.relatedEntity.id}`;
    }
  }

  const getNotificationIcon = () => {
    switch (notification.type) {
      case "message":
        return <MessageSquare className="h-5 w-5 text-blue-500" />;
      case "connection_request":
        return <User className="h-5 w-5 text-green-500" />;
      case "deal_room_invite":
        return <FileText className="h-5 w-5 text-purple-500" />;
      case "bid":
        return <FileText className="h-5 w-5 text-amber-500" />;
      case "post_mention":
        return <Bell className="h-5 w-5 text-pink-500" />;
      case "comment":
        return <MessageSquare className="h-5 w-5 text-indigo-500" />;
      case "like":
        return <Bell className="h-5 w-5 text-red-500" />;
      default:
        return <Bell className="h-5 w-5 text-slate-500" />;
    }
  };

  return (
    <div
      className={`flex items-start gap-4 p-4 transition-colors ${
        !notification.read ? "bg-slate-50 dark:bg-slate-800/50" : ""
      }`}
    >
      <Avatar className="h-10 w-10 flex-shrink-0">
        {notification.sender ? (
          <>
            <AvatarImage
              src={notification.sender.image}
              alt={notification.sender.name}
            />
            <AvatarFallback>
              {notification.sender.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </>
        ) : (
          <>
            <AvatarImage
              src="/placeholder.svg?height=40&width=40&text=SYS"
              alt="System"
            />
            <AvatarFallback>SYS</AvatarFallback>
          </>
        )}
      </Avatar>

      <div className="flex items-start justify-between gap-2 flex-1">
        <div>
          <h3
            className={`font-semibold ${
              !notification.read ? "text-primary" : ""
            }`}
          >
            {notification.sender && notification.type === "message"
              ? notification.content // For message notifications, just show the content
              : notification.sender
              ? `${notification.sender.name} ${notification.content}`
              : notification.content}
          </h3>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1">
              {getNotificationIcon()}
              <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {notification.type.replace(/_/g, " ")}
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              •
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {formattedDate}
            </span>
          </div>
        </div>
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!notification.read && (
                <DropdownMenuItem onClick={() => onMarkAsRead(notification.id)}>
                  <Check className="mr-2 h-4 w-4" />
                  Mark as read
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild>
                <Link href={link}>
                  <Calendar className="mr-2 h-4 w-4" />
                  View
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
