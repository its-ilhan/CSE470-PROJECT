import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { Download, FileText, Upload } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

interface Document {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
}

interface DealRoomDocumentsProps {
  documents: Document[];
  requestId: string;
  refreshData: () => Promise<void>;
  isStartup: boolean;
}

export default function DealRoomDocuments({
  documents,
  requestId,
  refreshData,
  isStartup,
}: DealRoomDocumentsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      // Create a FormData object to send the file
      const formData = new FormData();
      formData.append("file", file);

      // In a real implementation, this would upload to an API endpoint
      // For now, we'll just simulate a successful upload

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "File Uploaded",
        description: "Document has been uploaded successfully.",
      });

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Refresh data to show the new document
      await refreshData();
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Supporting Documents</h3>
        {isStartup && (
          <Button size="sm" onClick={handleFileUpload} disabled={isUploading}>
            <Upload className="mr-2 h-4 w-4" />
            {isUploading ? "Uploading..." : "Upload Document"}
          </Button>
        )}
        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          title="Upload Document"
          onChange={handleFileChange}
        />
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 p-4 flex-wrap gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                <FileText className="h-5 w-5 text-slate-500" />
              </div>
              <div className="min-w-0">
                <h4 className="font-medium truncate">{doc.name}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span>{doc.size}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>Uploaded by {doc.uploadedBy}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>{doc.uploadedAt}</span>
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-1 flex-shrink-0">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </Button>
          </div>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Documents Yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-4">
            No documents have been uploaded for this funding request.
          </p>
          {isStartup && (
            <Button onClick={handleFileUpload}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
