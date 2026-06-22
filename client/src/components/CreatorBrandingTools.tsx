import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Palette,
  Upload,
  Type,
  Stamp,
  Image,
  Share2,
  Download,
  Eye,
  Settings,
  Copy,
  Check,
  Zap,
} from 'lucide-react';

interface BrandingKit {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  logo: string;
  watermark: string;
  createdAt: number;
  isDefault: boolean;
}

interface Template {
  id: string;
  name: string;
  type: 'thumbnail' | 'banner' | 'overlay' | 'watermark';
  preview: string;
  dimensions: string;
}

const fontFamilies = [
  { name: 'Inter', value: 'inter' },
  { name: 'Roboto', value: 'roboto' },
  { name: 'Poppins', value: 'poppins' },
  { name: 'Montserrat', value: 'montserrat' },
  { name: 'Playfair Display', value: 'playfair' },
  { name: 'Space Mono', value: 'space-mono' },
];

const templates: Template[] = [
  {
    id: '1',
    name: 'Minimal Modern',
    type: 'thumbnail',
    preview: 'https://via.placeholder.com/200x112?text=Minimal',
    dimensions: '1280x720',
  },
  {
    id: '2',
    name: 'Bold Gradient',
    type: 'banner',
    preview: 'https://via.placeholder.com/200x112?text=Gradient',
    dimensions: '2560x1440',
  },
  {
    id: '3',
    name: 'Gaming Overlay',
    type: 'overlay',
    preview: 'https://via.placeholder.com/200x112?text=Gaming',
    dimensions: '1920x1080',
  },
];

const mockBrandingKit: BrandingKit = {
  id: '1',
  name: 'Luna Starlight Brand',
  primaryColor: '#FFD700',
  secondaryColor: '#FF1493',
  accentColor: '#00CED1',
  fontFamily: 'poppins',
  logo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  watermark: 'LUNA STARLIGHT',
  createdAt: Date.now() - 86400000,
  isDefault: true,
};

interface CreatorBrandingToolsProps {
  currentBrandingKit?: BrandingKit;
  onSaveBranding?: (kit: BrandingKit) => void;
  onDownloadKit?: (kitId: string) => void;
}

