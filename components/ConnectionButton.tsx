import { useState } from 'react';
import { Button } from './ui/button';
import { useToast } from './ui/use-toast';

interface ConnectionButtonProps {
    targetUserId: string;
    isConnected: boolean;
    hasPendingRequest: boolean;
    hasReceivedRequest: boolean;
    onConnectionChange: () => void;
}

export default function ConnectionButton({
    targetUserId,
    isConnected,
    hasPendingRequest,
    hasReceivedRequest,
    onConnectionChange
}: ConnectionButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleConnectionAction = async (action: string) => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/connections', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    targetUserId,
                    action,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Something went wrong');
            }

            onConnectionChange();
            toast({
                title: "Success",
                description: action === "remove_connection" 
                    ? "Connection removed successfully"
                    : action === "accept_request"
                    ? "Connection request accepted"
                    : action === "decline_request"
                    ? "Connection request declined"
                    : "Connection request sent successfully",
            });
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Something went wrong",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isConnected) {
        return (
            <Button
                variant="destructive"
                onClick={() => handleConnectionAction('remove_connection')}
                disabled={isLoading}
            >
                {isLoading ? "Removing..." : "Remove Connection"}
            </Button>
        );
    }

    if (hasPendingRequest) {
        return (
            <Button
                variant="destructive"
                onClick={() => handleConnectionAction('cancel_request')}
                disabled={isLoading}
            >
                {isLoading ? "Canceling..." : "Cancel Request"}
            </Button>
        );
    }

    if (hasReceivedRequest) {
        return (
            <div className="flex gap-2">
                <Button
                    variant="default"
                    onClick={() => handleConnectionAction('accept_request')}
                    disabled={isLoading}
                >
                    {isLoading ? "Accepting..." : "Accept"}
                </Button>
                <Button
                    variant="destructive"
                    onClick={() => handleConnectionAction('decline_request')}
                    disabled={isLoading}
                >
                    {isLoading ? "Declining..." : "Decline"}
                </Button>
            </div>
        );
    }

    return (
        <Button
            variant="default"
            onClick={() => handleConnectionAction('send_request')}
            disabled={isLoading}
        >
            {isLoading ? "Sending..." : "Connect"}
        </Button>
    );
} 