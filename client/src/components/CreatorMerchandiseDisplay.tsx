import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ShoppingBag,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  Image,
  DollarSign,
  TrendingUp,
  Eye,
  Heart,
  Share2,
  Settings,
  Upload,
  X,
} from 'lucide-react';

interface MerchandiseProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  externalLink: string;
  category: string;
  views: number;
  clicks: number;
  sales: number;
  createdAt: number;
}

interface MerchandiseDisplayProps {
  creatorId?: string;
  onAddProduct?: (product: MerchandiseProduct) => void;
  onRemoveProduct?: (productId: string) => void;
  onUpdateProduct?: (product: MerchandiseProduct) => void;
  onViewAnalytics?: (productId: string) => void;
}

const mockProducts: MerchandiseProduct[] = [
  {
    id: '1',
    name: 'Luna Starlight Hoodie',
    description: 'Premium quality hoodie with embroidered logo',
    price: 49.99,
    image: 'https://via.placeholder.com/200x200?text=Hoodie',
    externalLink: 'https://merch.example.com/hoodie',
    category: 'Apparel',
    views: 2500,
    clicks: 450,
    sales: 125,
    createdAt: Date.now() - 604800000,
  },
  {
    id: '2',
    name: 'Luna Starlight Mug',
    description: 'Ceramic mug with custom design',
    price: 14.99,
    image: 'https://via.placeholder.com/200x200?text=Mug',
    externalLink: 'https://merch.example.com/mug',
    category: 'Drinkware',
    views: 1800,
    clicks: 320,
    sales: 85,
    createdAt: Date.now() - 432000000,
  },
  {
    id: '3',
    name: 'Luna Starlight T-Shirt',
    description: 'Comfortable cotton t-shirt with front print',
    price: 24.99,
    image: 'https://via.placeholder.com/200x200?text=T-Shirt',
    externalLink: 'https://merch.example.com/tshirt',
    category: 'Apparel',
    views: 3200,
    clicks: 680,
    sales: 210,
    createdAt: Date.now() - 259200000,
  },
];

const categories = ['All', 'Apparel', 'Drinkware', 'Accessories', 'Digital', 'Other'];

