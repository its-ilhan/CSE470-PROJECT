import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { DollarSign } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

interface BidFormProps {
  requestId: string;
  onClose: () => void;
  onBidSubmitted: () => Promise<void>;
}

export default function BidForm({
  requestId,
  onClose,
  onBidSubmitted,
}: BidFormProps) {
  const [bidAmount, setBidAmount] = useState("");
  const [bidEquity, setBidEquity] = useState(15);
  const [bidMessage, setBidMessage] = useState("");
  const [bidTerms, setBidTerms] = useState("");
  const [submittingBid, setSubmittingBid] = useState(false);

  const calculateValuation = () => {
    if (bidAmount && bidEquity) {
      const amount = Number.parseFloat(bidAmount.replace(/[^0-9.]/g, ""));
      if (!isNaN(amount)) {
        const calculatedValuation = (amount / (bidEquity / 100)).toFixed(1);
        return `$${calculatedValuation}M`;
      }
    }
    return "";
  };

  const handleSubmitBid = async () => {
    if (!bidAmount || !bidEquity || !bidMessage) {
      toast({
        title: "Missing information",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    setSubmittingBid(true);

    try {
      const calculatedValuation = calculateValuation();

      const response = await fetch(`/api/deal-rooms/${requestId}/bids`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: bidAmount,
          equity: bidEquity.toString(),
          valuation: calculatedValuation,
          message: bidMessage,
          terms: bidTerms.split("\n").filter((line) => line.trim() !== ""),
        }),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error("Bid submission error:", errorData);
        throw new Error(
          errorData.error || `Failed to submit bid: ${response.status}`
        );
      }

      const responseData = await response.json();

      if (!responseData.bid) {
        console.error("Invalid response format:", responseData);
        throw new Error("Server returned an invalid response format");
      }

      toast({
        title: "Bid submitted",
        description: "Your offer has been sent to the startup.",
      });

      onClose();
      await onBidSubmitted();
    } catch (error) {
      console.error("Error submitting bid:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to submit bid. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmittingBid(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Make an Offer</CardTitle>
        <CardDescription>
          Submit your investment offer for this startup
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="bid-amount">Investment Amount</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              id="bid-amount"
              placeholder="e.g., $5M"
              className="pl-9"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="bid-equity">Equity Requested: {bidEquity}%</Label>
          </div>
          <Slider
            id="bid-equity"
            min={1}
            max={49}
            step={0.5}
            value={[bidEquity]}
            onValueChange={(value) => setBidEquity(value[0])}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bid-valuation">Implied Valuation (Post-Money)</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              id="bid-valuation"
              placeholder="Calculated based on amount and equity"
              className="pl-9"
              value={calculateValuation()}
              readOnly
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bid-message">Message to Startup</Label>
          <Textarea
            id="bid-message"
            placeholder="Explain why you're interested in investing and how you can add value beyond capital..."
            rows={4}
            value={bidMessage}
            onChange={(e) => setBidMessage(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bid-terms">Additional Terms</Label>
          <Textarea
            id="bid-terms"
            placeholder="List any additional terms (e.g., board seat, pro-rata rights, etc.). Each term on a new line."
            rows={3}
            value={bidTerms}
            onChange={(e) => setBidTerms(e.target.value)}
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter each term on a new line. These will be formatted as a list.
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-3 flex-wrap">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmitBid}
          disabled={!bidAmount || !bidMessage || submittingBid}
        >
          {submittingBid ? "Submitting..." : "Submit Offer"}
        </Button>
      </CardFooter>
    </Card>
  );
}
