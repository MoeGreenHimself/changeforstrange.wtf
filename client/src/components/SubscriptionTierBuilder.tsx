import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Lock,
  Users,
  Gift,
  Star,
  Crown,
} from 'lucide-react';

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  description: string;
  benefits: string[];
  color: string;
  icon: React.ReactNode;
  maxMembers?: number;
  isActive: boolean;
}

interface SubscriptionTierBuilderProps {
  tiers?: SubscriptionTier[];
  onTiersSaved?: (tiers: SubscriptionTier[]) => void;
  isCreator?: boolean;
}

const tierTemplates: Array<Omit<SubscriptionTier, 'id'>> = [
  {
    name: 'Supporter',
    price: 4.99,
    description: 'Basic support tier',
    color: 'from-blue-500 to-cyan-500',
    icon: <Star className="w-5 h-5" />,
    benefits: ['Early access to videos', 'Supporter badge in chat', 'Monthly exclusive post'],
    isActive: true,
  },
  {
    name: 'VIP',
    price: 9.99,
    description: 'Premium exclusive content',
    color: 'from-purple-500 to-pink-500',
    icon: <Crown className="w-5 h-5" />,
    benefits: [
      'All Supporter benefits',
      'Exclusive VIP videos',
      'Private chat access',
      'Monthly video request',
      'VIP badge in chat',
    ],
    isActive: true,
  },
  {
    name: 'Elite',
    price: 24.99,
    description: 'Ultimate exclusive access',
    color: 'from-yellow-500 to-orange-500',
    icon: <Crown className="w-5 h-5" />,
    benefits: [
      'All VIP benefits',
      'Personal video messages',
      'Priority support',
      'Custom content requests',
      'Monthly 1-on-1 chat session',
      'Elite badge in chat',
    ],
    isActive: true,
  },
];

