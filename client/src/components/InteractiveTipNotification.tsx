import { useEffect, useState } from 'react';
import { Gift, Heart, Sparkles, Volume2 } from 'lucide-react';

interface TipNotification {
  id: string;
  username: string;
  amount: number;
  message?: string;
  timestamp: number;
  animation: 'pop' | 'float' | 'bounce' | 'spin';
}

interface InteractiveTipNotificationProps {
  tip: TipNotification;
  onAnimationComplete?: () => void;
  playSound?: boolean;
  triggerVibration?: () => void;
}

const animationClasses = {
  pop: 'animate-ping scale-100',
  float: 'animate-bounce',
  bounce: 'animate-bounce',
  spin: 'animate-spin',
};

const tipEmojis = ['💛', '🧡', '❤️', '💥', '✨', '👑', '🎁', '💎'];

export function InteractiveTipNotification({
  tip,
  onAnimationComplete,
  playSound = true,
  triggerVibration,
}: InteractiveTipNotificationProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    // Play sound
    if (playSound) {
      playTipSound();
    }

    // Trigger vibration
    if (triggerVibration) {
      triggerVibration();
    }

    // Generate particles
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 100 - 50,
      y: Math.random() * 100 - 50,
    }));
    setParticles(newParticles);

    // Auto-hide after 5 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [tip, playSound, triggerVibration, onAnimationComplete]);

  const playTipSound = () => {
    try {
      const audio = new Audio('/sounds/tip-notification.mp3');
      audio.volume = 0.8;
      audio.play().catch(() => {
        // Silently fail if audio can't play
      });
    } catch (error) {
      // Silently fail
    }
  };

  const emoji = tipEmojis[Math.floor(Math.random() * tipEmojis.length)];
  const tierLabel = tip.amount >= 250 ? 'LEGENDARY' : tip.amount >= 100 ? 'EPIC' : tip.amount >= 50 ? 'RARE' : 'COMMON';
  const tierColor = {
    LEGENDARY: 'from-purple-500 to-pink-500',
    EPIC: 'from-yellow-500 to-orange-500',
    RARE: 'from-blue-500 to-cyan-500',
    COMMON: 'from-green-500 to-emerald-500',
  }[tierLabel];

  return (
    <div
      className={`fixed bottom-20 right-6 z-40 transition-all duration-300 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      {/* Particle Effects */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping"
          style={{
            left: `${particle.x}px`,
            top: `${particle.y}px`,
            animation: `ping 1s cubic-bezier(0, 0, 0.2, 1) infinite`,
          }}
        />
      ))}

      {/* Main Notification Card */}
      <div
        className={`relative bg-gradient-to-br ${tierColor} rounded-2xl p-6 shadow-2xl border-2 border-white/20 backdrop-blur-xl max-w-sm animate-bounce`}
      >
        {/* Glow Effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent opacity-50" />

        {/* Content */}
        <div className="relative space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-4xl animate-spin" style={{ animationDuration: '2s' }}>
                {emoji}
              </span>
              <div>
                <p className="font-bold text-white text-lg">{tip.username}</p>
                <p className="text-xs text-white/80 font-semibold">{tierLabel} TIP</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black text-white drop-shadow-lg">${tip.amount.toFixed(2)}</p>
            </div>
          </div>

          {/* Message */}
          {tip.message && (
            <div className="bg-black/30 rounded-lg p-3 border border-white/20">
              <p className="text-white text-sm italic">"{tip.message}"</p>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between text-white/80 text-xs pt-2">
            <div className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              <span>Thanks for the support!</span>
            </div>
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
          </div>
        </div>

        {/* Animated Border */}
        <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-white/30 via-transparent to-white/30 animate-pulse" />
      </div>

      {/* Floating Text Indicators */}
      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-white font-bold text-sm animate-bounce">
        +${tip.amount.toFixed(2)}
      </div>
    </div>
  );
}

/**
 * Tip notification container for managing multiple notifications
 */
export function TipNotificationContainer() {
  const [notifications, setNotifications] = useState<TipNotification[]>([]);

  const addNotification = (tip: Omit<TipNotification, 'id' | 'timestamp' | 'animation'>) => {
    const animations: Array<'pop' | 'float' | 'bounce' | 'spin'> = ['pop', 'float', 'bounce', 'spin'];
    const newNotification: TipNotification = {
      ...tip,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      animation: animations[Math.floor(Math.random() * animations.length)],
    };

    setNotifications((prev) => [...prev, newNotification]);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <>
      {notifications.map((notification) => (
        <InteractiveTipNotification
          key={notification.id}
          tip={notification}
          onAnimationComplete={() => removeNotification(notification.id)}
          playSound={true}
        />
      ))}
    </>
  );
}
