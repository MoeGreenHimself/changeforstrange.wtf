import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  HelpCircle,
  Search,
  MessageSquare,
  BookOpen,
  Users,
  Send,
  Heart,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Clock,
  Star,
} from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface Guide {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  views: number;
  rating: number;
}

interface SupportTicket {
  id: string;
  title: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  updatedAt: number;
}

const faqItems: FAQItem[] = [
  {
    id: '1',
    question: 'How do I get verified as a creator?',
    answer:
      'To become a verified creator, you need to complete our verification process. Submit your identity documents, complete age verification, and meet our community guidelines. Once approved, you\'ll receive a verification badge.',
    category: 'Verification',
  },
  {
    id: '2',
    question: 'How do tips work on STRANGE?',
    answer:
      'Viewers can send tips to creators during streams or on content pages. Tips are processed instantly and creators receive 85% of the tip amount. Tips can be sent with custom messages and trigger interactive effects like Lovense device vibrations.',
    category: 'Monetization',
  },
  {
    id: '3',
    question: 'What\'s the revenue share for ad-supported content?',
    answer:
      'STRANGE offers industry-leading revenue shares: 70-85% depending on your creator tier. Verified creators earn guaranteed minimum CPMs ($2.50-$7.50) plus performance bonuses. This is significantly higher than YouTube (55%) and TikTok.',
    category: 'Monetization',
  },
  {
    id: '4',
    question: 'How do I collaborate with other creators?',
    answer:
      'Verified creators can send collaboration requests to other verified creators. Once accepted, a co-performer agreement is generated and requires digital signatures. Revenue splits are managed automatically and tracked in your earnings dashboard.',
    category: 'Collaboration',
  },
  {
    id: '5',
    question: 'Can I convert my content to NFTs?',
    answer:
      'Yes! You can optionally mint your content as NFTs through Mint Grind. Use CockCoins for limited edition series or ETH for exclusive 1-of-1 pieces. NFT sales are tracked separately and royalties are automatically distributed.',
    category: 'NFTs',
  },
  {
    id: '6',
    question: 'How do I withdraw my earnings?',
    answer:
      'You can withdraw earnings through your Creator Wallet. We support bank transfers, PayPal, and crypto wallets (ETH, USDC). Minimum withdrawal is $10 USD with processing times of 5-7 business days.',
    category: 'Payments',
  },
];

const guides: Guide[] = [
  {
    id: '1',
    title: 'Getting Started as a Creator',
    description: 'Learn how to set up your profile, verify your account, and start creating content.',
    duration: '15 min',
    difficulty: 'beginner',
    views: 12500,
    rating: 4.8,
  },
  {
    id: '2',
    title: 'Maximizing Tips & Engagement',
    description: 'Strategies to increase viewer tips, set up tip goals, and create interactive experiences.',
    duration: '20 min',
    difficulty: 'intermediate',
    views: 8300,
    rating: 4.9,
  },
  {
    id: '3',
    title: 'Advanced Monetization Strategies',
    description: 'Master subscriptions, ad revenue, collaborations, and NFT minting for maximum earnings.',
    duration: '30 min',
    difficulty: 'advanced',
    views: 5200,
    rating: 4.7,
  },
  {
    id: '4',
    title: 'Live Streaming Best Practices',
    description: 'Technical setup, chat management, and audience engagement during live streams.',
    duration: '25 min',
    difficulty: 'intermediate',
    views: 9800,
    rating: 4.8,
  },
];

interface CreatorSupportPageProps {
  onTipCreator?: (creatorId: string, amount: number) => void;
  onSubmitTicket?: (title: string, description: string, priority: string) => void;
}

