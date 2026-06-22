import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Send, Heart } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface ChatMessage {
  id: number;
  userId: number;
  message: string;
  createdAt: string;
  userName?: string;
}

interface LiveChatBoxProps {
  streamId: string;
  isPrivate?: boolean;
}

export function LiveChatBox({ streamId, isPrivate = false }: LiveChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessageMutation = trpc.liveChat.send.useMutation();
  const { data: chatMessages } = trpc.liveChat.getMessages.useQuery({
    streamId,
    limit: 50,
  });

  useEffect(() => {
    if (chatMessages) {
      setMessages(chatMessages as ChatMessage[]);
    }
  }, [chatMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    setIsLoading(true);
    try {
      await sendMessageMutation.mutateAsync({
        streamId,
        message: inputValue,
        isPrivate: isPrivate,
      });
      setInputValue("");
      // Message will be added via real-time update
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-secondary/50 border-primary/20 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-primary/20">
        <h3 className="font-semibold text-foreground">Live Chat</h3>
        {isPrivate && (
          <p className="text-xs text-primary">🔒 Private Session</p>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground text-sm py-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className="text-sm">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-xs">
                    {msg.userName || `User ${msg.userId}`}
                  </div>
                  <p className="text-muted-foreground break-words">
                    {msg.message}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-primary/20 space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Send a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="bg-background/50 border-primary/20"
          />
          <Button
            size="sm"
            onClick={handleSendMessage}
            disabled={isLoading || !inputValue.trim()}
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full border-primary/20 text-primary hover:bg-primary/10"
        >
          <Heart className="h-4 w-4 mr-2" />
          Send Tip
        </Button>
      </div>
    </Card>
  );
}
