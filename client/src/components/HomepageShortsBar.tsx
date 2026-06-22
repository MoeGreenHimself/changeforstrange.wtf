import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  categoryScore: number | string;
}

export function HomepageShortsBar() {
  const [, navigate] = useLocation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [visibleStartIndex, setVisibleStartIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rotationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch ranked categories from backend
  const { data: rankedCategories } = trpc.categoryRanking.getRankedCategories.useQuery();

  useEffect(() => {
    if (rankedCategories) {
      setCategories(rankedCategories);
      setIsLoading(false);
      // Set first category as active by default
      if (rankedCategories.length > 0) {
        setActiveCategory(rankedCategories[0].slug);
      }
    }
  }, [rankedCategories]);

  // Deterministic rotation engine: cyclic shift every 20-30 seconds
  useEffect(() => {
    if (categories.length === 0) return;

    // Rotate every 25 seconds (deterministic, no randomization)
    rotationIntervalRef.current = setInterval(() => {
      setVisibleStartIndex((prevIndex) => {
        // Cyclic shift: move to next category, wrap around to start
        return (prevIndex + 1) % categories.length;
      });
    }, 25000);

    return () => {
      if (rotationIntervalRef.current) {
        clearInterval(rotationIntervalRef.current);
      }
    };
  }, [categories.length]);

  const handleCategoryClick = (slug: string) => {
    setActiveCategory(slug);
    navigate(`/shorts?category=${slug}`);
  };

  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  if (isLoading || categories.length === 0) {
    return (
      <div className="bg-gray-900 border-b border-gray-800 h-20 flex items-center justify-center">
        <div className="text-gray-500 text-sm">Loading Shorts categories...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-950 border-b border-gray-800">
      {/* Shorts Bar Header */}
      <div className="px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2 text-white font-bold">
          <Play className="w-5 h-5 text-red-500 fill-red-500" />
          <span>Shorts</span>
        </div>
      </div>

      {/* Category Scroll Container */}
      <div className="relative flex items-center px-4 pb-3">
        {/* Left Scroll Button */}
        <button
          onClick={handleScrollLeft}
          className="absolute left-0 z-10 p-2 bg-gradient-to-r from-gray-950 to-transparent hover:from-gray-900 transition-all"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5 text-gray-400" />
        </button>

        {/* Category Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto scrollbar-hide px-8 gap-2"
          style={{ scrollBehavior: 'smooth' }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.slug)}
              className={`px-4 py-2 rounded-full whitespace-nowrap font-semibold text-sm transition-all flex-shrink-0 border ${
                activeCategory === category.slug
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-500/50'
                  : 'bg-gray-800 text-gray-300 hover:text-white border-gray-700 hover:border-gray-600 hover:bg-gray-700'
              }`}
            >
              {category.icon && <span className="mr-2">{category.icon}</span>}
              {category.name}
            </button>
          ))}
        </div>

        {/* Right Scroll Button */}
        <button
          onClick={handleScrollRight}
          className="absolute right-0 z-10 p-2 bg-gradient-to-l from-gray-950 to-transparent hover:from-gray-900 transition-all"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Rotation Indicator (subtle) */}
      <div className="h-1 bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-1000"
          style={{
            width: `${((visibleStartIndex + 1) / categories.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