export function SubscriptionTierBuilder({
  tiers = [],
  onTiersSaved,
  isCreator = false,
}: SubscriptionTierBuilderProps) {
  const [tiersList, setTiersList] = useState<SubscriptionTier[]>(tiers.length > 0 ? tiers : []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<SubscriptionTier>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddTier = (template: (typeof tierTemplates)[0]) => {
    const newTier: SubscriptionTier = {
      id: Math.random().toString(36).substr(2, 9),
      name: template.name,
      price: template.price,
      description: template.description,
      benefits: template.benefits,
      color: template.color,
      icon: template.icon,
      isActive: true,
    };

    setTiersList([...tiersList, newTier]);
    setShowAddForm(false);
  };

  const handleEditTier = (tier: SubscriptionTier) => {
    setEditingId(tier.id);
    setEditForm({ ...tier });
  };

  const handleSaveEdit = () => {
    if (!editingId || !editForm.name || editForm.price === undefined) return;

    setTiersList(
      tiersList.map((t) =>
        t.id === editingId
          ? {
              ...t,
              name: editForm.name || t.name,
              price: editForm.price || t.price,
              description: editForm.description || t.description,
              benefits: editForm.benefits || t.benefits,
              color: editForm.color || t.color,
              icon: editForm.icon || t.icon,
              isActive: editForm.isActive !== undefined ? editForm.isActive : t.isActive,
            }
          : t
      )
    );

    setEditingId(null);
    setEditForm({});
  };

  const handleDeleteTier = (id: string) => {
    setTiersList(tiersList.filter((t) => t.id !== id));
  };

  const handleToggleTier = (id: string) => {
    setTiersList(
      tiersList.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t))
    );
  };

  const handleSaveTiers = () => {
    if (onTiersSaved) {
      onTiersSaved(tiersList);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Subscription Tiers</h2>
          <p className="text-gray-400 text-sm mt-1">
            Create subscription tiers to give your supporters exclusive content
          </p>
        </div>
        {isCreator && (
          <Button
            onClick={handleSaveTiers}
            disabled={tiersList.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
          >
            <Check className="w-4 h-4" />
            Save Tiers
          </Button>
        )}
      </div>

      {/* Current Tiers */}
      {tiersList.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiersList.map((tier) => (
            <div key={tier.id}>
              {editingId === tier.id ? (
                /* Edit Form */
                <Card className="bg-gray-800 border-gray-700 p-4 space-y-3">
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Tier name"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500"
                  />
                  <div className="flex gap-2">
                    <span className="text-gray-400">$</span>
                    <input
                      type="number"
                      value={editForm.price || 0}
                      onChange={(e) => setEditForm({ ...editForm, price: parseFloat(e.target.value) })}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500"
                    />
                    <span className="text-gray-400">/month</span>
                  </div>
                  <textarea
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Description"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500 resize-none"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveEdit}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={() => setEditingId(null)}
                      variant="outline"
                      className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      Cancel
                    </Button>
                  </div>
                </Card>
              ) : (
                /* Tier Card */
                <Card
                  className={`bg-gradient-to-br ${tier.color} p-6 relative overflow-hidden transition-all ${
                    !tier.isActive ? 'opacity-50' : ''
                  }`}
                >
                  {/* Background Glow */}
                  <div className="absolute inset-0 bg-black/20" />

                  {/* Content */}
                  <div className="relative space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="text-white">{tier.icon}</div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                          <p className="text-sm text-white/80">{tier.description}</p>
                        </div>
                      </div>
                      {!tier.isActive && (
                        <Lock className="w-5 h-5 text-white/50" />
                      )}
                    </div>

                    {/* Price */}
                    <div className="text-3xl font-black text-white drop-shadow-lg">
                      ${tier.price.toFixed(2)}
                      <span className="text-sm font-normal text-white/80">/month</span>
                    </div>

                    {/* Benefits */}
                    <div className="space-y-2">
                      {tier.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-white/90 text-sm">
                          <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    {isCreator && (
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => handleEditTier(tier)}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-white/30 text-white hover:bg-white/20 gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleToggleTier(tier.id)}
                          variant="outline"
                          size="sm"
                          className={`flex-1 border-white/30 text-white hover:bg-white/20 ${
                            !tier.isActive ? 'bg-white/20' : ''
                          }`}
                        >
                          {tier.isActive ? 'Active' : 'Inactive'}
                        </Button>
                        <Button
                          onClick={() => handleDeleteTier(tier.id)}
                          variant="outline"
                          size="sm"
                          className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Tier Section */}
      {isCreator && (
        <div>
          {showAddForm ? (
            <Card className="bg-gray-800 border-gray-700 p-6">
              <h3 className="text-lg font-bold text-white mb-4">Choose a Tier Template</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {tierTemplates.map((template) => (
                  <button
                    key={template.name}
                    onClick={() => handleAddTier(template)}
                    className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg border border-gray-600 hover:border-gray-500 transition-all text-left"
                  >
                    <p className="font-bold text-white mb-1">{template.name}</p>
                    <p className="text-sm text-gray-300 mb-2">${template.price.toFixed(2)}/month</p>
                    <p className="text-xs text-gray-400">{template.description}</p>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  onClick={() => setShowAddForm(false)}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          ) : (
            <Button
              onClick={() => setShowAddForm(true)}
              disabled={tiersList.length >= 5}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold gap-2 py-6"
            >
              <Plus className="w-5 h-5" />
              Add Subscription Tier
            </Button>
          )}
        </div>
      )}

      {/* Empty State */}
      {tiersList.length === 0 && !showAddForm && (
        <Card className="bg-gray-800/50 border-gray-700 border-dashed p-12 text-center">
          <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 mb-2">No subscription tiers yet</p>
          <p className="text-gray-500 text-sm mb-4">
            Create subscription tiers to give your supporters exclusive content
          </p>
          {isCreator && (
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold gap-2"
            >
              <Plus className="w-4 h-4" />
              Create First Tier
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
