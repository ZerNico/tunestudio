import { createHash } from "node:crypto";
import { type FileHandle, open } from "node:fs/promises";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { setTimeout as sleep } from "node:timers/promises";

import { Context, Effect, Layer, Schema } from "effect";

import { abortable } from "../abortable";

/** How often a download reports its progress. */
const PROGRESS_INTERVAL_MS = 100;
/**
 * How long a file download waits before each new try after a dropped connection or a server error (it carries on
 * where it stopped when the server allows it): models are hundreds of MB, and one dropped connection shouldn't fail
 * them.
 */
export const RETRY_DELAYS_MS = [1_000, 3_000, 10_000];
/** A download failed: offline, a server error, or a host that isn't allowed. */
export class DownloadFailed extends Schema.TaggedError<DownloadFailed>()("DownloadFailed", {
  url: Schema.String,
  message: Schema.String,
}) {}

/** Tighter rules for one download than the app-wide host list. */
export interface DownloadLimits {
  /** Only these hosts, for the request and every redirect. */
  readonly hosts?: readonly string[];
  /** Fails once the file grows past this many bytes. */
  readonly maxBytes?: number;
}

interface DownloadsShape {
  /** Fetches and parses a JSON document. */
  readonly json: (url: string) => Effect.Effect<unknown, DownloadFailed>;
  readonly text: (url: string) => Effect.Effect<string, DownloadFailed>;
  /** Where `url` redirects to, without following it (absolute). */
  readonly redirect: (url: string) => Effect.Effect<string, DownloadFailed>;
  /**
   * Streams `url` into `file`, hashing it on the way. `onBytes` gets the bytes received so far
   * and the total when the server sent one.
   */
  readonly file: (
    url: string,
    file: string,
    onBytes: (received: number, total: number | null) => Effect.Effect<void>,
    limits?: DownloadLimits,
  ) => Effect.Effect<{ sha256: string; size: number }, DownloadFailed>;
}

/** HTTPS downloads from a fixed list of hosts. Tests provide their own. */
export class Downloads extends Context.Service<Downloads, DownloadsShape>()("studio/Downloads") {}

/** Where tools come from: GitHub releases (yt-dlp, QuickJS, ffmpeg for Windows and Linux) and macOS ffmpeg builds. */
export const TOOL_HOSTS = [
  "api.github.com",
  "github.com",
  "objects.githubusercontent.com",
  "release-assets.githubusercontent.com",
  "ffmpeg.martin-riedl.de",
];

/** Where YouTube's thumbnails come from (the preview in the new-project dialog). */
export const THUMBNAIL_HOSTS = ["i.ytimg.com"];

/**
 * Where covers come from: the iTunes Search API, Deezer, MusicBrainz with the Cover Art Archive
 * (served from archive.org's storage servers), and their image CDNs. A host starting with a dot
 * allows its subdomains.
 */
export const COVER_HOSTS = [
  "itunes.apple.com",
  ".mzstatic.com",
  "api.deezer.com",
  ".dzcdn.net",
  "musicbrainz.org",
  "coverartarchive.org",
  "archive.org",
  ".archive.org",
];

/** Where models come from: Hugging Face, whose files are served from its CDN. */
export const MODEL_HOSTS = ["huggingface.co", ".hf.co"];

/** Where lyrics come from. */
export const LYRICS_HOSTS = ["lrclib.net"];

/** Whether `host` is on `hosts` (exactly, or as a subdomain of an entry starting with a dot). */
export function hostAllowed(host: string, hosts: readonly string[]): boolean {
  return hosts.some((entry) => (entry.startsWith(".") ? host.endsWith(entry) : host === entry));
}

const USER_AGENT = "TuneStudio";

const failure = (url: string, message: string) => new DownloadFailed({ url, message });
const tooLarge = (url: string) => failure(url, "The file is larger than expected.");

/** A failure worth trying again: the server was busy or failing (the request was fine). */
class ServerBusy extends Error {}

/** Node's codes for a connection that failed or broke off. */
const NETWORK_CODES = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EPIPE", "ENETUNREACH", "EAI_AGAIN"]);

/**
 * Whether a failed try may work next time: a busy server or a broken connection (`fetch` and its body streams fail
 * with a TypeError, "fetch failed" or "terminated"), not a refusal or a disk that can't take the file.
 */
const transient = (error: unknown): boolean =>
  error instanceof ServerBusy ||
  error instanceof TypeError ||
  (error instanceof Error && NETWORK_CODES.has((error as NodeJS.ErrnoException).code ?? ""));

/** Writes all of `bytes` (a write may take only part of them). */
async function writeAll(out: FileHandle, bytes: Uint8Array) {
  for (let at = 0; at < bytes.byteLength;) {
    const { bytesWritten } = await out.write(bytes, at, bytes.byteLength - at);
    at += bytesWritten;
  }
}

/**
 * Runs a request, turning any failure into a `DownloadFailed` for `url`. Cancelled, it waits until the file being
 * written is closed, so removing it afterwards can't race the last writes.
 */
