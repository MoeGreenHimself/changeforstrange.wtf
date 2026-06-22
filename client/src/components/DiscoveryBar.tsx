import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { trpc } from '@/lib/trpc';

type DiscoveryTab = 'featured' | 'newest' | 'suggested' | 'categories';

interface DiscoveryBarProps {
  onTabChange?: (tab: DiscoveryTab) => void;
  activeTab?: DiscoveryTab;
}

export function DiscoveryBar({ onTabChange, activeTab = 'featured' }: DiscoveryBarProps) {
  const [selectedTab, setSelectedTab] = useState<DiscoveryTab>(activeTab);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch ranked categories for dropdown
  const { data: rankedCategories } = trpc.categoryRanking.getRankedCategories.useQuery();

  const handleTabClick = (tab: DiscoveryTab) => {
    setSelectedTab(tab);
    if (tab !== 'categories') {
      setShowCategoryDropdown(false);
    }
    onTabChange?.(tab);
  };

  const handleCategorySelect = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    setShowCategoryDropdown(false);
    onTabChange?.('categories');
  };

  const tabs: { id: DiscoveryTab; label: string; icon?: string }[] = [
    { id: 'featured', label: '⭐ Featured' },
    { id: 'newest', label: '🆕 Newest' },
    { id: 'suggested', label: '✨ Suggested' },
    { id: 'categories', label: '📂 Categories' },
  ];

  return (
    <div className="bg-gray-900 border-b border-gray-800 sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-3">
          {tabs.map((tab) => (
            <div key={tab.id} className="relative">
              <button
                onClick={() => handleTabClick(tab.id)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap font-semibold text-sm transition-all flex items-center gap-2 ${
                  selectedTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {tab.label}
                {tab.id === 'categories' && (
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      showCategoryDropdown ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </button>

              {/* Categories Dropdown */}
              {tab.id === 'categories' && showCategoryDropdown && rankedCategories && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
                  <div className="p-3 space-y-1">
                    {rankedCategories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategorySelect(category.slug)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all text-sm ${
                          selectedCategory === category.slug
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                      >
                        <span className="mr-2">{category.icon || '📁'}</span>
                        {category.name}
                        <span className="ml-2 text-xs text-gray-500">
                          ({Number(category.categoryScore).toFixed(1)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active Category Display */}
      {selectedTab === 'categories' && selectedCategory && (
        <div className="bg-gray-800 px-4 md:px-6 py-2 text-sm text-gray-400">
          Viewing: <span className="text-white font-semibold">{selectedCategory}</span>
        </div>
      )}
    </div>
  );
}
