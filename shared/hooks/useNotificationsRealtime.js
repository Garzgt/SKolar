"use client";

import { useEffect, useId, useRef } from "react";
import { createClient } from "@/shared/lib/supabase/client";

// Subscribes to live changes on this user's own notifications so sidebars
// and lists can update instantly without needing a page navigation or
// manual refresh. Callbacks are kept in refs so the subscription itself
// stays stable across re-renders instead of resubscribing every time.
export function useNotificationsRealtime(userId, { onInsert, onUpdate } = {}) {
  const onInsertRef = useRef(onInsert);
  const onUpdateRef = useRef(onUpdate);
  // The Supabase browser client is a singleton, so two components (e.g. the
  // sidebar badge and the notifications list) subscribing with the same
  // channel name would collide on the same underlying channel object and
  // throw "cannot add postgres_changes callbacks ... after subscribe()".
  // A per-instance id keeps each caller's channel independent.
  const instanceId = useId();

  useEffect(() => {
    onInsertRef.current = onInsert;
    onUpdateRef.current = onUpdate;
  });

  useEffect(() => {
    if (!userId) return undefined;

    const supabase = createClient();
    let channel;
    let cancelled = false;

    (async () => {
      // Realtime's postgres_changes events are filtered server-side by RLS,
      // which needs the connection's JWT explicitly attached. Without this,
      // subscribe() still reports "SUBSCRIBED" but every event is silently
      // dropped because the socket is otherwise unauthenticated.
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        supabase.realtime.setAuth(session.access_token);
      }
      if (cancelled) return;

      channel = supabase
        .channel(`notifications:${userId}:${instanceId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
          (payload) => onInsertRef.current?.(payload.new)
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
          (payload) => onUpdateRef.current?.(payload.new)
        )
        .subscribe();
    })();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [userId, instanceId]);
}
