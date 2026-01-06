"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ResponsiveContainer } from "@/components/responsive-container";
import { ArrowLeft, Info } from "lucide-react";
import MainNavbar from "@/components/main-navbar";
import Link from "next/link";
import { useSession } from "next-auth/react";
import DealRoomChat from "@/components/deal-room/chat";
import { ClipLoader } from "react-spinners";
import { toast } from "@/components/ui/use-toast";

// Import our modular components
import DealRoomOverview from "@/components/deal-room/overview";
import DealRoomDocuments from "@/components/deal-room/documents";
import DealRoomBids from "@/components/deal-room/bids";
import DealRoomSidebar from "@/components/deal-room/sidebar";
import BidForm from "@/components/deal-room/bid-form";
import Image from "next/image";

export default function DealRoomPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;

  const [fundingRequest, setFundingRequest] = useState<any>(null);
  const [startup, setStartup] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [showBidForm, setShowBidForm] = useState(false);

  const { data: session, status } = useSession();

  // Format date helper function
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const fetchFundingRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/deal-rooms/${requestId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch funding request");
      }

      const data = await response.json();
      setFundingRequest(data.fundingRequest);
      setStartup(data.fundingRequest.startupId);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching funding request:", error);
      setError("Failed to load funding request details");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (requestId) {
      fetchFundingRequestDetails();
    }
  }, [requestId]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
        <MainNavbar />
        <main className="flex-1 pt-16 p-4 md:p-6">
          <ResponsiveContainer>
            <div className="flex items-center mb-6">
              <Button variant="ghost" size="sm" className="mr-2" asChild>
                <Link href="/deal-rooms">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
            </div>
            <div className="flex items-center justify-center h-[60vh]">
              <ClipLoader size={48} color="#4f46e5" />
            </div>
          </ResponsiveContainer>
        </main>
      </div>
    );
  }

  if (error || !fundingRequest || !startup) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
        <MainNavbar />
        <main className="flex-1 pt-16 p-4 md:p-6">
          <ResponsiveContainer>
            <div className="flex items-center mb-6">
              <Button variant="ghost" size="sm" className="mr-2" asChild>
                <Link href="/deal-rooms">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
            </div>
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-12">
                <Info className="h-12 w-12 text-slate-400 mb-4" />
                <h2 className="text-2xl font-bold mb-2">
                  Funding Request Not Found
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                  {error ||
                    "The funding request you're looking for doesn't exist or has been removed."}
                </p>
                <Button asChild>
                  <Link href="/deal-rooms">View All Opportunities</Link>
                </Button>
              </CardContent>
            </Card>
          </ResponsiveContainer>
        </main>
      </div>
    );
  }

  const userType = session?.user?.roles?.[0] ?? null;
  const isStartup = userType === "startup";
  const isInvestor = userType === "investor";

  // Check if deal is already accepted
  const isDealAccepted =
    fundingRequest.status === "funded" || fundingRequest.acceptedBidId;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <MainNavbar />

      <main className="flex-1 pt-16">
        <ResponsiveContainer className="py-6">
          <div className="flex items-center mb-6">
            <Button variant="ghost" size="sm" className="mr-2" asChild>
              <Link href="/deal-rooms">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Link>
            </Button>
            <h1 className="text-2xl font-bold truncate">
              {fundingRequest.title}
            </h1>
            {fundingRequest.status === "funded" && (
              <Badge className="ml-2 bg-green-500">Funded</Badge>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-6">
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
                <div className="px-6 pt-6 pb-0">
                  <div className="flex items-center gap-4">
                    {startup && (
                      <Image
                        src={startup.logo || "/placeholder.svg"}
                        alt={startup.companyName}
                        width={64}
                        height={64}
                        className="rounded-full"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold">
                          {startup.companyName}
                        </h2>
                        <Badge>{fundingRequest.stage}</Badge>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 truncate">
                        {startup.tagline}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                        <span>{formatDate(fundingRequest.createdAt)}</span>
                        <span className="hidden sm:inline">•</span>
                        <span>
                          Expires: {formatDate(fundingRequest.expiresAt)}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span>{fundingRequest.views} views</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <Tabs
                    defaultValue="overview"
                    value={activeTab}
                    onValueChange={setActiveTab}
                  >
                    <div className="overflow-x-auto">
                      <TabsList className="mb-6 w-full flex-nowrap">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="documents">Documents</TabsTrigger>
                        <TabsTrigger id="bids-tab" value="bids">
                          Bids ({fundingRequest.bids.length})
                        </TabsTrigger>
                        <TabsTrigger value="chat">Chat</TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="overview" className="space-y-6">
                      <DealRoomOverview
                        startup={startup}
                        description={fundingRequest.description}
                        isInvestor={isInvestor}
                        isDealAccepted={isDealAccepted}
                        onShowBidForm={() => setShowBidForm(true)}
                      />
                    </TabsContent>

                    <TabsContent value="documents" className="space-y-6">
                      <DealRoomDocuments
                        documents={fundingRequest.documents}
                        requestId={requestId}
                        refreshData={fetchFundingRequestDetails}
                        isStartup={isStartup}
                      />
                    </TabsContent>

                    <TabsContent value="bids" className="space-y-6">
                      <DealRoomBids
                        fundingRequest={fundingRequest}
                        requestId={requestId}
                        refreshData={fetchFundingRequestDetails}
                      />
                    </TabsContent>

                    <TabsContent value="chat" className="mt-6">
                      <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
                        <div className="p-6">
                          {/* For startup owners and investors with bids, show chat */}
                          {isStartup ||
                          fundingRequest.bids.some((bid: any) => {
                            // Check if investor ID matches current user
                            if (typeof bid.investorId === "string") {
                              return (
                                bid.investorId === session?.user?.id &&
                                bid.status !== "withdrawn" &&
                                bid.status !== "rejected"
                              );
                            }
                            // If investorId is an object
                            if (
                              typeof bid.investorId === "object" &&
                              bid.investorId
                            ) {
                              return (
                                (bid.investorId._id === session?.user?.id ||
                                  bid.investorId.id === session?.user?.id) &&
                                bid.status !== "withdrawn" &&
                                bid.status !== "rejected"
                              );
                            }
                            return false;
                          }) ? (
                            <DealRoomChat fundingRequestId={requestId} />
                          ) : (
                            <div className="flex flex-col items-center justify-center p-8 text-center">
                              <Info className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
                              <h3 className="text-lg font-semibold mb-2">
                                Not Yet Available
                              </h3>
                              <p className="text-slate-500 dark:text-slate-400 mb-4 max-w-md">
                                {isInvestor
                                  ? "You need to make an offer on this funding request to unlock the chat. Submit an offer to start communicating with the startup team."
                                  : "You don't have access to this chat. Only participants in this deal can view and send messages."}
                              </p>
                              {isInvestor && !isDealAccepted && (
                                <Button
                                  onClick={() => setShowBidForm(true)}
                                  className="gap-2"
                                >
                                  Make an Offer
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div>
              <DealRoomSidebar
                fundingRequest={fundingRequest}
                startup={startup}
                isInvestor={isInvestor}
                isStartup={isStartup}
                onShowBidForm={() => setShowBidForm(true)}
              />
            </div>
          </div>

          {/* Modal for bid form */}
          {showBidForm && !isDealAccepted && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
                <BidForm
                  requestId={requestId}
                  onClose={() => setShowBidForm(false)}
                  onBidSubmitted={fetchFundingRequestDetails}
                />
              </div>
            </div>
          )}
        </ResponsiveContainer>
      </main>
    </div>
  );
}
