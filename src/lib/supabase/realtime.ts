import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./client";

export const createAuctionChannel = (name = "auction-sync"): RealtimeChannel =>
  supabase.channel(name, {
    config: {
      broadcast: { ack: true },
    },
  });