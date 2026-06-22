import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const isVerified = localStorage.getItem('ageVerified');
    if (isVerified === 'true') {
      setLocation("/home");
    }
  }, [setLocation]);

  const handleEnter = () => {
    localStorage.setItem('ageVerified', 'true');
    setIsExiting(true);
    setTimeout(() => {
      setLocation("/home");
    }, 1000);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background flex items-center justify-center">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('https://files.manuscdn.com/user_upload_by_module/session_file/310519663249783498/NgkIctrGFAolnWuG.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      </div>

      {/* Content Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isExiting ? 0 : 1, y: isExiting ? -20 : 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md px-4"
      >
        {/* Frame Container - Frame image as outer border */}
        <div 
          className="relative w-full"
          style={{
            backgroundImage: "url('https://files.manuscdn.com/user_upload_by_module/session_file/310519663249783498/HFXAQoRGLAOMZcby.png')",
            backgroundSize: "contain",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.8))",
            minHeight: "500px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px 50px 60px 50px"
          }}
        >
          {/* Inner Content Card */}
          <div className="relative w-full h-full bg-black/80 backdrop-blur-md border border-primary/30 rounded-lg overflow-hidden shadow-2xl flex flex-col">
            <div className="flex flex-col items-center h-full">
              
              {/* Logo Section - Top */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 1 }}
                className="relative w-full py-12 flex items-center justify-center border-b border-primary/20 flex-shrink-0"
              >
                <div className="w-64 h-64 flex items-center justify-center">
                   <img 
                    src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663249783498/QAtcaTLuKPfDFTnQ.png" 
                    alt="Jack D. Stranger Logo" 
                    className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(212,175,55,0.6)]"
                  />
                </div>
              </motion.div>

              {/* Warning Text and Actions - Bottom */}
              <div className="w-full p-6 space-y-4 flex-grow flex flex-col justify-between">
                <div className="space-y-3 border-y border-primary/20 py-4 w-full">
                  <div className="flex items-center justify-center gap-2 text-destructive">
                    <Lock className="h-4 w-4" />
                    <span className="text-xs font-bold tracking-widest uppercase">Restricted Access</span>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed font-light text-center">
                    The content within is curated for a mature audience. 
                    By entering, you confirm that you are at least 18 years of age 
                    and consent to view material of a strange and exclusive nature.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col w-full gap-3">
                  <Button 
                    size="sm"
                    onClick={handleEnter}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-serif tracking-widest text-sm h-12 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                  >
                    I AM 18+ • ENTER
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="w-full text-muted-foreground hover:text-destructive hover:bg-transparent text-xs tracking-widest uppercase"
                    onClick={() => window.location.href = 'https://www.google.com'}
                  >
                    Exit
                  </Button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
