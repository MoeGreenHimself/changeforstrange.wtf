import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Settings, Eye, Copy, Download, RotateCcw } from 'lucide-react';

interface ChatTheme {
  id: string;
  name: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  messageBackgroundColor: string;
  borderColor: string;
}

const defaultThemes: ChatTheme[] = [
  {
    id: 'dark',
    name: 'Dark (Default)',
    backgroundColor: '#1a1a1a',
    textColor: '#ffffff',
    accentColor: '#FFD700',
    messageBackgroundColor: '#2a2a2a',
    borderColor: '#404040',
  },
  {
    id: 'light',
    name: 'Light',
    backgroundColor: '#ffffff',
    textColor: '#000000',
    accentColor: '#FF6B6B',
    messageBackgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
  },
  {
    id: 'neon',
    name: 'Neon',
    backgroundColor: '#0a0e27',
    textColor: '#00ff88',
    accentColor: '#ff00ff',
    messageBackgroundColor: '#1a1f3a',
    borderColor: '#00ff88',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    backgroundColor: '#001a33',
    textColor: '#e0f2ff',
    accentColor: '#00ccff',
    messageBackgroundColor: '#003d66',
    borderColor: '#0066cc',
  },
];

export default function ChatCustomizer() {
  const [selectedTheme, setSelectedTheme] = useState<ChatTheme>(defaultThemes[0]);
  const [customTheme, setCustomTheme] = useState<ChatTheme>(defaultThemes[0]);
  const [showPreview, setShowPreview] = useState(true);
  const [chatSettings, setChatSettings] = useState({
    fontSize: 14,
    messageOpacity: 100,
    showBadges: true,
    showAvatars: true,
    showTimestamps: true,
    messageAlignment: 'left' as 'left' | 'center',
    borderRadius: 8,
    animateMessages: true,
    maxMessagesVisible: 50,
  });

  const handleThemeSelect = (theme: ChatTheme) => {
    setSelectedTheme(theme);
    setCustomTheme(theme);
  };

  const handleColorChange = (field: keyof ChatTheme, value: string) => {
    setCustomTheme({ ...customTheme, [field]: value });
  };

  const handleExportTheme = () => {
    const themeJson = JSON.stringify(customTheme, null, 2);
    const blob = new Blob([themeJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${customTheme.name}-theme.json`;
    a.click();
  };

  const handleCopyCSS = () => {
    const css = `
.chat-container {
  background-color: ${customTheme.backgroundColor};
  color: ${customTheme.textColor};
  border-color: ${customTheme.borderColor};
  border-radius: ${chatSettings.borderRadius}px;
}

.chat-message {
  background-color: ${customTheme.messageBackgroundColor};
  border-radius: ${chatSettings.borderRadius}px;
  font-size: ${chatSettings.fontSize}px;
  opacity: ${chatSettings.messageOpacity / 100};
}

.chat-accent {
  color: ${customTheme.accentColor};
}
    `.trim();

    navigator.clipboard.writeText(css);
    alert('CSS copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-black text-white py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Chat Customizer</h1>
          <p className="text-gray-400">Design and customize your live chat appearance</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Preset Themes */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h2 className="text-xl font-bold mb-4">Preset Themes</h2>
              <div className="grid grid-cols-2 gap-4">
                {defaultThemes.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeSelect(theme)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedTheme.id === theme.id
                        ? 'border-yellow-500 bg-yellow-500/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: theme.accentColor }}
                      />
                      <span className="font-bold text-sm">{theme.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <div
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.backgroundColor }}
                      />
                      <div
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.messageBackgroundColor }}
                      />
                      <div
                        className="w-6 h-6 rounded"
                        style={{ backgroundColor: theme.accentColor }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            {/* Color Customization */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h2 className="text-xl font-bold mb-4">Colors</h2>
              <div className="grid grid-cols-2 gap-4">
                {/* Background Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Background Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customTheme.backgroundColor}
                      onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customTheme.backgroundColor}
                      onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm"
                    />
                  </div>
                </div>

                {/* Text Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Text Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customTheme.textColor}
                      onChange={(e) => handleColorChange('textColor', e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customTheme.textColor}
                      onChange={(e) => handleColorChange('textColor', e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm"
                    />
                  </div>
                </div>

                {/* Accent Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customTheme.accentColor}
                      onChange={(e) => handleColorChange('accentColor', e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customTheme.accentColor}
                      onChange={(e) => handleColorChange('accentColor', e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm"
                    />
                  </div>
                </div>

                {/* Message Background */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Message Background
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customTheme.messageBackgroundColor}
                      onChange={(e) => handleColorChange('messageBackgroundColor', e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customTheme.messageBackgroundColor}
                      onChange={(e) => handleColorChange('messageBackgroundColor', e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm"
                    />
                  </div>
                </div>

                {/* Border Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Border Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customTheme.borderColor}
                      onChange={(e) => handleColorChange('borderColor', e.target.value)}
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={customTheme.borderColor}
                      onChange={(e) => handleColorChange('borderColor', e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Display Settings */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h2 className="text-xl font-bold mb-4">Display Settings</h2>

              <div className="space-y-4">
                {/* Font Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Font Size: {chatSettings.fontSize}px
                  </label>
                  <input
                    type="range"
                    min="12"
                    max="20"
                    value={chatSettings.fontSize}
                    onChange={(e) =>
                      setChatSettings({ ...chatSettings, fontSize: parseInt(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                {/* Message Opacity */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Message Opacity: {chatSettings.messageOpacity}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={chatSettings.messageOpacity}
                    onChange={(e) =>
                      setChatSettings({
                        ...chatSettings,
                        messageOpacity: parseInt(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                </div>

                {/* Border Radius */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Border Radius: {chatSettings.borderRadius}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={chatSettings.borderRadius}
                    onChange={(e) =>
                      setChatSettings({ ...chatSettings, borderRadius: parseInt(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                {/* Max Messages */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Max Messages Visible: {chatSettings.maxMessagesVisible}
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="10"
                    value={chatSettings.maxMessagesVisible}
                    onChange={(e) =>
                      setChatSettings({
                        ...chatSettings,
                        maxMessagesVisible: parseInt(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                </div>

                {/* Toggles */}
                <div className="space-y-2 pt-4 border-t border-gray-700">
                  {[
                    { key: 'showBadges', label: 'Show Badges' },
                    { key: 'showAvatars', label: 'Show Avatars' },
                    { key: 'showTimestamps', label: 'Show Timestamps' },
                    { key: 'animateMessages', label: 'Animate Messages' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between">
                      <label className="text-sm">{label}</label>
                      <input
                        type="checkbox"
                        checked={chatSettings[key as keyof typeof chatSettings] as boolean}
                        onChange={(e) =>
                          setChatSettings({
                            ...chatSettings,
                            [key]: e.target.checked,
                          })
                        }
                        className="w-4 h-4"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Export Options */}
            <Card className="bg-gray-900 border-gray-800 p-6">
              <h2 className="text-xl font-bold mb-4">Export & Share</h2>

              <div className="flex gap-3">
                <Button
                  onClick={handleExportTheme}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export Theme
                </Button>

                <Button
                  onClick={handleCopyCSS}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy CSS
                </Button>

                <Button
                  onClick={() => setCustomTheme(defaultThemes[0])}
                  variant="outline"
                  className="border-gray-700 flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </Button>
              </div>
            </Card>
          </div>

          {/* Right Panel - Preview */}
          {showPreview && (
            <div className="lg:col-span-1">
              <Card className="bg-gray-900 border-gray-800 p-0 sticky top-4 overflow-hidden">
                <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                  <h3 className="font-bold">Preview</h3>
                  <button
                    onClick={() => setShowPreview(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Chat Preview */}
                <div
                  className="h-96 p-4 overflow-y-auto space-y-3"
                  style={{
                    backgroundColor: customTheme.backgroundColor,
                    color: customTheme.textColor,
                  }}
                >
                  {[
                    {
                      user: 'StreamViewer',
                      message: 'Great stream today!',
                      badge: 'subscriber',
                    },
                    {
                      user: 'ModeratorUser',
                      message: 'Welcome to chat!',
                      badge: 'moderator',
                    },
                    {
                      user: 'You',
                      message: 'Thanks for watching!',
                      badge: 'creator',
                    },
                  ].map((msg, i) => (
                    <div
                      key={i}
                      className="p-2 rounded"
                      style={{
                        backgroundColor: customTheme.messageBackgroundColor,
                        borderRadius: chatSettings.borderRadius,
                        opacity: chatSettings.messageOpacity / 100,
                        fontSize: chatSettings.fontSize,
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="font-bold"
                          style={{ color: customTheme.accentColor }}
                        >
                          {msg.user}
                        </span>
                        {chatSettings.showBadges && (
                          <span
                            className="text-xs px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: customTheme.accentColor + '30',
                              color: customTheme.accentColor,
                            }}
                          >
                            {msg.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-sm">{msg.message}</p>
                    </div>
                  ))}
                </div>

                {/* Input Preview */}
                <div
                  className="p-3 border-t"
                  style={{
                    backgroundColor: customTheme.backgroundColor,
                    borderColor: customTheme.borderColor,
                  }}
                >
                  <input
                    type="text"
                    placeholder="Send a message..."
                    style={{
                      backgroundColor: customTheme.messageBackgroundColor,
                      color: customTheme.textColor,
                      borderColor: customTheme.accentColor,
                    }}
                    className="w-full px-3 py-2 rounded border text-sm"
                  />
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
