import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Check,
  DollarSign,
  MessageSquare,
  Percent,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  X,
  AlertCircle,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface Bid {
  _id?: string;
  id?: string;
  investorId: string | any;
  amount: string;
  equity: string;
  valuation: string;
  message: string;
  terms: string[];
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  createdAt: string;
  isCounterOffer?: boolean;
  counterOfferedBy?: string;
}

interface DealRoomBidProps {
  bid: Bid;
  requestId: string;
  onBidResponse: (bid: Bid) => void;
  onShowCounterOffer: (bid: Bid) => void;
  refreshData: () => Promise<void>;
  fundingRequest?: any;
}

// Helper function to determine if a bid is from the current user
function isBidFromCurrentUser(bid: Bid, session: any): boolean {
  if (!session || !session.user) return false;

  const userId = session.user.id;
  console.log("Checking if bid is from current user:", {
    userId,
    bidInvestorId: bid.investorId,
    isObject: typeof bid.investorId === "object",
  });

  // Check various formats of investorId
  if (typeof bid.investorId === "string") {
    return bid.investorId === userId;
  }

  if (typeof bid.investorId === "object" && bid.investorId) {
    return bid.investorId._id === userId || bid.investorId.id === userId;
  }

  return false;
}

// Helper function to extract company name
function getCompanyDisplayName(bid: Bid, session: any): string {
  // If it's current user's bid
  if (isBidFromCurrentUser(bid, session)) {
    return session?.user?.companyName || "Your Company";
  }

  // If investorId is an object with companyName
  if (
    typeof bid.investorId === "object" &&
    bid.investorId &&
    bid.investorId.companyName
  ) {
    return bid.investorId.companyName;
  }

  // Fallback to name if companyName is not available
  if (
    typeof bid.investorId === "object" &&
    bid.investorId &&
    bid.investorId.name
  ) {
    return bid.investorId.name;
  }

  // Fallback for other cases
  return "Investor";
}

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

