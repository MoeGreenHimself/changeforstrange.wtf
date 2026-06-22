import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, Calendar, Users, Zap } from "lucide-react";
import { useLocation } from "wouter";

const contests = [
  { 
    id: 1, 
    title: "Best Mystery Video", 
    prize: "10,000 CockCoins", 
    participants: 234, 
    endsIn: "5 days",
    description: "Create the most intriguing mystery video",
    status: "active"
  },
  { 
    id: 2, 
    title: "Strangest Discovery", 
    prize: "5,000 CockCoins", 
    participants: 156, 
    endsIn: "3 days",
    description: "Share your strangest discovery or experience",
    status: "active"
  },
  { 
    id: 3, 
    title: "Best Explanation", 
    prize: "7,500 CockCoins", 
    participants: 89, 
    endsIn: "10 days",
    description: "Provide the best explanation for unexplained phenomena",
    status: "active"
  },
  { 
    id: 4, 
    title: "Creator Collaboration", 
    prize: "15,000 CockCoins", 
    participants: 45, 
    endsIn: "14 days",
    description: "Collaborate with other creators for unique content",
    status: "active"
  },
];

export default function Contests() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Contests</h1>
          <p className="text-muted-foreground">Participate in contests and win CockCoins</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {contests.map((contest) => (
            <Card 
              key={contest.id}
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all cursor-pointer p-6 group"
              onClick={() => setLocation(`/contest/${contest.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-semibold text-foreground mb-2">{contest.title}</h3>
                  <p className="text-muted-foreground">{contest.description}</p>
                </div>
                <div className="bg-primary/20 text-primary p-3 rounded-lg">
                  <Trophy className="h-6 w-6" />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-4 py-4 border-t border-b border-primary/10">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Prize Pool</div>
                  <div className="font-semibold text-primary">{contest.prize}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    Participants
                  </div>
                  <div className="font-semibold text-foreground">{contest.participants}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Ends In
                  </div>
                  <div className="font-semibold text-foreground">{contest.endsIn}</div>
                </div>
              </div>
              
              <Button className="w-full bg-primary text-black hover:bg-primary/90">
                <Zap className="h-4 w-4 mr-2" />
                Join Contest
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
