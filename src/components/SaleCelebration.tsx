"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface SaleCelebrationProps {
  playerName: string;
  houseName: string;
  soldPrice: number;
  onComplete: () => void;
}

export const SaleCelebration = ({
  playerName,
  houseName,
  soldPrice,
  onComplete,
}: SaleCelebrationProps) => {
  useEffect(() => {
    const timeout = setTimeout(onComplete, 2600);
    return () => clearTimeout(timeout);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="pointer-events-none rounded-3xl bg-white px-5 py-4 text-[#0F172A] shadow-2xl shadow-[#FDE68A]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FDE68A] text-[#92400E]">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#94A3B8]">
            Deal closed
          </p>
          <p className="text-sm font-semibold">
            {playerName} joins {houseName} @ ₹{soldPrice.toLocaleString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
};