export function CreatorSupportPage({
  onTipCreator,
  onSubmitTicket,
}: CreatorSupportPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<'faq' | 'guides' | 'tickets' | 'contact'>('faq');
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketPriority, setTicketPriority] = useState('medium');
  const uniqueCategories = faqItems.map((item) => item.category);
  const categories = ['all', ...Array.from(new Set(faqItems.map((item) => item.category)))];
  const filteredFAQ = faqItems.filter((item) => {
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <HelpCircle className="w-10 h-10 text-blue-400" />
          Creator Support Center
        </h1>
        <p className="text-gray-400 text-lg">
          Everything you need to succeed on STRANGE. Guides, FAQs, and support.
        </p>
      </div>

      {/* Support Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Support Articles</p>
          <p className="text-3xl font-black text-blue-400">150+</p>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Video Guides</p>
          <p className="text-3xl font-black text-green-400">{guides.length}</p>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Avg Response Time</p>
          <p className="text-3xl font-black text-purple-400">2 hrs</p>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Satisfaction</p>
          <p className="text-3xl font-black text-yellow-400">98%</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        {(['faq', 'guides', 'tickets', 'contact'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-bold transition-all border-b-2 ${
              activeTab === tab
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab === 'faq' && 'FAQ'}
            {tab === 'guides' && 'Guides'}
            {tab === 'tickets' && 'Support Tickets'}
            {tab === 'contact' && 'Contact'}
          </button>
        ))}
      </div>

      {/* FAQ Tab */}
      {activeTab === 'faq' && (
        <div className="space-y-4">
          {/* Search & Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-4 top-3 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search FAQ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full font-bold text-sm transition-all ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Items */}
          <div className="space-y-3">
            {filteredFAQ.length === 0 ? (
              <Card className="bg-gray-900 border-gray-800 p-8 text-center">
                <p className="text-gray-400">No FAQs found. Try a different search.</p>
              </Card>
            ) : (
              filteredFAQ.map((item) => (
                <Card
                  key={item.id}
                  className="bg-gray-900 border-gray-800 p-4 cursor-pointer hover:border-gray-700 transition-all"
                  onClick={() => setExpandedFAQ(expandedFAQ === item.id ? null : item.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-bold text-white mb-1">{item.question}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    {expandedFAQ === item.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                  </div>

                  {expandedFAQ === item.id && (
                    <div className="mt-4 pt-4 border-t border-gray-800">
                      <p className="text-gray-300 mb-4">{item.answer}</p>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onTipCreator?.('support', 5);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 text-sm"
                      >
                        <Heart className="w-4 h-4" />
                        Tip Support Team
                      </Button>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* Guides Tab */}
      {activeTab === 'guides' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((guide) => (
            <Card key={guide.id} className="bg-gray-900 border-gray-800 p-6 hover:border-gray-700 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-white mb-1">{guide.title}</p>
                  <p className="text-sm text-gray-400">{guide.description}</p>
                </div>
                <BookOpen className="w-6 h-6 text-blue-400 flex-shrink-0" />
              </div>

              <div className="flex items-center gap-4 mb-4 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {guide.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400" />
                  {guide.rating}
                </span>
                <span>{guide.views.toLocaleString()} views</span>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">
                  Watch Guide
                </Button>
                <Button
                  onClick={() => onTipCreator?.('guide-creator', 3)}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800 text-sm gap-1"
                >
                  <Heart className="w-4 h-4" />
                  Tip
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Support Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <Button
            onClick={() => setShowTicketForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 w-full"
          >
            <Send className="w-5 h-5" />
            Create New Ticket
          </Button>

          {showTicketForm && (
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h3 className="text-lg font-bold text-white mb-4">Create Support Ticket</h3>
              <div className="space-y-4 mb-4">
                <div>
                  <label className="block text-white font-bold mb-2">Title</label>
                  <input
                    type="text"
                    placeholder="Brief description of your issue"
                    value={ticketTitle}
                    onChange={(e) => setTicketTitle(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-white font-bold mb-2">Description</label>
                  <textarea
                    placeholder="Provide detailed information about your issue"
                    value={ticketDescription}
                    onChange={(e) => setTicketDescription(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 h-24"
                  />
                </div>

                <div>
                  <label className="block text-white font-bold mb-2">Priority</label>
                  <select
                    value={ticketPriority}
                    onChange={(e) => setTicketPriority(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    onSubmitTicket?.(ticketTitle, ticketDescription, ticketPriority);
                    setShowTicketForm(false);
                    setTicketTitle('');
                    setTicketDescription('');
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  Submit Ticket
                </Button>
                <Button
                  onClick={() => setShowTicketForm(false)}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          )}

          {/* Ticket List */}
          <div className="space-y-3">
            <p className="text-gray-400 text-sm">Your recent tickets</p>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-gray-900 border-gray-800 p-4">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-bold text-white">Verification Process Question</p>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 font-bold">
                    Resolved
                  </span>
                </div>
                <p className="text-sm text-gray-400 mb-3">Ticket #STR-{1000 + i}</p>
                <p className="text-xs text-gray-500">Created 3 days ago</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Contact Tab */}
      {activeTab === 'contact' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6">
            <Mail className="w-8 h-8 text-blue-400 mb-3" />
            <p className="font-bold text-white mb-2">Email Support</p>
            <p className="text-gray-400 text-sm mb-4">
              support@strange.com
            </p>
            <p className="text-xs text-gray-500 mb-4">Response time: 2-4 hours</p>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold">
              Send Email
            </Button>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6">
            <MessageSquare className="w-8 h-8 text-green-400 mb-3" />
            <p className="font-bold text-white mb-2">Live Chat</p>
            <p className="text-gray-400 text-sm mb-4">
              Chat with our support team in real-time
            </p>
            <p className="text-xs text-gray-500 mb-4">Available 24/7</p>
            <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold">
              Start Chat
            </Button>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-6">
            <Users className="w-8 h-8 text-purple-400 mb-3" />
            <p className="font-bold text-white mb-2">Community Forum</p>
            <p className="text-gray-400 text-sm mb-4">
              Connect with other creators and share tips
            </p>
            <p className="text-xs text-gray-500 mb-4">Active community</p>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold">
              Join Forum
            </Button>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 p-6">
            <Phone className="w-8 h-8 text-yellow-400 mb-3" />
            <p className="font-bold text-white mb-2">Phone Support</p>
            <p className="text-gray-400 text-sm mb-4">
              +1 (555) STRANGE-1
            </p>
            <p className="text-xs text-gray-500 mb-4">Mon-Fri, 9am-6pm EST</p>
            <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold">
              Call Now
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
