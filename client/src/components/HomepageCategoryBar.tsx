import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  categoryScore: number | string;
}

export function HomepageCategoryBar() {
  const [, navigate] = useLocation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [visibleStartIndex, setVisibleStartIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rotationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch ranked categories from backend
  const { data: rankedCategories } = trpc.categoryRanking.getRankedCategories.useQuery();

  useEffect(() => {
    if (rankedCategories) {
      setCategories(rankedCategories);
      setIsLoading(false);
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
    navigate(`/category/${slug}`);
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
      <div className="bg-gray-900 border-b border-gray-800 h-16 flex items-center justify-center">
        <div className="text-gray-500 text-sm">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
      <div className="relative flex items-center">
        {/* Left Scroll Button */}
        <button
          onClick={handleScrollLeft}
          className="absolute left-0 z-10 p-2 bg-gradient-to-r from-gray-900 to-transparent hover:from-gray-800 transition-all"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5 text-gray-400" />
        </button>

        {/* Category Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto scrollbar-hide px-12 gap-2 py-3"
          style={{ scrollBehavior: 'smooth' }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.slug)}
              className="px-4 py-2 rounded-full whitespace-nowrap font-semibold text-sm transition-all flex-shrink-0 hover:bg-gray-700 bg-gray-800 text-gray-300 hover:text-white border border-gray-700 hover:border-gray-600"
            >
              {category.icon && <span className="mr-2">{category.icon}</span>}
              {category.name}
            </button>
          ))}
        </div>

        {/* Right Scroll Button */}
        <button
          onClick={handleScrollRight}
          className="absolute right-0 z-10 p-2 bg-gradient-to-l from-gray-900 to-transparent hover:from-gray-800 transition-all"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Rotation Indicator (subtle) */}
      <div className="h-1 bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000"
          style={{
            width: `${((visibleStartIndex + 1) / categories.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
