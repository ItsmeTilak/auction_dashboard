"use client";

import { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuctionDataProvider } from "@/context/AuctionDataContext";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

export const AppProviders = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuctionDataProvider>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
        <Sonner />
      </AuctionDataProvider>
    </QueryClientProvider>
  );
};