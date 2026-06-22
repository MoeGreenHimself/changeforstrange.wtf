import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingCart, Star } from "lucide-react";
import { useLocation } from "wouter";

const merchandise = [
  { id: 1, name: "STRANGE Logo T-Shirt", price: 100, rating: 4.8, reviews: 234, image: "https://via.placeholder.com/300x300?text=Tshirt" },
  { id: 2, name: "Mystery Hoodie", price: 150, rating: 4.9, reviews: 156, image: "https://via.placeholder.com/300x300?text=Hoodie" },
  { id: 3, name: "STRANGE Cap", price: 50, rating: 4.7, reviews: 89, image: "https://via.placeholder.com/300x300?text=Cap" },
  { id: 4, name: "Cosmic Mug", price: 30, rating: 4.6, reviews: 145, image: "https://via.placeholder.com/300x300?text=Mug" },
  { id: 5, name: "Mystery Poster", price: 25, rating: 4.8, reviews: 98, image: "https://via.placeholder.com/300x300?text=Poster" },
  { id: 6, name: "STRANGE Backpack", price: 120, rating: 4.9, reviews: 267, image: "https://via.placeholder.com/300x300?text=Backpack" },
  { id: 7, name: "Vinyl Record", price: 35, rating: 5.0, reviews: 45, image: "https://via.placeholder.com/300x300?text=Vinyl" },
  { id: 8, name: "Limited Edition Box", price: 250, rating: 4.9, reviews: 78, image: "https://via.placeholder.com/300x300?text=Box" },
];

export default function Merchandise() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Merchandise</h1>
          <p className="text-muted-foreground">Shop official Change for Strange merchandise</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {merchandise.map((item) => (
            <Card 
              key={item.id}
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all overflow-hidden group"
            >
              <div className="relative overflow-hidden h-48 bg-secondary">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 bg-primary text-black px-2 py-1 rounded text-sm font-semibold">
                  {item.price} CC
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{item.name}</h3>
                
                <div className="flex items-center gap-1 mb-3">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i}
                        className={`h-4 w-4 ${i < Math.floor(item.rating) ? 'fill-primary text-primary' : 'text-muted-foreground'}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">({item.reviews})</span>
                </div>
                
                <Button 
                  className="w-full bg-primary text-black hover:bg-primary/90"
                  onClick={() => setLocation(`/merchandise/${item.id}`)}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Buy Now
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
