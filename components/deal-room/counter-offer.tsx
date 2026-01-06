import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  DollarSign,
  Percent,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CounterOfferProps {
  open: boolean;
  onClose: () => void;
  fundingRequestId: string;
  bidId: string; // This can be either _id or id depending on the context
  originalAmount: string;
  originalEquity: string;
  originalValuation: string;
}

export default function CounterOffer({
  open,
  onClose,
  fundingRequestId,
  bidId,
  originalAmount,
  originalEquity,
  originalValuation,
}: CounterOfferProps) {
  // Parse original values for default state
  const getNumericValue = (value: string) => {
    const match = value.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  };

  const originalEquityNum = getNumericValue(originalEquity);

  const [amount, setAmount] = useState(originalAmount);
  const [equity, setEquity] = useState(originalEquityNum);
  const [valuation, setValuation] = useState("");
  const [message, setMessage] = useState("");
  const [terms, setTerms] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { toast } = useToast();

  // Calculate valuation based on amount and equity
  const calculateValuation = () => {
    if (amount && equity) {
      const amountValue = getNumericValue(amount);
      if (!isNaN(amountValue)) {
        const calculatedValuation = (amountValue / (equity / 100)).toFixed(1);
        return `$${calculatedValuation}M`;
      }
    }
    return "";
  };

  // Update valuation when amount or equity changes
  const updateValuation = () => {
    setValuation(calculateValuation());
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !message) {
      toast({
        title: "Missing information",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `/api/deal-rooms/${fundingRequestId}/bids/${bidId}/counter-offer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            equity: equity.toString(),
            valuation: calculateValuation(),
            message,
            terms: terms.split("\n").filter((term) => term.trim() !== ""),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create counter-offer");
      }

      toast({
        title: "Counter-offer sent",
        description:
          "Your counter-offer has been sent successfully. If accepted, this will result in a final deal.",
      });

      onClose();
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error creating counter-offer:", error);
      toast({
        title: "Error",
        description: "Failed to create counter-offer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Make a Counter-Offer</DialogTitle>
          <DialogDescription>
            Propose different terms for this deal
          </DialogDescription>
        </DialogHeader>

        <Alert className="mb-4 border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Note: Only one counter-offer is allowed. If the investor accepts
            this counter-offer, it will result in a final deal.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="flex gap-4 mb-4">
            <div className="flex-1 border rounded-lg p-3 bg-slate-50 dark:bg-slate-800">
              <p className="text-xs text-slate-500 mb-1">Original Offer</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center">
                  <DollarSign className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{originalAmount}</p>
                  <p className="text-xs text-slate-500">Amount</p>
                </div>
                <div className="flex flex-col items-center">
                  <Percent className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{originalEquity}</p>
                  <p className="text-xs text-slate-500">Equity</p>
                </div>
                <div className="flex flex-col items-center">
                  <TrendingUp className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{originalValuation}</p>
                  <p className="text-xs text-slate-500">Valuation</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <RefreshCw className="h-6 w-6 text-slate-400" />
            </div>
            <div className="flex-1 border rounded-lg p-3 bg-primary/10">
              <p className="text-xs text-slate-500 mb-1">Your Counter-Offer</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center">
                  <DollarSign className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{amount}</p>
                  <p className="text-xs text-slate-500">Amount</p>
                </div>
                <div className="flex flex-col items-center">
                  <Percent className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{equity}%</p>
                  <p className="text-xs text-slate-500">Equity</p>
                </div>
                <div className="flex flex-col items-center">
                  <TrendingUp className="h-4 w-4 text-primary mb-1" />
                  <p className="text-sm font-medium">{calculateValuation()}</p>
                  <p className="text-xs text-slate-500">Valuation</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                id="amount"
                placeholder="e.g., $2.5M"
                className="pl-9"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setTimeout(updateValuation, 0);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="equity">Equity Offered: {equity}%</Label>
            </div>
            <Slider
              id="equity"
              min={1}
              max={49}
              step={0.5}
              value={[equity]}
              onValueChange={(value) => {
                setEquity(value[0]);
                setTimeout(updateValuation, 0);
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Explain your counter-offer..."
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="terms">Additional Terms (Optional)</Label>
            <Textarea
              id="terms"
              placeholder="Enter any additional terms or conditions, one per line..."
              rows={3}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Counter-Offer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
