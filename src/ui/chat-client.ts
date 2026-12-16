"use client";
import { useState, useEffect, useRef } from "react";
import { csrfForBrowser, RequestError, issue } from "./api-calendar";
import type { ChatCommand, Line } from "@/chat/contracts";

export async function chatRequest<T = unknown>(data: ChatCommand): Promise<T> {
  try {
    const csrf = await csrfForBrowser();
    const response = await fetch("/api/chat", {
      method: "POST",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-vts-csrf": csrf,
        "x-photo": data.action === "send" && data.photo ? "1" : "0",
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new RequestError((await response.json()).error);
    return (
      data.action === "photo" || data.action === "staffPhoto"
        ? await response.blob()
        : await response.json()
    ) as T;
  } catch (e) {
    throw e instanceof RequestError ? e : new RequestError("offline");
  }
}
export function useStream<T>(channel: string) {
  const [data, set] = useState<T>(),
    [error, fail] = useState("connecting");
  useEffect(() => {
    if (!channel) return;
    let active = true,
      source: EventSource | undefined,
      timer: number;
    const stop = () => {
      source?.close();
      clearTimeout(timer);
    };
    function retry() {
      if (!active) return;
      stop();
      fail("offline");
      timer = window.setTimeout(connect, 3200);
    }
    async function connect() {
      stop();
      try {
        await chatRequest({ action: "hello" });
        if (!active) return;
        const stream = new EventSource("/api/chat/" + channel);
        source = stream;
        stream.onmessage = (event) => {
          if (!active || stream !== source) return;
          set(JSON.parse(event.data));
          fail("");
        };
        stream.addEventListener("expired", () => {
          stop();
          set(undefined);
          fail("expired");
        });
        stream.onerror = retry;
      } catch (e) {
        if (issue(e) === "denied") {
          fail("denied");
          set(undefined);
        } else retry();
      }
    }
    window.addEventListener("online", connect);
    window.addEventListener("offline", retry);
    void connect();
    return () => {
      active = false;
      stop();
      window.removeEventListener("online", connect);
      window.removeEventListener("offline", retry);
    };
  }, [channel]);
  return { data, error };
}
export const mergeLines = (before: Line[], latest: Line[]) =>
  Array.from(
    new Map([...before, ...latest].map((l) => [l.id, l])).values(),
  ).sort((a, b) => a.at - b.at);

// Retry exactly the same operation, including its idempotency key. Never persist the draft.
export function useOutbox() {
  type Post = Extract<ChatCommand, { action: "send" | "reply" | "note" }>;
  const [error, fail] = useState(""),
    [pending, wait] = useState(false);
  const locked = useRef(false);
  const queue = useRef<{ post: Post; done: () => void } | null>(null);
  async function retry() {
    if (!queue.current || locked.current) return;
    const { post, done } = queue.current;
    locked.current = true;
    wait(true);
    fail("");
    try {
      await chatRequest(post);
      queue.current = null;
      done();
    } catch (e) {
      const reason = issue(e);
      fail(reason);
      if (reason !== "offline" && reason !== "unavailable")
        queue.current = null;
    } finally {
      locked.current = false;
      wait(false);
    }
  }
  useEffect(() => {
    if (error !== "offline" && error !== "unavailable") return;
    const timer = window.setTimeout(retry, 4000);
    window.addEventListener("online", retry);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", retry);
    };
  }, [error]);
  function send(post: Post, done: () => void) {
    if (queue.current) return;
    queue.current = { post, done };
    void retry();
  }
  return {
    send,
    pending,
    error,
    retry,
    held: pending || error === "offline" || error === "unavailable",
    cancel: () => {
      if (!locked.current) {
        queue.current = null;
        fail("");
      }
    },
  };
}
