import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, Heart, Play } from "lucide-react";
import { useLocation } from "wouter";

const creators = [
  { id: 1, name: "Jack D. Stranger", followers: 125000, videos: 342, likes: 8500000, avatar: "https://via.placeholder.com/100?text=JDS", verified: true },
  { id: 2, name: "Mystery Master", followers: 87000, videos: 256, likes: 5200000, avatar: "https://via.placeholder.com/100?text=MM", verified: true },
  { id: 3, name: "Truth Seeker", followers: 156000, videos: 421, likes: 11200000, avatar: "https://via.placeholder.com/100?text=TS", verified: false },
  { id: 4, name: "Cosmic Explorer", followers: 203000, videos: 512, likes: 15600000, avatar: "https://via.placeholder.com/100?text=CE", verified: true },
  { id: 5, name: "Reality Investigator", followers: 87000, videos: 198, likes: 5400000, avatar: "https://via.placeholder.com/100?text=RI", verified: false },
  { id: 6, name: "The Unknown Guide", followers: 312000, videos: 687, likes: 22100000, avatar: "https://via.placeholder.com/100?text=TUG", verified: true },
];

export default function Creators() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Creators</h1>
          <p className="text-muted-foreground">Discover amazing creators on Change for Strange</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {creators.map((creator) => (
            <Card 
              key={creator.id}
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all cursor-pointer p-6 text-center group"
              onClick={() => setLocation(`/creator/${creator.id}`)}
            >
              <div className="mb-4 flex justify-center">
                <div className="relative">
                  <img 
                    src={creator.avatar} 
                    alt={creator.name}
                    className="w-20 h-20 rounded-full object-cover border-2 border-primary/50 group-hover:border-primary transition-colors"
                  />
                  {creator.verified && (
                    <div className="absolute bottom-0 right-0 bg-primary text-black rounded-full p-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
              
              <h3 className="text-xl font-semibold text-foreground mb-1">{creator.name}</h3>
              
              <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                <div className="flex items-center justify-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{(creator.followers / 1000).toFixed(0)}K followers</span>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <Play className="h-4 w-4" />
                  <span>{creator.videos} videos</span>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <Heart className="h-4 w-4" />
                  <span>{(creator.likes / 1000000).toFixed(1)}M likes</span>
                </div>
              </div>
              
              <Button className="w-full bg-primary text-black hover:bg-primary/90">
                Follow
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
