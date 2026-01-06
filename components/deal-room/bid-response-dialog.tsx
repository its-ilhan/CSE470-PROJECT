import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Bid } from "./bid";
import { toast } from "@/components/ui/use-toast";

interface BidResponseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bid: Bid | null;
  requestId: string;
  onBidResponse: (action: "accept" | "reject") => Promise<void>;
}

export default function BidResponseDialog({
  open,
  onOpenChange,
  bid,
  requestId,
  onBidResponse,
}: BidResponseDialogProps) {
  const [responseMessage, setResponseMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!bid) return null;

  const handleResponse = async (action: "accept" | "reject") => {
    try {
      setIsSubmitting(true);
      await onBidResponse(action);

      // Could also send the message in a real implementation
      // For now we just use the message in the UI
      if (responseMessage.trim()) {
        console.log(`Response message: ${responseMessage}`);
      }

      onOpenChange(false);
    } catch (error) {
      console.error(`Error ${action}ing bid:`, error);
      toast({
        title: "Error",
        description: `Failed to ${action} bid. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Respond to Offer</DialogTitle>
          <DialogDescription>Respond to the investment offer</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Amount
              </p>
              <p className="font-semibold">{bid.amount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Equity
              </p>
              <p className="font-semibold">{bid.equity}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Valuation
              </p>
              <p className="font-semibold">{bid.valuation}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="response-message">Your Response</Label>
            <Textarea
              id="response-message"
              placeholder="Thank you for your offer. We appreciate your interest in our company..."
              rows={4}
              value={responseMessage}
              onChange={(e) => setResponseMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="flex justify-end gap-3 flex-wrap">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => handleResponse("reject")}
            disabled={isSubmitting}
          >
            Decline Offer
          </Button>
          <Button
            onClick={() => handleResponse("accept")}
            disabled={isSubmitting}
          >
            Accept Offer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
