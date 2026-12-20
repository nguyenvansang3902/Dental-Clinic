import { NextRequest } from "next/server";
import { read } from "@/auth/http";
import { staffForChat } from "@/auth/service";
import { Problem } from "@/booking/rules";
import { isLocale } from "@/i18n/locales";
import { events, headers, localChat, spend } from "@/chat/http";
import { guestSnapshot, inbox } from "@/chat/service";

export const dynamic = "force-dynamic";
import { concurrent } from "@/auth/limits";
const subscribe = concurrent(64, 5);
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ channel: string }> },
) {
  const { channel } = await params;
  if (!localChat(req) || (channel !== "office" && !isLocale(channel)))
    return new Response(null, { status: 404 });
  if (!spend(read(req, "browser") + "stream", 30))
    return new Response(null, { status: 429 });
  const raw = read(req, channel === "office" ? "session" : "chat");
  if (!raw) return new Response(null, { status: 403 });
  const release = subscribe(raw);
  if (!release) return new Response(null, { status: 429, headers });
  const encoder = new TextEncoder();
  let end = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let timer: ReturnType<typeof setTimeout>,
        active = true,
        running = false,
        again = false,
        last = "",
        serial = 0;
      end = () => {
        if (!active) return;
        active = false;
        release();
        clearTimeout(timer);
        events.off("change", refresh);
        req.signal.removeEventListener("abort", end);
        try {
          controller.close();
        } catch {}
      };
      function refresh() {
        void sync();
      }
      async function sync() {
        if (!active) return;
        if (running) {
          again = true;
          return;
        }
        running = true;
        clearTimeout(timer);
        try {
          if (channel === "office" && !(await staffForChat(raw, false)))
            throw new Problem("expired");
          const snapshot = JSON.stringify(
            isLocale(channel)
              ? await guestSnapshot(raw, channel)
              : await inbox(),
          );
          if (!active) return;
          if ((controller.desiredSize ?? 0) <= 0) {
            end();
            return;
          }
          if (last !== snapshot) {
            controller.enqueue(
              encoder.encode(
                "id: " + ++serial + "\ndata: " + snapshot + "\n\n",
              ),
            );
            last = snapshot;
          } else controller.enqueue(encoder.encode(": keep-alive\n\n"));
        } catch (e) {
          if (active && e instanceof Problem)
            controller.enqueue(encoder.encode("event: expired\ndata: {}\n\n"));
          end();
        } finally {
          running = false;
          if (active) {
            timer = setTimeout(refresh, again ? 60 : 4000);
            again = false;
          }
        }
      }
      if (req.signal.aborted) return end();
      req.signal.addEventListener("abort", end, { once: true });
      events.on("change", refresh);
      refresh();
    },
    cancel() {
      end();
    },
  });
  return new Response(stream, {
    headers: {
      ...headers,
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
