"use client";

import { useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Calendar,
  Check,
  FileText,
  MessageSquare,
  MoreHorizontal,
  User,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MainNavbar from "@/components/main-navbar";
import Link from "next/link";
import NotificationItem, {
  NotificationType,
} from "./components/NotificationItem";

export default function NotificationsPage() {
  const { data: session, status } = useSession();

  // State for notifications
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [activeTab, setActiveTab] = useState("all");

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Unread count
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications
  const fetchNotifications = useCallback(
    async (resetPage = false) => {
      if (status !== "authenticated") return;

      setIsLoading(true);
      setError(null);

      const newPage = resetPage ? 1 : page;

      try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append("page", newPage.toString());
        params.append("limit", "10");

        if (activeTab !== "all" && activeTab !== "unread") {
          params.append("type", activeTab);
        }

        if (activeTab === "unread") {
          params.append("read", "false");
        }

        const response = await fetch(`/api/notifications?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to fetch notifications");
        }

        const data = await response.json();

        // Update state
        if (resetPage) {
          setNotifications(data.notifications || []);
        } else {
          setNotifications((prev) => [...prev, ...(data.notifications || [])]);
        }

        setUnreadCount(data.unreadCount || 0);
        setPage(newPage + 1);
        setHasMore((data.notifications || []).length === 10);
      } catch (error) {
        console.error("Error fetching notifications:", error);
        setError(error instanceof Error ? error.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    },
    [status, page, activeTab]
  );

  // Mark a notification as read
  const markAsRead = useCallback(
    async (id: string) => {
      if (status !== "authenticated") return;

      try {
        const response = await fetch(`/api/notifications/${id}`, {
          method: "PUT",
        });

        if (!response.ok) {
          throw new Error("Failed to mark notification as read");
        }

        // Update state
        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === id
              ? { ...notification, read: true }
              : notification
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    },
    [status]
  );

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (status !== "authenticated") return;

    try {
      const response = await fetch("/api/notifications", {
        method: "PUT",
      });

      if (!response.ok) {
        throw new Error("Failed to mark all notifications as read");
      }

      // Update state
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, read: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  }, [status]);

  // Load more notifications
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      fetchNotifications();
    }
  }, [isLoading, hasMore, fetchNotifications]);

  // Handle tab change
  const handleTabChange = useCallback(
    (value: string) => {
      setActiveTab(value);
      setPage(1);
      setHasMore(true);
      fetchNotifications(true);
    },
    [fetchNotifications]
  );

  // Fetch notifications on initial load
  useEffect(() => {
    if (status === "authenticated") {
      fetchNotifications(true);
    }
  }, [status, fetchNotifications]);

  // Filter notifications based on active tab
  const filteredNotifications = notifications;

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
            <h1 className="text-xl font-bold mb-2">
              Sign in to view notifications
            </h1>
            <p className="text-slate-500">
              You need to be signed in to access your notifications
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <MainNavbar />

      <main className="flex-1 pt-16 p-4 md:p-6">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Notifications
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Stay updated with your latest activities
              </p>
            </div>
            {unreadCount > 0 && (
              <Button variant="outline" onClick={markAllAsRead}>
                Mark all as read
              </Button>
            )}
          </div>

          <Tabs
            defaultValue="all"
            value={activeTab}
            onValueChange={handleTabChange}
          >
            <div className="flex items-center justify-between mb-6">
              <TabsList>
                <TabsTrigger value="all" className="relative">
                  All
                  {unreadCount > 0 && (
                    <Badge className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                      {unreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="unread">Unread</TabsTrigger>
                <TabsTrigger value="message">Messages</TabsTrigger>
                <TabsTrigger value="connection_request">
                  Connections
                </TabsTrigger>
                <TabsTrigger value="deal_room_invite">Deal Rooms</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value={activeTab} className="mt-0">
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                {error ? (
                  <CardContent className="p-6 text-center">
                    <p className="text-red-500">{error}</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => fetchNotifications(true)}
                    >
                      Try Again
                    </Button>
                  </CardContent>
                ) : isLoading && notifications.length === 0 ? (
                  <CardContent className="p-6 text-center">
                    <p className="text-slate-500">Loading notifications...</p>
                  </CardContent>
                ) : filteredNotifications.length > 0 ? (
                  <>
                    <CardContent className="p-0">
                      <div className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredNotifications.map((notification) => (
                          <NotificationItem
                            key={notification.id}
                            notification={notification}
                            onMarkAsRead={markAsRead}
                          />
                        ))}
                      </div>
                    </CardContent>

                    {hasMore && (
                      <div className="p-4 text-center">
                        <Button
                          variant="outline"
                          onClick={loadMore}
                          disabled={isLoading}
                        >
                          {isLoading ? "Loading..." : "Load More"}
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  <CardHeader>
                    <CardTitle className="text-center">
                      No notifications
                    </CardTitle>
                  </CardHeader>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
