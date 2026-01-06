import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bid } from "./bid";
import {
  Calendar,
  DollarSign,
  Download,
  FileText,
  Gavel,
  Info,
  Percent,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

interface DealRoomSidebarProps {
  fundingRequest: any;
  startup: any;
  isInvestor: boolean;
  isStartup: boolean;
  onShowBidForm: () => void;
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

export default function DealRoomSidebar({
  fundingRequest,
  startup,
  isInvestor,
  isStartup,
  onShowBidForm,
}: DealRoomSidebarProps) {
  // Helper functions for sorting and finding bids
  const findHighestBid = (bids: Bid[]): Bid | null => {
    if (bids.length === 0) return null;

    return bids.reduce((max: Bid | null, bid: Bid) => {
      const amount = Number.parseFloat(bid.amount.replace(/[^0-9.]/g, ""));
      const maxAmount = Number.parseFloat(
        max?.amount.replace(/[^0-9.]/g, "") || "0"
      );
      return amount > maxAmount ? bid : max;
    }, null);
  };

  const findLowestEquity = (bids: Bid[]): Bid | null => {
    if (bids.length === 0) return null;

    return bids.reduce((min: Bid | null, bid: Bid) => {
      const equity = Number.parseFloat(bid.equity.replace(/[^0-9.]/g, ""));
      const minEquity = Number.parseFloat(
        min?.equity.replace(/[^0-9.]/g, "") || "100"
      );
      return equity < minEquity ? bid : min;
    }, null);
  };

  const findHighestValuation = (bids: Bid[]): Bid | null => {
    if (bids.length === 0) return null;

    return bids.reduce((max: Bid | null, bid: Bid) => {
      const valuation = Number.parseFloat(
        bid.valuation.replace(/[^0-9.]/g, "")
      );
      const maxValuation = Number.parseFloat(
        max?.valuation.replace(/[^0-9.]/g, "") || "0"
      );
      return valuation > maxValuation ? bid : max;
    }, null);
  };

  // Get summary information about bids
  const highestBid = findHighestBid(fundingRequest.bids);
  const lowestEquity = findLowestEquity(fundingRequest.bids);
  const highestValuation = findHighestValuation(fundingRequest.bids);

  // Check if deal is already accepted
  const isDealAccepted =
    fundingRequest.status === "funded" || fundingRequest.acceptedBidId;

  return (
    <div className="space-y-6">
      <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
        <CardHeader>
          <CardTitle>Funding Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
              <DollarSign className="h-5 w-5 text-primary mb-1" />
              <span className="text-lg font-bold">
                {fundingRequest.amountRequested}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Seeking
              </span>
            </div>
            <div className="flex flex-col items-center p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
              <Percent className="h-5 w-5 text-primary mb-1" />
              <span className="text-lg font-bold">
                {fundingRequest.equityOffered}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Equity
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
            <TrendingUp className="h-5 w-5 text-primary mb-1" />
            <span className="text-lg font-bold">
              {fundingRequest.valuation}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Valuation (Post-Money)
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-medium mb-2">Key Documents</h4>
            <div className="space-y-2">
              {fundingRequest.pitchDeck && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    <span className="text-sm">Pitch Deck</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {fundingRequest.financials && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    <span className="text-sm">Financial Projections</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {fundingRequest.marketAnalysis && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    <span className="text-sm">Market Analysis</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-medium mb-2">Timeline</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <span className="text-sm">Created</span>
                </div>
                <span className="text-sm">
                  {formatDate(fundingRequest.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <span className="text-sm">Expires</span>
                </div>
                <span className="text-sm">
                  {formatDate(fundingRequest.expiresAt)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          {isInvestor && !isDealAccepted && (
            <Button className="w-full gap-2" onClick={onShowBidForm}>
              <Gavel className="h-4 w-4" />
              Make an Offer
            </Button>
          )}
          {isInvestor && isDealAccepted && (
            <Button className="w-full gap-2" disabled>
              <Info className="h-4 w-4" />
              Deal Already Accepted
            </Button>
          )}
          {isStartup && (
            <Button variant="outline" className="w-full gap-2" asChild>
              <Link href={`/profile/startup?id=${startup.id}`}>
                <Info className="h-4 w-4" />
                View Company Profile
              </Link>
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
        <CardHeader>
          <CardTitle>Bid Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Total Bids</span>
            <span className="font-medium">{fundingRequest.bids.length}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Highest Offer</span>
            <span className="font-medium">{highestBid?.amount || "N/A"}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Lowest Equity</span>
            <span className="font-medium">{lowestEquity?.equity || "N/A"}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm">Highest Valuation</span>
            <span className="font-medium">
              {highestValuation?.valuation || "N/A"}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-medium mb-2">Recent Activity</h4>
            <div className="space-y-2 text-sm">
              {fundingRequest.bids.length > 0 ? (
                fundingRequest.bids.slice(0, 3).map((bid: Bid) => (
                  <div
                    key={bid.id || bid._id}
                    className="flex items-center gap-2"
                  >
                    <Gavel className="h-4 w-4 text-slate-500" />
                    <span className="truncate">
                      New offer: {bid.amount} for {bid.equity} equity
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-slate-500 dark:text-slate-400">
                  No recent activity
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.document.getElementById("bids-tab")?.click()}
          >
            View All Bids
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
