import { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./client";

export const createAuctionChannel = (): RealtimeChannel =>
  supabase.channel("auction-live");
