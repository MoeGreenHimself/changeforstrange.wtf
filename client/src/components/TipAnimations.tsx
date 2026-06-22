import { useEffect, useState } from 'react';
import { Zap, Heart, Gift, Star, Flame } from 'lucide-react';

interface TipAnimation {
  id: string;
  amount: number;
  username: string;
  type: 'tip' | 'combo' | 'milestone';
  timestamp: number;
}

interface TipAnimationsProps {
  tips?: TipAnimation[];
  onTipAnimationComplete?: (tipId: string) => void;
}

const tipThresholds = [
  { min: 0, max: 10, icon: '💰', color: 'text-blue-400' },
  { min: 10, max: 25, icon: '🎁', color: 'text-purple-400' },
  { min: 25, max: 50, icon: '⭐', color: 'text-yellow-400' },
  { min: 50, max: 100, icon: '🔥', color: 'text-orange-400' },
  { min: 100, max: Infinity, icon: '👑', color: 'text-pink-400' },
];

export function TipAnimations({ tips = [], onTipAnimationComplete }: TipAnimationsProps) {
  const [activeAnimations, setActiveAnimations] = useState<TipAnimation[]>([]);
  const [comboCount, setComboCount] = useState(0);
  const [lastTipTime, setLastTipTime] = useState(0);

  // Mock tips for demo
  const mockTips: TipAnimation[] = [
    {
      id: '1',
      amount: 5,
      username: 'ProSupporter',
      type: 'tip',
      timestamp: Date.now(),
    },
  ];

  const displayTips = tips.length > 0 ? tips : mockTips;

  useEffect(() => {
    if (displayTips.length === 0) return;

    const latestTip = displayTips[displayTips.length - 1];

    // Check for combo (tip within 3 seconds)
    const timeSinceLastTip = Date.now() - lastTipTime;
    if (timeSinceLastTip < 3000) {
      setComboCount((prev) => prev + 1);
    } else {
      setComboCount(1);
    }

    setLastTipTime(Date.now());
    setActiveAnimations((prev) => [...prev, latestTip]);

    // Remove animation after 4 seconds
    const timer = setTimeout(() => {
      setActiveAnimations((prev) => prev.filter((a) => a.id !== latestTip.id));
      if (onTipAnimationComplete) {
        onTipAnimationComplete(latestTip.id);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [displayTips, lastTipTime, onTipAnimationComplete]);

  const getTipIcon = (amount: number) => {
    const threshold = tipThresholds.find((t) => amount >= t.min && amount < t.max);
    return threshold || tipThresholds[0];
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Floating Tip Animations */}
      {activeAnimations.map((tip, idx) => {
        const threshold = getTipIcon(tip.amount);
        const xOffset = Math.random() * 200 - 100; // Random horizontal offset

        return (
          <div
            key={`${tip.id}-${idx}`}
            className="absolute left-1/2 bottom-1/4 animate-pulse"
            style={{
              animation: `floatUp 4s ease-out forwards`,
              transform: `translateX(calc(-50% + ${xOffset}px))`,
              '--float-distance': '200px',
            } as React.CSSProperties & { '--float-distance': string }}
          >
            {/* Main Tip Display */}
            <div className="text-center">
              <div className={`text-4xl mb-2 ${threshold.color} drop-shadow-lg`}>
                {threshold.icon}
              </div>
              <div className="bg-black/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-yellow-500/50">
                <p className="text-yellow-400 font-bold text-lg">${tip.amount.toFixed(2)}</p>
                <p className="text-white text-xs">{tip.username}</p>
              </div>
            </div>

            {/* Particle Effects */}
            {[...Array(5)].map((_, i) => (
              <div
                key={`particle-${i}`}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                style={{
                  animation: `particle 2s ease-out forwards`,
                  left: '50%',
                  top: '50%',
                  '--angle': `${(i / 5) * 360}deg`,
                  '--distance': '100px',
                } as React.CSSProperties & { '--angle': string; '--distance': string }}
              />
            ))}
          </div>
        );
      })}

      {/* Combo Counter */}
      {comboCount > 1 && (
        <div className="fixed top-1/3 left-1/2 transform -translate-x-1/2 pointer-events-none">
          <div
            className="text-center animate-bounce"
            style={{
              animation: `comboScale 0.6s ease-out`,
            }}
          >
            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 drop-shadow-lg">
              {comboCount}x COMBO!
            </div>
            <div className="text-2xl text-yellow-300 font-bold mt-2">🔥 ON FIRE! 🔥</div>
          </div>
        </div>
      )}

      {/* Milestone Celebration */}
      {comboCount === 5 && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="text-center"
            style={{
              animation: `milestoneExplode 1s ease-out forwards`,
            }}
          >
            <div className="text-8xl mb-4 animate-spin">🎉</div>
            <div className="text-4xl font-black text-yellow-400 drop-shadow-lg">
              5 TIPS IN A ROW!
            </div>
            <div className="text-2xl text-yellow-300 font-bold mt-2">LEGENDARY!</div>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes floatUp {
          0% {
            opacity: 1;
            transform: translateX(calc(-50% + var(--offset, 0px))) translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateX(calc(-50% + var(--offset, 0px))) translateY(var(--float-distance, -200px));
          }
        }

        @keyframes particle {
          0% {
            opacity: 1;
            transform: translate(0, 0);
          }
          100% {
            opacity: 0;
            transform: translate(
              calc(cos(var(--angle, 0deg)) * var(--distance, 100px)),
              calc(sin(var(--angle, 0deg)) * var(--distance, 100px))
            );
          }
        }

        @keyframes comboScale {
          0% {
            transform: translate(-50%, 0) scale(0.5);
            opacity: 0;
          }
          50% {
            transform: translate(-50%, 0) scale(1.2);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 0) scale(1);
            opacity: 1;
          }
        }

        @keyframes milestoneExplode {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// Confetti Component for Extra Celebration
export function ConfettiExplosion() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-10px',
            backgroundColor: ['#FFD700', '#FFA500', '#FF69B4', '#00D9FF', '#00FF00'][
              Math.floor(Math.random() * 5)
            ],
            animation: `confetti ${2 + Math.random() * 1}s ease-in forwards`,
            animationDelay: `${Math.random() * 0.5}s`,
          }}
        />
      ))}

      <style>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
