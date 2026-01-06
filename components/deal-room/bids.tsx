import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { Gavel, Check, AlertCircle } from "lucide-react";
import { Bid } from "./bid";
import DealRoomBid from "./bid";
import BidForm from "./bid-form";
import BidResponseDialog from "./bid-response-dialog";
import CounterOffer from "./counter-offer";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface DealRoomBidsProps {
  fundingRequest: any;
  requestId: string;
  refreshData: () => Promise<void>;
}

export default function DealRoomBids({
  fundingRequest,
  requestId,
  refreshData,
}: DealRoomBidsProps) {
  const { data: session } = useSession();
  const [showBidForm, setShowBidForm] = useState(false);
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
  const [showBidResponseDialog, setShowBidResponseDialog] = useState(false);
  const [showCounterOffer, setShowCounterOffer] = useState(false);

  const userType = session?.user?.roles?.[0] ?? null;
  const isStartup = userType === "startup";
  const isInvestor = userType === "investor";

  // Check if deal is already accepted
  const isDealAccepted =
    fundingRequest.status === "funded" || fundingRequest.acceptedBidId;

  // Find the accepted bid if it exists
  const acceptedBid = isDealAccepted
    ? fundingRequest.bids.find(
        (bid: Bid) =>
          bid._id === fundingRequest.acceptedBidId ||
          bid.id === fundingRequest.acceptedBidId ||
          bid.status === "accepted"
      )
    : null;

  // Sort bids with newest first (by createdAt)
  const sortedBids = [...fundingRequest.bids].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA; // Sort in descending order (newest first)
  });

  const handleBidResponse = async (action: "accept" | "reject") => {
    if (!selectedBid) return;

    try {
      const bidId = selectedBid._id || selectedBid.id;
      console.log(`Attempting to ${action} bid ${bidId}`);

      const response = await fetch(
        `/api/deal-rooms/${requestId}/bids/${bidId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: action,
          }),
        }
      );

      const data = await response.json();
      console.log(`API response for ${action} action:`, data);

      if (!response.ok) {
        console.error(`Error in ${action} action:`, data.error);
        throw new Error(data.error || `Failed to ${action} bid`);
      }

      await refreshData();
      return Promise.resolve();
    } catch (error) {
      console.error(`Error in handleBidResponse:`, error);
      return Promise.reject(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <h3 className="text-lg font-semibold">Investor Offers</h3>
        {isInvestor && !isDealAccepted && (
          <Button onClick={() => setShowBidForm(true)} className="gap-2">
            <Gavel className="h-4 w-4" />
            Make an Offer
          </Button>
        )}
      </div>

      {isDealAccepted && (
        <Alert className="mb-4 bg-green-50 border-green-500 dark:bg-green-900/30 text-green-800 dark:text-green-300">
          <Check className="h-4 w-4" />
          <AlertTitle>Deal Accepted</AlertTitle>
          <AlertDescription>
            {acceptedBid
              ? `This deal has been successfully accepted with ${acceptedBid.amount} for ${acceptedBid.equity} equity. No more offers can be submitted.`
              : "This deal has been successfully accepted. No more offers can be submitted."}
          </AlertDescription>
        </Alert>
      )}

      {process.env.NODE_ENV === "development" && (
        <div className="mb-4 border-dashed border-amber-400 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md">
          <p className="text-xs text-amber-800 dark:text-amber-200">
            Debug: {fundingRequest.bids.length} bids, User: {session?.user?.id},
            Deal Status: {fundingRequest.status}
          </p>
        </div>
      )}

      {/* Bid form appears at the top when activated */}
      {showBidForm && (
        <div className="mb-6">
          <BidForm
            requestId={requestId}
            onClose={() => setShowBidForm(false)}
            onBidSubmitted={refreshData}
          />
        </div>
      )}

      <div className="space-y-4">
        {sortedBids.map((bid: Bid) => (
          <DealRoomBid
            key={bid._id || bid.id}
            bid={bid}
            requestId={requestId}
            fundingRequest={fundingRequest}
            onBidResponse={(bid) => {
              setSelectedBid(bid);
              setShowBidResponseDialog(true);
            }}
            onShowCounterOffer={(bid) => {
              setSelectedBid(bid);
              setShowCounterOffer(true);
            }}
            refreshData={refreshData}
          />
        ))}
      </div>

      {fundingRequest.bids.length === 0 && (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <Gavel className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Offers Yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-4">
            No investors have made offers on this funding request yet.
          </p>
          {isInvestor && !isDealAccepted && (
            <Button onClick={() => setShowBidForm(true)} className="gap-2">
              <Gavel className="h-4 w-4" />
              Be the First to Make an Offer
            </Button>
          )}
        </div>
      )}

      <BidResponseDialog
        open={showBidResponseDialog}
        onOpenChange={setShowBidResponseDialog}
        bid={selectedBid}
        requestId={requestId}
        onBidResponse={handleBidResponse}
      />

      {showCounterOffer && selectedBid && (
        <CounterOffer
          open={showCounterOffer}
          onClose={() => setShowCounterOffer(false)}
          fundingRequestId={requestId}
          bidId={selectedBid._id || selectedBid.id || ""}
          originalAmount={selectedBid.amount}
          originalEquity={selectedBid.equity}
          originalValuation={selectedBid.valuation}
        />
      )}
    </div>
  );
}
