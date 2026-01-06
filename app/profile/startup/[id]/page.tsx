"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Award,
  Building,
  Edit,
  Globe,
  Mail,
  MapPin,
  Share2,
  MessageSquare,
  RefreshCw,
  Plus,
  Calendar,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { ClipLoader } from "react-spinners";
import ConnectionButton from "@/components/ConnectionButton";
import PostCard from "@/components/post-card";

export default function StartupProfile() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [postsLoading, setPostsLoading] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState({
    isConnected: false,
    hasPendingRequest: false,
    hasReceivedRequest: false,
  });
  const params = useParams();
  const id = params?.id;
  const { data: session, status } = useSession();
  const { toast } = useToast();
  const router = useRouter();

  async function fetchUserProfile() {
    setLoading(true);
    const response = await fetch(`/api/profile/get-profile/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch user profile");
    }
    const data = await response.json();
    setLoading(false);
    return data;
  }

  async function fetchConnectionStatus() {
    if (!session?.user?.id || !id) return;

    const response = await fetch("/api/connections", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch connection status");
    }

    const data = await response.json();
    setConnectionStatus({
      isConnected: data.connections.some((conn: any) => conn._id === id),
      hasPendingRequest: data.sentRequests.some((req: any) => req._id === id),
      hasReceivedRequest: data.receivedRequests.some(
        (req: any) => req._id === id
      ),
    });
  }

  const fetchPosts = async () => {
    if (!id) return;
    setPostsLoading(true);
    try {
      const response = await fetch(`/api/posts?userId=${id}`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    try {
      fetchUserProfile()
        .then((data) => {
          setUser(data);
        })
        .catch((error) => {
          console.error("Error fetching user profile:", error);
          toast({
            title: "Error",
            description: "Failed to fetch user profile.",
            variant: "destructive",
          });
        });

      if (status === "authenticated" && session.user.id !== id) {
        fetchConnectionStatus();
      }

      fetchPosts();
    } catch (error) {
      console.error("Error:", error);
    }
  }, [id, status, session]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <ClipLoader size={48} color="#4f46e5" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <main className="flex-1">
        <div className="relative h-48 w-full bg-gradient-to-r from-primary/20 to-primary/40 md:h-64">
          <div className="absolute -bottom-16 left-4 flex items-end md:left-6">
            <div className="h-32 w-32 overflow-hidden rounded-xl border-4 border-white bg-white shadow-md dark:border-slate-800 dark:bg-slate-800 md:h-36 md:w-36">
              <img
                src={
                  (user && user.image) ||
                  "/placeholder.svg?height=144&width=144&text=TN"
                }
                alt="Profile Picture"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-4 pt-20 md:px-6 md:pt-24">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {user && user.companyName}
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                {(user && user.company && user.company.tagline) || ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                {user && user.company?.industry && (
                  <div className="flex items-center gap-1">
                    <Building className="h-4 w-4" />
                    <span>{(user && user.company.industry) || ""}</span>
                  </div>
                )}

                {user && user.company?.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{user.company.location || ""}</span>
                  </div>
                )}

                {user && user.company && user.company.website && (
                  <div className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    <a
                      href={user.company.website}
                      target="_blank"
                      className="text-primary hover:underline"
                    >
                      {user.company.website}
                    </a>
                  </div>
                )}

                {user && user.company && user.company.contactEmail && (
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    <a
                      href={`mailto:${user && user.company.contactEmail}`}
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {user && user.company.contactEmail}
                    </a>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    const currentUrl = window.location.href;
                    navigator.clipboard
                      .writeText(currentUrl)
                      .then(() => {
                        toast({
                          title: "Copied!",
                          description: "URL copied to clipboard.",
                          variant: "default",
                        });
                      })
                      .catch((err) => {
                        console.error("Failed to copy URL:", err);
                        toast({
                          title: "Error",
                          description: "Failed to copy URL.",
                          variant: "destructive",
                        });
                      });
                  }
                }}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              {status === "authenticated" && session.user.id !== id && (
                <>
                  <ConnectionButton
                    targetUserId={id as string}
                    isConnected={connectionStatus.isConnected}
                    hasPendingRequest={connectionStatus.hasPendingRequest}
                    hasReceivedRequest={connectionStatus.hasReceivedRequest}
                    onConnectionChange={fetchConnectionStatus}
                  />
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={() => {
                      router.push(`/messages?recipient=${id}`);
                    }}
                  >
                    <MessageSquare className="h-4 w-4" />
                    Message
                  </Button>
                </>
              )}
              {status === "authenticated" &&
                session.user.roles &&
                session.user.id === id && (
                  <Link href={`/profile/${session?.user?.roles[0]}/edit`}>
                    <Button size="sm" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit Profile
                    </Button>
                  </Link>
                )}
            </div>
          </div>

          <Tabs defaultValue="overview" className="mt-8">
            <TabsList className="grid w-full grid-cols-4 md:w-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
              <TabsTrigger value="product">Product</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-6">
              <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                  <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                    <CardHeader>
                      <CardTitle>About {user && user.companyName}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p>
                        {user && user.company && user.company.about
                          ? user.company.about
                          : "No description available"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="mt-6 backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                    <CardHeader>
                      <CardTitle>Product Showcase</CardTitle>
                      {user?.product?.productName && (
                        <CardDescription>
                          {user.product.productName}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      {user?.product?.productDescription && (
                        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                          {user.product.productDescription}
                        </p>
                      )}

                      {/* Main Product Screenshot */}
                      {user?.product?.productScreenshots?.[0] ? (
                        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                          <img
                            src={user.product.productScreenshots[0]}
                            alt={
                              user?.product?.productName || "Product Screenshot"
                            }
                            className="w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                          <div className="flex items-center justify-center h-64 text-slate-400">
                            <div className="text-center">
                              <svg
                                className="mx-auto h-12 w-12 mb-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              <p className="text-sm">
                                No product image available
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Additional Screenshots */}
                      {user?.product?.productScreenshots?.length > 1 && (
                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                          {user.product.productScreenshots
                            .slice(1, 4)
                            .map((screenshot: string, i: number) => (
                              <div
                                key={i}
                                className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                              >
                                <img
                                  src={screenshot}
                                  alt={`${
                                    user.product.productName || "Product"
                                  } Screenshot ${i + 2}`}
                                  className="w-full h-48 object-cover"
                                />
                              </div>
                            ))}
                        </div>
                      )}

                      {/* If no additional screenshots, show empty state */}
                      {(!user?.product?.productScreenshots ||
                        user.product.productScreenshots.length <= 1) && (
                        <div className="mt-4 text-center py-8">
                          <p className="text-slate-500 dark:text-slate-400 text-sm">
                            {status === "authenticated" &&
                            session.user.id === id
                              ? "Add more product screenshots to showcase your features."
                              : "No additional product images available."}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                    <CardHeader>
                      <CardTitle>Company Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          Founded
                        </h3>
                        <p>
                          {user && user.company && user.company.founded
                            ? user.company.founded
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          Company Stage
                        </h3>
                        <p>
                          {user && user.company && user.company.fundingStage
                            ? user.company.fundingStage
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          Team Size
                        </h3>
                        <p>
                          {user && user.team ? user.team.length : 0} employees
                        </p>
                      </div>
                      {/* <div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Funding Raised
												</h3>
												<p>$4.5M</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Current Raise
												</h3>
												<p>Seeking $10M Series B</p>
											</div> */}
                    </CardContent>
                  </Card>

                  {/* <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
										<CardHeader>
											<CardTitle>Key Metrics</CardTitle>
										</CardHeader>
										<CardContent className="space-y-4">
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													ARR
												</h3>
												<p>$2.4M</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													YoY Growth
												</h3>
												<p>187%</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Customers
												</h3>
												<p>52 enterprise clients</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													CAC
												</h3>
												<p>$12,500</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													LTV
												</h3>
												<p>$125,000</p>
											</div>
										</CardContent>
									</Card> */}
                </div>
              </div>
            </TabsContent>
            <TabsContent value="team" className="mt-6">
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle>Leadership Team</CardTitle>
                  <CardDescription>
                    Meet the people behind {user && user.companyName}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {user?.team && user.team.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {user.team.map((member: any, i: any) => (
                        <div
                          key={i}
                          className="flex flex-col items-center rounded-lg border border-slate-200 p-4 text-center dark:border-slate-700"
                        >
                          <div className="mb-4 h-24 w-24 overflow-hidden rounded-full">
                            <img
                              src={`${
                                member.image ||
                                `/placeholder.svg?height=96&width=96&text=${
                                  member.name.split(" ")[0][0]
                                }${member.name.split(" ")[1]?.[0] || ""}`
                              }`}
                              alt={member.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <h3 className="font-semibold">{member.name}</h3>
                          <p className="mb-2 text-sm text-primary">
                            {member.role}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            {member.bio}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="mb-4 text-slate-400">
                        <svg
                          className="mx-auto h-12 w-12"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                        No Team Information
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 mb-4">
                        {status === "authenticated" && session.user.id === id
                          ? "Add your team members to showcase the people behind your startup."
                          : "This startup hasn't shared their team information yet."}
                      </p>
                      {status === "authenticated" && session.user.id === id && (
                        <Button asChild variant="outline">
                          <Link href="/profile/startup/edit">
                            Add Team Members
                          </Link>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="product" className="mt-6">
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle>
                    {user?.product?.productName || "Product Features"}
                  </CardTitle>
                  <CardDescription>
                    {user?.product?.productDescription ||
                      "Explore the key features of our product"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Problem and Solution Section */}
                  {(user?.product?.problem || user?.product?.solution) && (
                    <div className="mb-8 grid gap-6 md:grid-cols-2">
                      {user?.product?.problem && (
                        <div className="rounded-lg border border-slate-200 p-6 dark:border-slate-700">
                          <h3 className="text-xl font-semibold mb-4">
                            The Problem
                          </h3>
                          <p className="text-slate-600 dark:text-slate-300">
                            {user.product.problem}
                          </p>
                        </div>
                      )}
                      {user?.product?.solution && (
                        <div className="rounded-lg border border-slate-200 p-6 dark:border-slate-700">
                          <h3 className="text-xl font-semibold mb-4">
                            Our Solution
                          </h3>
                          <p className="text-slate-600 dark:text-slate-300">
                            {user.product.solution}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Key Features Section */}
                  {user?.product?.keyFeatures &&
                    user.product.keyFeatures.length > 0 && (
                      <div className="mb-8">
                        <h3 className="text-xl font-semibold mb-4">
                          Key Features
                        </h3>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                          {user.product.keyFeatures
                            .filter(
                              (feature: string) =>
                                feature && feature.trim() !== ""
                            )
                            .map((feature: string, i: number) => (
                              <div
                                key={i}
                                className="flex flex-col rounded-lg border border-slate-200 p-4 dark:border-slate-700"
                              >
                                <div className="mb-3 rounded-full bg-primary/10 p-2 w-10 h-10 flex items-center justify-center">
                                  <span className="font-semibold text-primary">
                                    {i + 1}
                                  </span>
                                </div>
                                <p className="text-slate-600 dark:text-slate-300">
                                  {feature}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                  {/* Screenshots Gallery */}
                  {user?.product?.productScreenshots &&
                    user.product.productScreenshots.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-xl font-semibold mb-4">
                          Product Gallery
                        </h3>
                        <div className="grid gap-6">
                          {user.product.productScreenshots.map(
                            (screenshot: string, i: number) => (
                              <div
                                key={i}
                                className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                              >
                                <img
                                  src={screenshot}
                                  alt={`${
                                    user?.product?.productName || "Product"
                                  } Screenshot ${i + 1}`}
                                  className="w-full object-contain"
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Default Features if no user product data */}
                  {(!user?.product?.keyFeatures ||
                    user.product.keyFeatures.length === 0) &&
                    (!user?.product?.productScreenshots ||
                      user.product.productScreenshots.length === 0) && (
                      <div className="text-center py-12">
                        <div className="mb-4 text-slate-400">
                          <svg
                            className="mx-auto h-12 w-12"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M9 9l3-3 3 3"
                            />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                          No Product Information
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-4">
                          This startup hasn't added detailed product information
                          yet.
                        </p>
                        {status === "authenticated" &&
                          session.user.id === id && (
                            <Button asChild variant="outline">
                              <Link href="/profile/startup/edit">
                                Add Product Details
                              </Link>
                            </Button>
                          )}
                      </div>
                    )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="posts" className="mt-6">
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle>Posts</CardTitle>
                  <CardDescription>
                    Latest posts from this startup
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {postsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <ClipLoader size={32} color="#4f46e5" />
                    </div>
                  ) : posts.length > 0 ? (
                    <div className="space-y-6">
                      {posts.map((post) => (
                        <PostCard
                          key={post._id}
                          post={{
                            ...post,
                            user: {
                              ...post.user,
                              name: user?.companyName || post.user.name,
                              image: user?.image || post.user.image,
                            },
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <svg
                          className="h-8 w-8 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                        No Posts Yet
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 mb-4">
                        {status === "authenticated" && session.user.id === id
                          ? "Share your startup's journey by creating your first post."
                          : "This startup hasn't shared any posts yet."}
                      </p>
                      {status === "authenticated" && session.user.id === id && (
                        <Button asChild variant="outline">
                          <Link href="/posts/create">
                            Create Your First Post
                          </Link>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9"
          onClick={() => {}}
          disabled={false}
        >
          <RefreshCw className={`h-4 w-4`} />
        </Button>
        <Button asChild>
          <Link href="/posts/create">
            <Plus className="h-4 w-4 mr-2" />
            Create Post
          </Link>
        </Button>
      </div>
    </div>
  );
}
