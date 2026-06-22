import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

// Color mapping for each category - vibrant colors for visual distinction
const categoryColors: Record<string, string> = {
  'lesbian': 'bg-orange-500',
  'transgender': 'bg-pink-500',
  'hentai': 'bg-purple-500',
  'milf': 'bg-blue-500',
  'anal': 'bg-yellow-500',
  'mature': 'bg-red-500',
  'big-tits': 'bg-pink-600',
  'femboy': 'bg-rose-500',
  'queer': 'bg-indigo-500',
  '18-teen': 'bg-pink-400',
  'brunettes': 'bg-amber-700',
  'blondes': 'bg-yellow-400',
  'redheads': 'bg-red-600',
  'asian': 'bg-cyan-500',
  'latina': 'bg-orange-600',
  'ebony': 'bg-slate-700',
  'compilations': 'bg-violet-500',
  'pmv': 'bg-cyan-600',
  'hardcore': 'bg-red-700',
  'dilf': 'bg-blue-700',
};

export default function Categories() {
  const [, setLocation] = useLocation();
  const { data: categories, isLoading } = trpc.categories.getAll.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Categories</h1>
          <p className="text-muted-foreground">Browse premium adult entertainment by category</p>
        </div>

        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories?.map((category: any) => {
            const colorClass = categoryColors[category.slug] || 'bg-primary';
            // Estimate video count (in real app, this would come from database)
            const videoCount = Math.floor(Math.random() * 5000) + 500;
            
            return (
              <div
                key={category.id}
                onClick={() => setLocation(`/category/${category.slug}`)}
                className="cursor-pointer group"
              >
                {/* Colored Icon Square */}
                <div className={`${colorClass} h-24 w-24 rounded-lg mb-4 flex items-center justify-center text-white text-3xl font-bold group-hover:scale-110 transition-transform duration-300`}>
                  ◆
                </div>

                {/* Category Info */}
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {videoCount.toLocaleString()} videos
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