export function CreatorMerchandiseDisplay({
  creatorId,
  onAddProduct,
  onRemoveProduct,
  onUpdateProduct,
  onViewAnalytics,
}: MerchandiseDisplayProps) {
  const [products, setProducts] = useState<MerchandiseProduct[]>(mockProducts);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MerchandiseProduct | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    image: '',
    externalLink: '',
    category: 'Apparel',
  });

  const filteredProducts = products.filter((p) =>
    selectedCategory === 'All' ? true : p.category === selectedCategory
  );

  const handleAddProduct = () => {
    if (products.length >= 12) {
      alert('You can only display up to 12 products');
      return;
    }

    const newProduct: MerchandiseProduct = {
      id: Date.now().toString(),
      ...formData,
      views: 0,
      clicks: 0,
      sales: 0,
      createdAt: Date.now(),
    };

    setProducts([...products, newProduct]);
    onAddProduct?.(newProduct);
    setFormData({
      name: '',
      description: '',
      price: 0,
      image: '',
      externalLink: '',
      category: 'Apparel',
    });
    setShowAddForm(false);
  };

  const handleRemoveProduct = (productId: string) => {
    setProducts(products.filter((p) => p.id !== productId));
    onRemoveProduct?.(productId);
  };

  const handleUpdateProduct = (product: MerchandiseProduct) => {
    setProducts(products.map((p) => (p.id === product.id ? product : p)));
    onUpdateProduct?.(product);
    setEditingProduct(null);
  };

  const totalRevenue = products.reduce((sum, p) => sum + p.price * p.sales, 0);
  const totalClicks = products.reduce((sum, p) => sum + p.clicks, 0);
  const totalViews = products.reduce((sum, p) => sum + p.views, 0);
  const conversionRate = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <ShoppingBag className="w-10 h-10 text-blue-400" />
          Merchandise Showcase
        </h1>
        <p className="text-gray-400 text-lg">
          Display up to 12 products on your creator page ({products.length}/12)
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Total Views</p>
          <p className="text-3xl font-black text-blue-400">{totalViews.toLocaleString()}</p>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Total Clicks</p>
          <p className="text-3xl font-black text-purple-400">{totalClicks.toLocaleString()}</p>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Conversion Rate</p>
          <p className="text-3xl font-black text-green-400">{conversionRate}%</p>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 p-6">
          <p className="text-gray-400 text-sm mb-2">Est. Revenue</p>
          <p className="text-3xl font-black text-yellow-400">${totalRevenue.toFixed(2)}</p>
        </Card>
      </div>

      {/* Add Product Button */}
      <Button
        onClick={() => setShowAddForm(true)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 py-3"
      >
        <Plus className="w-5 h-5" />
        Add Product
      </Button>

      {/* Add/Edit Product Form */}
      {(showAddForm || editingProduct) && (
        <Card className="bg-gray-900 border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h3>
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingProduct(null);
              }}
              className="text-gray-400 hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 mb-4">
            {/* Product Image */}
            <div>
              <label className="block text-white font-bold mb-2">Product Image</label>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-gray-600 transition-all">
                <Upload className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm mb-2">Upload product image</p>
                <Button variant="outline" className="border-gray-600 text-gray-300 text-sm">
                  Choose File
                </Button>
              </div>
            </div>

            {/* Product Name */}
            <div>
              <label className="block text-white font-bold mb-2">Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Luna Starlight Hoodie"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-white font-bold mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief product description"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none h-20"
              />
            </div>

            {/* Price & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white font-bold mb-2">Price</label>
                <div className="flex gap-2">
                  <span className="bg-gray-800 rounded-lg px-3 py-3 text-gray-400">$</span>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    placeholder="0.00"
                    step="0.01"
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  {categories.slice(1).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* External Link */}
            <div>
              <label className="block text-white font-bold mb-2">External Link</label>
              <input
                type="url"
                value={formData.externalLink}
                onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
                placeholder="https://merch.example.com/product"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Link to your external merch store (Shopify, Printful, etc.)
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                if (editingProduct) {
                  handleUpdateProduct({
                    ...editingProduct,
                    ...formData,
                  });
                } else {
                  handleAddProduct();
                }
              }}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold"
            >
              {editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
            <Button
              onClick={() => {
                setShowAddForm(false);
                setEditingProduct(null);
              }}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${
              selectedCategory === category
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <Card className="bg-gray-900 border-gray-800 p-12 text-center">
          <ShoppingBag className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg mb-4">No products in this category</p>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
          >
            Add Your First Product
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all">
              {/* Product Image */}
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => setEditingProduct(product)}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemoveProduct(product.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <p className="font-bold text-white mb-1 line-clamp-2">{product.name}</p>
                <p className="text-xs text-gray-400 mb-3">{product.category}</p>

                {/* Price */}
                <div className="mb-3">
                  <p className="text-2xl font-black text-yellow-400">${product.price.toFixed(2)}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-3 text-center text-xs">
                  <div className="bg-gray-800/50 rounded p-2">
                    <Eye className="w-3 h-3 text-blue-400 mx-auto mb-1" />
                    <p className="text-gray-300 font-bold">{product.views}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded p-2">
                    <Heart className="w-3 h-3 text-red-400 mx-auto mb-1" />
                    <p className="text-gray-300 font-bold">{product.clicks}</p>
                  </div>
                  <div className="bg-gray-800/50 rounded p-2">
                    <TrendingUp className="w-3 h-3 text-green-400 mx-auto mb-1" />
                    <p className="text-gray-300 font-bold">{product.sales}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <a
                    href={product.externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View
                  </a>
                  <button
                    onClick={() => onViewAnalytics?.(product.id)}
                    className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-2 px-3 rounded-lg text-sm"
                  >
                    Analytics
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Info Box */}
      <Card className="bg-blue-500/10 border-blue-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-400" />
          Merchandise Display Tips
        </h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li>✓ Display up to 12 products on your creator page</li>
          <li>✓ Link to your external merch store (Shopify, Printful, Teespring, etc.)</li>
          <li>✓ Track views and clicks for each product</li>
          <li>✓ Update products anytime—changes appear immediately</li>
          <li>✓ Use high-quality product images for better engagement</li>
          <li>✓ Promote products in live streams and posts for maximum sales</li>
        </ul>
      </Card>
    </div>
  );
}
