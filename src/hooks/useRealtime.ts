import { useEffect } from "react";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

interface RealtimeOptions<T> {
  table: string;
  schema?: string;
  event?: "INSERT" | "UPDATE" | "DELETE";
  onPayload: (payload: RealtimePostgresChangesPayload<T>) => void;
}

export const useRealtime = <T,>({
  table,
  schema = "public",
  event = "UPDATE",
  onPayload,
}: RealtimeOptions<T>) => {
  useEffect(() => {
    const channel = supabase
      .channel(`${schema}-${table}-${event}`)
      .on(
        "postgres_changes",
        { event, schema, table },
        (payload: RealtimePostgresChangesPayload<T>) => {
          onPayload(payload);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [event, onPayload, schema, table]);
};
