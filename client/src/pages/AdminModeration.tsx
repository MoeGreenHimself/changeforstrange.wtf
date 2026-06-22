import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  Flag,
  Loader2,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";

const toast = (options: any) => {
  if (options.variant === "destructive") {
    alert(`Error: ${options.description}`);
  } else {
    alert(options.description);
  }
};

export default function AdminModeration() {
  const [activeTab, setActiveTab] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContent, setSelectedContent] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [notes, setNotes] = useState("");

  // Get moderation stats
  const { data: stats } = trpc.moderation.getStats.useQuery();

  // Get pending items
  const { data: pendingItems, isLoading: pendingLoading } =
    trpc.moderation.getPending.useQuery({
      limit: 20,
      offset: 0,
    });

  // Get all items with filter
  const { data: allItems, isLoading: allLoading } = trpc.moderation.getAll.useQuery(
    {
      status: (activeTab as any) || undefined,
      limit: 20,
      offset: 0,
    },
    { enabled: activeTab !== "pending" }
  );

  // Get content details
  const { data: contentDetails } = trpc.moderation.getContent.useQuery(
    { queueId: selectedContent || 0 },
    { enabled: !!selectedContent }
  );

  // Approve mutation
  const approveMutation = trpc.moderation.approve.useMutation({
    onSuccess: () => {
      toast({
                        description: "The content has been approved and is now public.",
                      });
      setSelectedContent(null);
      setNotes("");
    },
    onError: (error) => {
      toast({
                        description: error.message,
                        variant: "destructive",
                      });
    },
  });

  // Reject mutation
  const rejectMutation = trpc.moderation.reject.useMutation({
    onSuccess: () => {
      toast({
                        description: "The content has been rejected and removed.",
                      });
      setSelectedContent(null);
      setRejectReason("");
      setNotes("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Flag mutation
  const flagMutation = trpc.moderation.flag.useMutation({
    onSuccess: () => {
      toast({
                        description: "The content has been flagged for further review.",
                      });
      setSelectedContent(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const items = activeTab === "pending" ? pendingItems : allItems;
  const isLoading = activeTab === "pending" ? pendingLoading : allLoading;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Content Moderation</h1>
          <p className="text-muted-foreground">
            Review and approve user-uploaded content
          </p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">
                    {stats.pending || 0}
                  </p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold">
                    {stats.approved || 0}
                  </p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                  <p className="text-2xl font-bold">
                    {stats.rejected || 0}
                  </p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Flagged</p>
                  <p className="text-2xl font-bold">
                    {stats.flagged || 0}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Content */}
        <div className="grid grid-cols-3 gap-8">
          {/* Queue List */}
          <div className="col-span-2">
            <Card className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="approved">Approved</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected</TabsTrigger>
                  <TabsTrigger value="flagged">Flagged</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab}>
                  {isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : items && items.length > 0 ? (
                    <div className="space-y-3">
                      {items.map((item: any) => (
                        <div
                          key={item.id}
                          onClick={() => setSelectedContent(item.id)}
                          className={`p-4 border rounded-lg cursor-pointer transition ${
                            selectedContent === item.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold">
                                {item.videoTitle || "Untitled"}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                by {item.uploaderEmail}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {item.contentType} • {item.reason}
                              </p>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(item.submittedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No items to review
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Details Panel */}
          <div>
            {selectedContent && contentDetails ? (
              <Card className="p-6 sticky top-8">
                <h2 className="text-lg font-bold mb-4">Review Details</h2>

                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Title</p>
                    <p className="font-semibold">
                      {contentDetails[0]?.videoTitle}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Creator</p>
                    <p className="font-semibold">
                      {contentDetails[0]?.uploaderName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-semibold">
                      {contentDetails[0]?.contentType}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Submitted</p>
                    <p className="text-sm">
                      {new Date(
                        contentDetails[0]?.submittedAt
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>

                {contentDetails[0]?.status === "pending" && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium">Notes</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add review notes..."
                        className="w-full mt-1 p-2 border rounded-md text-sm"
                        rows={3}
                      />
                    </div>

                    <Button
                      onClick={() =>
                        approveMutation.mutate({
                          queueId: selectedContent,
                          notes,
                        })
                      }
                      disabled={approveMutation.isPending}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {approveMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Approve
                    </Button>

                    <Button
                      onClick={() => {
                        if (!rejectReason) {
                          alert("Please provide a rejection reason");
                          return;
                        }
                        rejectMutation.mutate({
                          queueId: selectedContent,
                          reason: rejectReason,
                          notes,
                        });
                      }}
                      disabled={rejectMutation.isPending}
                      variant="destructive"
                      className="w-full"
                    >
                      {rejectMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 mr-2" />
                      )}
                      Reject
                    </Button>

                    <div>
                      <label className="text-sm font-medium">
                        Rejection Reason
                      </label>
                      <Input
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Why is this being rejected?"
                        className="mt-1"
                      />
                    </div>

                    <Button
                      onClick={() =>
                        flagMutation.mutate({
                          queueId: selectedContent,
                          reason: "Flagged for further review",
                        })
                      }
                      disabled={flagMutation.isPending}
                      variant="outline"
                      className="w-full"
                    >
                      {flagMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Flag className="h-4 w-4 mr-2" />
                      )}
                      Flag
                    </Button>
                  </div>
                )}

                {contentDetails[0]?.status !== "pending" && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Status: <span className="font-semibold capitalize">{contentDetails[0]?.status}</span>
                    </p>
                    {contentDetails[0]?.reviewedAt && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Reviewed:{" "}
                        {new Date(
                          contentDetails[0]?.reviewedAt
                        ).toLocaleString()}
                      </p>
                    )}
                    {contentDetails[0]?.reviewNotes && (
                      <p className="text-sm mt-2">
                        Notes: {contentDetails[0]?.reviewNotes}
                      </p>
                    )}
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-6">
                <p className="text-center text-muted-foreground">
                  Select content to review
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