export function CreatorBrandingTools({
  currentBrandingKit = mockBrandingKit,
  onSaveBranding,
  onDownloadKit,
}: CreatorBrandingToolsProps) {
  const [activeTab, setActiveTab] = useState<'colors' | 'fonts' | 'assets' | 'templates'>(
    'colors'
  );
  const [primaryColor, setPrimaryColor] = useState(currentBrandingKit.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(currentBrandingKit.secondaryColor);
  const [accentColor, setAccentColor] = useState(currentBrandingKit.accentColor);
  const [selectedFont, setSelectedFont] = useState(currentBrandingKit.fontFamily);
  const [watermarkText, setWatermarkText] = useState(currentBrandingKit.watermark);
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-white flex items-center gap-3">
          <Palette className="w-10 h-10 text-blue-400" />
          Branding Tools
        </h1>
        <p className="text-gray-400 text-lg">
          Create a consistent brand identity across all your content
        </p>
      </div>

      {/* Brand Preview */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-black text-white mb-4">Brand Preview</h3>
        <div className="space-y-4">
          {/* Color Palette Preview */}
          <div className="flex gap-4">
            <div className="flex-1">
              <p className="text-sm text-gray-400 mb-2">Primary Color</p>
              <div
                className="w-full h-24 rounded-lg border-2 border-gray-700"
                style={{ backgroundColor: primaryColor }}
              />
              <p className="text-xs text-gray-500 mt-2">{primaryColor}</p>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-400 mb-2">Secondary Color</p>
              <div
                className="w-full h-24 rounded-lg border-2 border-gray-700"
                style={{ backgroundColor: secondaryColor }}
              />
              <p className="text-xs text-gray-500 mt-2">{secondaryColor}</p>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-400 mb-2">Accent Color</p>
              <div
                className="w-full h-24 rounded-lg border-2 border-gray-700"
                style={{ backgroundColor: accentColor }}
              />
              <p className="text-xs text-gray-500 mt-2">{accentColor}</p>
            </div>
          </div>

          {/* Font Preview */}
          <div>
            <p className="text-sm text-gray-400 mb-2">Font: {selectedFont}</p>
            <div
              className="bg-gray-800 rounded-lg p-6 text-center"
              style={{ fontFamily: selectedFont }}
            >
              <p className="text-4xl font-black text-white mb-2">Your Channel Name</p>
              <p className="text-lg text-gray-300">Premium Content Creator</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800 overflow-x-auto">
        {(['colors', 'fonts', 'assets', 'templates'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-bold transition-all border-b-2 whitespace-nowrap ${
              activeTab === tab
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab === 'colors' && 'Colors'}
            {tab === 'fonts' && 'Fonts'}
            {tab === 'assets' && 'Assets'}
            {tab === 'templates' && 'Templates'}
          </button>
        ))}
      </div>

      {/* Colors Tab */}
      {activeTab === 'colors' && (
        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Color Palette</h3>

            <div className="space-y-4">
              {/* Primary Color */}
              <div>
                <label className="block text-white font-bold mb-2">Primary Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-16 h-12 rounded-lg cursor-pointer"
                  />
                  <div className="flex-1 bg-gray-800 rounded-lg px-4 py-2 text-white font-mono flex items-center justify-between">
                    {primaryColor}
                    <button
                      onClick={() => copyToClipboard(primaryColor, 'primary')}
                      className="text-gray-400 hover:text-gray-300"
                    >
                      {copied === 'primary' ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Secondary Color */}
              <div>
                <label className="block text-white font-bold mb-2">Secondary Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-16 h-12 rounded-lg cursor-pointer"
                  />
                  <div className="flex-1 bg-gray-800 rounded-lg px-4 py-2 text-white font-mono flex items-center justify-between">
                    {secondaryColor}
                    <button
                      onClick={() => copyToClipboard(secondaryColor, 'secondary')}
                      className="text-gray-400 hover:text-gray-300"
                    >
                      {copied === 'secondary' ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-white font-bold mb-2">Accent Color</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-16 h-12 rounded-lg cursor-pointer"
                  />
                  <div className="flex-1 bg-gray-800 rounded-lg px-4 py-2 text-white font-mono flex items-center justify-between">
                    {accentColor}
                    <button
                      onClick={() => copyToClipboard(accentColor, 'accent')}
                      className="text-gray-400 hover:text-gray-300"
                    >
                      {copied === 'accent' ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Fonts Tab */}
      {activeTab === 'fonts' && (
        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Type className="w-6 h-6 text-blue-400" />
              Font Selection
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {fontFamilies.map((font) => (
                <button
                  key={font.value}
                  onClick={() => setSelectedFont(font.value)}
                  className={`p-4 rounded-lg text-center transition-all border-2 ${
                    selectedFont === font.value
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                  }`}
                  style={{ fontFamily: font.value }}
                >
                  <p className="text-lg font-bold text-white">{font.name}</p>
                  <p className="text-xs text-gray-400">Sample Text</p>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Assets Tab */}
      {activeTab === 'assets' && (
        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Image className="w-6 h-6 text-blue-400" />
              Brand Assets
            </h3>

            <div className="space-y-4">
              {/* Logo Upload */}
              <div>
                <label className="block text-white font-bold mb-2">Logo</label>
                <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center hover:border-gray-600 transition-all">
                  <Upload className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-400 mb-2">Upload your logo</p>
                  <Button variant="outline" className="border-gray-600 text-gray-300">
                    Choose File
                  </Button>
                </div>
              </div>

              {/* Watermark */}
              <div>
                <label className="block text-white font-bold mb-2 flex items-center gap-2">
                  <Stamp className="w-5 h-5 text-blue-400" />
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  maxLength={30}
                  placeholder="Your watermark text"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
                <p className="text-xs text-gray-500 mt-2">{watermarkText.length}/30 characters</p>

                {/* Watermark Preview */}
                <div className="mt-4 bg-gray-800/50 rounded-lg p-6 relative overflow-hidden">
                  <img
                    src="https://via.placeholder.com/400x225?text=Video+Thumbnail"
                    alt="Watermark preview"
                    className="w-full rounded"
                  />
                  <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded text-sm font-bold">
                    {watermarkText}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4">Design Templates</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {templates.map((template) => (
                <div key={template.id} className="space-y-3">
                  <img
                    src={template.preview}
                    alt={template.name}
                    className="w-full rounded-lg border border-gray-700"
                  />
                  <div>
                    <p className="font-bold text-white mb-1">{template.name}</p>
                    <p className="text-xs text-gray-400 mb-3">{template.dimensions}</p>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">
                      Use Template
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={() => {
            onSaveBranding?.({
              ...currentBrandingKit,
              primaryColor,
              secondaryColor,
              accentColor,
              fontFamily: selectedFont,
              watermark: watermarkText,
            });
          }}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
        >
          <Check className="w-5 h-5" />
          Save Branding Kit
        </Button>

        <Button
          onClick={() => onDownloadKit?.(currentBrandingKit.id)}
          variant="outline"
          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 gap-2"
        >
          <Download className="w-5 h-5" />
          Download Kit
        </Button>

        <Button
          variant="outline"
          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 gap-2"
        >
          <Share2 className="w-5 h-5" />
          Share Kit
        </Button>
      </div>

      {/* Brand Guidelines */}
      <Card className="bg-blue-500/10 border-blue-500/30 p-6">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Zap className="w-6 h-6 text-blue-400" />
          Brand Guidelines
        </h3>
        <ul className="space-y-2 text-sm text-gray-300">
          <li>✓ Use your primary color for main CTAs and headers</li>
          <li>✓ Use secondary color for accents and highlights</li>
          <li>✓ Apply watermark to all video thumbnails</li>
          <li>✓ Keep font consistent across all content</li>
          <li>✓ Download kit to share with collaborators</li>
        </ul>
      </Card>
    </div>
  );
}
