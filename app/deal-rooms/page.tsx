"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  DollarSign,
  Filter,
  Gavel,
  Percent,
  Plus,
  Search,
  TrendingUp,
} from "lucide-react";
import MainNavbar from "@/components/main-navbar";
import { ResponsiveContainer } from "@/components/responsive-container";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { ClipLoader } from "react-spinners";

interface FundingRequest {
  _id: string;
  title: string;
  description: string;
  amountRequested: string;
  equityOffered: string;
  valuation: string;
  stage: string;
  createdAt: string;
  expiresAt: string;
  views: number;
  bids: any[];
  status?: string;
  acceptedBidId?: string;
  startupId: {
    _id: string;
    name: string;
    companyName: string;
    image: string;
    company: {
      industry: string;
      tagline: string;
      logo: string;
    };
  };
}

export default function DealRoomsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [fundingRequests, setFundingRequests] = useState<FundingRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<FundingRequest[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  // Fetch all funding requests
  useEffect(() => {
    const fetchFundingRequests = async () => {
      try {
        setLoading(true);
        console.log(`Fetching funding requests with stage: ${activeTab}`);

        const requestUrl = `/api/deal-rooms/get-all?stage=${activeTab}`;
        console.log(`Making fetch request to: ${requestUrl}`);

        const response = await fetch(requestUrl);
        console.log(`Response status:`, response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Error response body:`, errorText);
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch (e) {
            errorData = { error: "Failed to parse error response" };
          }
          console.error("API error response:", errorData);
          throw new Error(errorData.details || `HTTP error ${response.status}`);
        }

        const data = await response.json();
        console.log(`Received funding requests:`, data);
        console.log(`Request count: ${data.fundingRequests?.length || 0}`);

        if (!data.fundingRequests) {
          throw new Error("No funding requests data received from API");
        }

        setFundingRequests(data.fundingRequests);
        setFilteredRequests(data.fundingRequests);
      } catch (error) {
        console.error("Error fetching funding requests:", error);
        toast({
          title: "Error",
          description:
            error instanceof Error
              ? error.message
              : "Failed to load funding opportunities.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFundingRequests();
  }, [activeTab, toast]);

  // Filter funding requests based on search query
  useEffect(() => {
    if (!fundingRequests?.length) {
      setFilteredRequests([]);
      return;
    }

    if (!searchQuery.trim()) {
      setFilteredRequests(fundingRequests);
      return;
    }

    try {
      const lowerCaseQuery = searchQuery.toLowerCase();

      const filtered = fundingRequests.filter((request) => {
        try {
          if (!request) return false;

          const startup = request.startupId;
          if (!startup) return false;

          // Check each field safely
          const nameMatch =
            startup.name &&
            typeof startup.name === "string" &&
            startup.name.toLowerCase().includes(lowerCaseQuery);

          const companyNameMatch =
            startup.companyName &&
            typeof startup.companyName === "string" &&
            startup.companyName.toLowerCase().includes(lowerCaseQuery);

          const titleMatch =
            request.title &&
            typeof request.title === "string" &&
            request.title.toLowerCase().includes(lowerCaseQuery);

          const descriptionMatch =
            request.description &&
            typeof request.description === "string" &&
            request.description.toLowerCase().includes(lowerCaseQuery);

          // Handle industry which could be string or array
          let industryMatch = false;
          if (startup.company?.industry) {
            if (typeof startup.company.industry === "string") {
              industryMatch = startup.company.industry
                .toLowerCase()
                .includes(lowerCaseQuery);
            } else if (Array.isArray(startup.company.industry)) {
              industryMatch = (startup.company.industry as string[]).some(
                (ind: string) =>
                  typeof ind === "string" &&
                  ind.toLowerCase().includes(lowerCaseQuery)
              );
            }
          }

          return (
            nameMatch ||
            companyNameMatch ||
            titleMatch ||
            descriptionMatch ||
            industryMatch
          );
        } catch (err) {
          console.error("Error filtering request:", err, request);
          return false;
        }
      });

      setFilteredRequests(filtered);
    } catch (error) {
      console.error("Error during search filtering:", error);
      // Fall back to unfiltered data
      setFilteredRequests(fundingRequests);
    }
  }, [fundingRequests, searchQuery]);

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
        <MainNavbar />
        <main className="flex-1 pt-16">
          <div className="fixed inset-0 flex items-center justify-center">
            <ClipLoader size={48} color="#4f46e5" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <MainNavbar />

      <main className="flex-1 pt-16">
        <ResponsiveContainer className="py-6">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">Funding Opportunities</h1>
              <p className="text-slate-500 dark:text-slate-400">
                Discover and invest in promising startups
              </p>
            </div>
            <div className="flex items-center gap-2">
              {status === "authenticated" &&
                session?.user?.roles?.includes("startup") && (
                  <Button asChild>
                    <Link href="/deal-rooms/create">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Funding Request
                    </Link>
                  </Button>
                )}
            </div>
          </div>

          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by startup name, industry, or keywords..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <Tabs
            defaultValue="all"
            value={activeTab}
            onValueChange={handleTabChange}
          >
            <TabsList className="mb-6 w-full overflow-x-auto flex-nowrap">
              <TabsTrigger value="all">All Opportunities</TabsTrigger>
              <TabsTrigger value="seed">Seed</TabsTrigger>
              <TabsTrigger value="series a">Series A</TabsTrigger>
              <TabsTrigger value="series b">Series B</TabsTrigger>
              <TabsTrigger value="series c+">Series C+</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-6">
              {filteredRequests && filteredRequests.length > 0 ? (
                <motion.div
                  className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                  variants={container}
                  initial="hidden"
                  animate="show"
                >
                  {filteredRequests.map((request) => {
                    if (!request || !request.startupId) {
                      return null; // Skip invalid entries
                    }

                    const startup = request.startupId;
                    // Determine deal status
                    const isDealAccepted =
                      request.status === "funded" || request.acceptedBidId;

                    return (
                      <motion.div key={request._id} variants={item}>
                        <Link href={`/deal-rooms/${request._id}`}>
                          <Card className="h-full overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 transition-all duration-200 hover:shadow-md hover:translate-y-[-2px]">
                            <div
                              className={
                                isDealAccepted
                                  ? "h-1 w-full bg-yellow-500"
                                  : "h-1 w-full bg-green-500"
                              }
                            ></div>
                            <CardContent className="p-6">
                              <div className="flex items-center gap-4 mb-4">
                                <div className="h-16 w-16 overflow-hidden rounded-lg flex-shrink-0">
                                  <img
                                    src={
                                      startup?.company?.logo ||
                                      startup?.image ||
                                      `/placeholder.svg?height=64&width=64&text=${
                                        startup?.companyName?.substring(0, 2) ||
                                        "??"
                                      }`
                                    }
                                    alt={
                                      startup?.companyName ||
                                      startup?.name ||
                                      "Startup"
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h2 className="text-xl font-bold truncate">
                                    {startup?.companyName ||
                                      startup?.name ||
                                      "Unknown Startup"}
                                  </h2>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <Badge>{request.stage}</Badge>
                                    <span className="text-sm text-slate-500 dark:text-slate-400 truncate">
                                      {startup?.company?.industry || "Tech"}
                                    </span>
                                    {isDealAccepted ? (
                                      <Badge className="bg-yellow-500 border-yellow-500">
                                        Closed
                                      </Badge>
                                    ) : (
                                      <Badge className="bg-green-500 border-green-500">
                                        Live
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <h3 className="font-medium mb-2 truncate-2-lines">
                                {request.title}
                              </h3>
                              <p className="text-sm text-slate-600 dark:text-slate-300 truncate-3-lines mb-4">
                                {request.description.split("\n")[0]}
                              </p>

                              <div className="grid grid-cols-3 gap-2 mb-4">
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                                  <DollarSign className="h-4 w-4 text-primary mb-1" />
                                  <span className="text-sm font-semibold">
                                    {request.amountRequested}
                                  </span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    Seeking
                                  </span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                                  <Percent className="h-4 w-4 text-primary mb-1" />
                                  <span className="text-sm font-semibold">
                                    {request.equityOffered}
                                  </span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    Equity
                                  </span>
                                </div>
                                <div className="flex flex-col items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                                  <TrendingUp className="h-4 w-4 text-primary mb-1" />
                                  <span className="text-sm font-semibold">
                                    {request.valuation}
                                  </span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    Valuation
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    {new Date(
                                      request.createdAt
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Gavel className="h-3 w-3" />
                                  <span>{request.bids.length} bids</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-24 w-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6">
                    <Gavel className="h-12 w-12 text-slate-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">
                    No funding requests found
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">
                    {searchQuery
                      ? "No results match your search criteria. Try adjusting your search terms."
                      : "There are no funding requests in this category yet."}
                  </p>
                  {status === "authenticated" &&
                    session?.user?.roles?.includes("startup") && (
                      <Button asChild>
                        <Link href="/deal-rooms/create">
                          <Plus className="mr-2 h-4 w-4" />
                          Create Funding Request
                        </Link>
                      </Button>
                    )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </ResponsiveContainer>
      </main>
    </div>
  );
}
