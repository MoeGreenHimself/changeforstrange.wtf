import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Radio, Eye, Users } from "lucide-react";
import { useLocation } from "wouter";

const liveStreams = [
  { id: 1, title: "Mystery Hour Live", creator: "Jack D. Stranger", viewers: 5234, category: "Mystery", thumbnail: "https://via.placeholder.com/400x225?text=Live+1" },
  { id: 2, title: "Unexplained Phenomena Discussion", creator: "Truth Seeker", viewers: 3421, category: "Science", thumbnail: "https://via.placeholder.com/400x225?text=Live+2" },
  { id: 3, title: "Gaming & Strange Tales", creator: "Mystery Master", viewers: 7856, category: "Gaming", thumbnail: "https://via.placeholder.com/400x225?text=Live+3" },
  { id: 4, title: "Q&A with Creators", creator: "Jack D. Stranger", viewers: 4123, category: "Community", thumbnail: "https://via.placeholder.com/400x225?text=Live+4" },
];

export default function LiveStreams() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Live Streams</h1>
          <p className="text-muted-foreground">Watch live content from your favorite creators</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {liveStreams.map((stream) => (
            <Card 
              key={stream.id}
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all cursor-pointer overflow-hidden group"
              onClick={() => setLocation(`/live/${stream.id}`)}
            >
              <div className="relative overflow-hidden h-56">
                <img 
                  src={stream.thumbnail} 
                  alt={stream.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-destructive text-white px-3 py-1 rounded-full flex items-center gap-1 text-sm font-semibold">
                  <Radio className="h-4 w-4 animate-pulse" />
                  LIVE
                </div>
                <div className="absolute bottom-3 right-3 bg-black/80 text-white px-3 py-1 rounded-full flex items-center gap-1 text-sm">
                  <Users className="h-4 w-4" />
                  <span>{stream.viewers.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-1 line-clamp-2">{stream.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{stream.creator}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">{stream.category}</span>
                  <Button size="sm" variant="outline" className="text-primary border-primary/50 hover:bg-primary/10">
                    Watch Now
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