const attempt = <A>(url: string, run: (signal: AbortSignal) => Promise<A>) =>
  abortable({
    try: run,
    catch: (error) =>
      error instanceof DownloadFailed
        ? error
        : failure(url, error instanceof Error ? error.message : "The download failed."),
  });

/** Real downloads with `fetch`. Every request and every redirect must stay on `hosts` (HTTPS only, unless `allowHttp`). */
export function downloadsLayer(options: {
  hosts: readonly string[];
  allowHttp?: boolean;
  /** The waits before each new try of a file (tests make them short). */
  retryDelaysMs?: readonly number[];
}) {
  const retryDelays = options.retryDelaysMs ?? RETRY_DELAYS_MS;
  const allowed = (url: string) => {
    try {
      const parsed = new URL(url);
      const secure = parsed.protocol === "https:" || (options.allowHttp === true && parsed.protocol === "http:");
      return secure && hostAllowed(parsed.hostname, options.hosts);
    } catch {
      return false;
    }
  };

  /**
   * Follows redirects by hand, so each hop is checked against the allowed hosts. `from`: only the bytes from there on
   * (the server may still send the whole file: then the status isn't 206).
   */
  const request = (
    url: string,
    signal: AbortSignal,
    follow = true,
    hosts?: readonly string[],
    from = 0,
  ): Promise<Response> =>
    (async () => {
      let current = url;
      const headers: Record<string, string> = { "user-agent": USER_AGENT };
      if (from > 0) headers.range = `bytes=${from}-`;
      for (let hop = 0; hop < 8; hop++) {
        if (!allowed(current) || (hosts && !hostAllowed(new URL(current).hostname, hosts)))
          throw failure(url, `Downloads from ${new URL(current).hostname} aren't allowed.`);
        const response = await fetch(current, { redirect: "manual", signal, headers });
        const location = response.headers.get("location");
        if (response.status >= 300 && response.status < 400 && location) {
          const next = new URL(location, current).toString();
          if (!follow) return new Response(null, { status: 204, headers: { location: next } });
          current = next;
          continue;
        }
        if (response.status >= 500 || response.status === 429) {
          await response.body?.cancel();
          throw new ServerBusy(`The server answered ${response.status}.`);
        }
        if (!response.ok) throw failure(url, `The server answered ${response.status}.`);
        return response;
      }
      throw failure(url, "Too many redirects.");
    })();

  return Layer.succeed(Downloads, {
    json: (url) => attempt(url, async (signal) => (await request(url, signal)).json() as Promise<unknown>),
    text: (url) => attempt(url, async (signal) => (await request(url, signal)).text()),
    redirect: (url) =>
      attempt(url, async (signal) => {
        const response = await request(url, signal, false);
        const location = response.headers.get("location");
        if (!location) throw failure(url, "The download link didn't point anywhere.");
        return location;
      }),
    file: (url, file, onBytes, limits) =>
      attempt(url, async (signal) => {
        const maxBytes = limits?.maxBytes ?? Infinity;
        let hash = createHash("sha256");
        let received = 0;
        for (let retry = 0; ; retry++) {
          try {
            const response = await request(url, signal, true, limits?.hosts, received);
            if (!response.body) throw failure(url, "The server sent nothing.");
            // A server that ignores the range sends the whole file again: start over.
            if (received > 0 && response.status !== 206) {
              hash = createHash("sha256");
              received = 0;
            }
            const rest = Number(response.headers.get("content-length")) || null;
            const total = rest === null ? null : received + rest;
            if (total !== null && total > maxBytes) {
              await response.body.cancel();
              throw tooLarge(url);
            }
            // Each chunk is on disk before it counts, so after a broken connection the file, the hash and `received`
            // agree on where to carry on. The file is closed before this returns or fails (`attempt` relies on it).
            const out = await open(file, received > 0 ? "a" : "w");
            try {
              // Progress goes to the renderer: a few times a second is plenty, one message per network chunk
              // (thousands a second) keeps it too busy to even repaint the window.
              let reported = 0;
              for await (const chunk of Readable.fromWeb(response.body as WebReadableStream<Uint8Array>)) {
                const bytes = chunk as Uint8Array;
                if (received + bytes.byteLength > maxBytes) throw tooLarge(url);
                await writeAll(out, bytes);
                hash.update(bytes);
                received += bytes.byteLength;
                if (Date.now() - reported >= PROGRESS_INTERVAL_MS) {
                  reported = Date.now();
                  await Effect.runPromise(onBytes(received, total));
                }
              }
            } finally {
              await out.close();
            }
            await Effect.runPromise(onBytes(received, total));
            return { sha256: hash.digest("hex"), size: received };
          } catch (error) {
            const delay = retryDelays[retry];
            if (signal.aborted || !transient(error) || delay === undefined) throw error;
            await sleep(delay, undefined, { signal });
          }
        }
      }),
  });
}