export default function DealRoomBid({
  bid,
  requestId,
  onBidResponse,
  onShowCounterOffer,
  refreshData,
  fundingRequest,
}: DealRoomBidProps) {
  const { data: session, status } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  console.log("Rendering bid:", {
    bidId: bid._id || bid.id,
    status: bid.status,
    isCounterOffer: bid.isCounterOffer,
    counterOfferedBy: bid.counterOfferedBy,
  });

  const handleBidAction = async (action: string) => {
    setErrorMessage(null);
    console.log(
      `Starting bid action: ${action} for bid ID: ${bid._id || bid.id}`
    );

    try {
      setIsSubmitting(true);
      const bidId = bid._id || bid.id;

      // Map action to status expected by API
      const statusMap: Record<string, string> = {
        accept: "accepted",
        reject: "rejected",
        withdraw: "withdrawn",
        cancel: "withdrawn",
      };

      const status = statusMap[action];
      if (!status) {
        throw new Error(`Invalid action: ${action}`);
      }

      console.log(
        `Sending API request to update bid ${bidId} with status: ${status}`
      );

      const response = await fetch(
        `/api/deal-rooms/${requestId}/bids/${bidId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: status,
          }),
        }
      );

      const responseData = await response.json();
      console.log("API response:", responseData);

      if (!response.ok) {
        console.error(`API error (${response.status}):`, responseData);
        throw new Error(
          responseData.error ||
            `Failed to ${action} bid (Status: ${response.status})`
        );
      }

      let successMessage = "";
      if (action === "accept") {
        successMessage =
          "You have accepted this investment offer. A post has been created on your profile.";
      } else if (action === "reject") {
        successMessage = "You have rejected this investment offer.";
      } else if (action === "withdraw" || action === "cancel") {
        successMessage = "You have withdrawn this offer.";
      }

      toast({
        title: `Bid ${
          action === "accept"
            ? "accepted"
            : action === "reject"
            ? "rejected"
            : "withdrawn"
        }`,
        description: successMessage,
      });

      // Refresh data after the action
      await refreshData();
    } catch (error) {
      console.error(`Error during ${action} action:`, error);
      const errorMsg =
        error instanceof Error
          ? error.message
          : `Unknown error during ${action} action`;
      setErrorMessage(errorMsg);
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get investor information
  let investor;

  // If bid.investorId is an object with populated data
  if (
    typeof bid.investorId === "object" &&
    bid.investorId &&
    "name" in bid.investorId
  ) {
    investor = bid.investorId;
  }

  // For development/mock data, use session user data if the bid was created by the current user
  if (
    session?.user?.id === bid.investorId ||
    (typeof bid.investorId === "object" &&
      (bid.investorId as any)?._id === session?.user?.id)
  ) {
    investor = {
      name: session?.user?.name || "You",
      companyName: session?.user?.companyName || "Your Company",
      logo: session?.user?.image,
      ...investor,
    };
  }

  const userType = session?.user?.roles?.[0] ?? null;
  const isStartup = userType === "startup";
  const isInvestor = userType === "investor";

  // Determine if this is a counter offer created by the startup
  const isStartupCounterOffer = Boolean(
    bid.isCounterOffer &&
      bid.counterOfferedBy &&
      isStartup &&
      bid.counterOfferedBy === session?.user?.id
  );

  // Determine if this is a counter offer that the investor should respond to
  const isInvestorViewingCounterOffer = Boolean(
    isInvestor &&
      bid.isCounterOffer &&
      bid.status === "pending" &&
      isBidFromCurrentUser(bid, session) &&
      bid.counterOfferedBy !== session?.user?.id
  );

  // Check if the current startup user is the owner of the funding request
  const isStartupOwner =
    isStartup &&
    (fundingRequest?.startupId === session?.user?.id ||
      (typeof fundingRequest?.startupId === "object" &&
        (fundingRequest?.startupId._id === session?.user?.id ||
          fundingRequest?.startupId.id === session?.user?.id)));

  console.log("Permission check:", {
    isStartup,
    isInvestor,
    isStartupOwner: !!isStartupOwner,
    userId: session?.user?.id,
    fundingRequestStartupId: fundingRequest?.startupId,
  });

  return (
    <Card
      className={`
        ${
          bid.status === "accepted"
            ? "border-green-500 dark:border-green-500"
            : ""
        }
        ${bid.status === "rejected" ? "border-red-500 dark:border-red-500" : ""}
        ${
          bid.status === "withdrawn"
            ? "border-slate-500 dark:border-slate-600"
            : ""
        }
      `}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage
                src={investor?.logo || (investor as any)?.image}
                alt={investor?.name}
              />
              <AvatarFallback>
                {investor?.name?.substring(0, 2) || "IN"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h4 className="font-semibold truncate">
                {getCompanyDisplayName(bid, session)}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {bid.isCounterOffer ? "Counter offered" : "Offered"} on{" "}
                {formatDate(bid.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {bid.isCounterOffer && (
              <Badge
                variant="outline"
                className="border-amber-500 text-amber-600"
              >
                Counter Offer
              </Badge>
            )}
            {bid.status !== "pending" && (
              <Badge
                className={`
                  ${bid.status === "accepted" ? "bg-green-500" : ""}
                  ${bid.status === "rejected" ? "bg-red-500" : ""}
                  ${bid.status === "withdrawn" ? "bg-slate-500" : ""}
                `}
              >
                {bid.status.charAt(0).toUpperCase() + bid.status.slice(1)}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {errorMessage && (
          <Alert className="mb-4 border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-300">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Error: {errorMessage}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-4">
          <div className="flex flex-col items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
            <DollarSign className="h-5 w-5 text-primary mb-1" />
            <span className="text-lg font-bold">{bid.amount}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Investment
            </span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
            <Percent className="h-5 w-5 text-primary mb-1" />
            <span className="text-lg font-bold">{bid.equity}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Equity
            </span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
            <TrendingUp className="h-5 w-5 text-primary mb-1" />
            <span className="text-lg font-bold">{bid.valuation}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Valuation
            </span>
          </div>
        </div>

        <div className="mb-4">
          <h5 className="text-sm font-medium mb-2">Message</h5>
          <p className="text-sm text-slate-600 dark:text-slate-300 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
            {bid.message}
          </p>
        </div>

        {bid.terms.length > 0 && (
          <div>
            <h5 className="text-sm font-medium mb-2">Terms</h5>
            <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
              {bid.terms.map((term: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* CASE 1: STARTUP viewing a regular bid (not counter offer) */}
        {isStartupOwner && bid.status === "pending" && !bid.isCounterOffer && (
          <CardFooter className="px-0 pt-4">
            <div className="flex gap-2 w-full flex-wrap">
              <Button
                variant="outline"
                className="flex-1 gap-2 min-w-[120px]"
                onClick={() => onBidResponse(bid)}
              >
                <MessageSquare className="h-4 w-4" />
                Respond
              </Button>
              <Button
                variant="default"
                className="flex-1 gap-2 min-w-[120px]"
                onClick={() => {
                  console.log(
                    "STARTUP: Accept button clicked for regular bid:",
                    bid._id || bid.id
                  );
                  handleBidAction("accept");
                }}
                disabled={isSubmitting}
              >
                <ThumbsUp className="h-4 w-4" />
                {isSubmitting ? "Processing..." : "Accept"}
              </Button>
              <Button
                variant="destructive"
                className="flex-1 gap-2 min-w-[120px]"
                onClick={() => {
                  console.log(
                    "STARTUP: Decline button clicked for regular bid:",
                    bid._id || bid.id
                  );
                  handleBidAction("reject");
                }}
                disabled={isSubmitting}
              >
                <ThumbsDown className="h-4 w-4" />
                {isSubmitting ? "Processing..." : "Decline"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1"
                onClick={() => {
                  console.log(
                    "STARTUP: Counter button clicked for regular bid:",
                    bid._id || bid.id
                  );
                  onShowCounterOffer(bid);
                }}
              >
                <RefreshCw className="h-3 w-3" />
                Counter
              </Button>
            </div>
          </CardFooter>
        )}

        {/* CASE 2: STARTUP canceling their own counter offer */}
        {isStartupCounterOffer && bid.status === "pending" && (
          <CardFooter className="px-0 pt-4">
            <Button
              variant="destructive"
              className="gap-2"
              onClick={() => {
                console.log(
                  "STARTUP: Cancel counter offer clicked:",
                  bid._id || bid.id
                );
                handleBidAction("cancel");
              }}
              disabled={isSubmitting}
            >
              <X className="h-4 w-4" />
              {isSubmitting ? "Processing..." : "Cancel Counter Offer"}
            </Button>
          </CardFooter>
        )}

        {/* CASE 3: INVESTOR viewing a counter offer to respond */}
        {isInvestorViewingCounterOffer && (
          <CardFooter className="px-0 pt-4">
            <div className="flex gap-2 w-full flex-wrap">
              <Button
                variant="default"
                className="flex-1 gap-2 min-w-[120px]"
                onClick={() => {
                  console.log(
                    "INVESTOR: Accept counter offer clicked:",
                    bid._id || bid.id
                  );
                  handleBidAction("accept");
                }}
                disabled={isSubmitting}
              >
                <ThumbsUp className="h-4 w-4" />
                {isSubmitting ? "Processing..." : "Accept Counter Offer"}
              </Button>
              <Button
                variant="destructive"
                className="flex-1 gap-2 min-w-[120px]"
                onClick={() => {
                  console.log(
                    "INVESTOR: Decline counter offer clicked:",
                    bid._id || bid.id
                  );
                  handleBidAction("reject");
                }}
                disabled={isSubmitting}
              >
                <ThumbsDown className="h-4 w-4" />
                {isSubmitting ? "Processing..." : "Decline Counter Offer"}
              </Button>
            </div>
          </CardFooter>
        )}

        {/* CASE 4: INVESTOR withdrawing their own regular offer */}
        {isInvestor &&
          isBidFromCurrentUser(bid, session) &&
          bid.status === "pending" &&
          !bid.isCounterOffer && (
            <CardFooter className="px-0 pt-4">
              <Button
                variant="destructive"
                className="gap-2"
                onClick={() => {
                  console.log(
                    "INVESTOR: Withdraw offer clicked:",
                    bid._id || bid.id
                  );
                  handleBidAction("withdraw");
                }}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4" />
                {isSubmitting ? "Processing..." : "Withdraw Offer"}
              </Button>
            </CardFooter>
          )}
      </CardContent>
    </Card>
  );
}
