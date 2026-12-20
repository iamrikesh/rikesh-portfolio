export type Song = {
  name: string;
  style: string;
  local?: number;
  url?: string;
  source?: string;
  license?: string;
  terms?: string;
  provider?: string;
};
type AudiusTrack = {
  id: string;
  title: string;
  user: { name: string };
  permalink: string;
  is_streamable: boolean;
  is_stream_gated: boolean;
  is_available: boolean;
  access?: { stream: boolean };
};
type JamendoTrack = {
  title: string;
  creator: string;
  url: string;
  foreign_landing_url: string;
  license: string;
  license_url: string;
};
const base = "https://api.audius.co/v1/tracks/";
function catalog(search: (q: string, signal: AbortSignal) => Promise<Song[]>) {
  const recent = new Map<string, { expires: number; songs: Song[] }>();
  let resumeAt = 0;
  return async (q: string, signal: AbortSignal) => {
    const key = q.toLowerCase();
    const hit = recent.get(key);
    if (hit && hit.expires > Date.now()) return hit.songs;
    if (Date.now() < resumeAt) throw Error("Search temporarily limited");
    try {
      const songs = await search(q, signal);
      if (recent.size >= 30) recent.delete(recent.keys().next().value!);
      recent.set(key, { songs, expires: Date.now() + 600000 });
      return songs;
    } catch (error) {
      if (error instanceof Response && error.status === 429) {
        const seconds = Number(error.headers.get("retry-after")) || 60;
        resumeAt = Date.now() + seconds * 1000;
      }
      throw error;
    }
  };
}
export const audius = catalog(searchAudius);
export const openverse = catalog(searchOpenverse);
async function searchAudius(q: string, signal: AbortSignal): Promise<Song[]> {
  const params = new URLSearchParams({
    query: q,
    app_name: "ValleyWalk",
    limit: "25",
  });
  const response = await fetch(base + "search?" + params, {
    signal,
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw response;
  const { data }: { data: AudiusTrack[] } = await response.json();
  return data
    .filter(
      (t) =>
        t.is_streamable &&
        t.is_available &&
        !t.is_stream_gated &&
        t.access?.stream &&
        /^[a-zA-Z0-9]+$/.test(t.id),
    )
    .map((t) => ({
      name: t.title,
      style: t.user.name,
      source: "https://audius.co" + t.permalink,
      url: base + t.id + "/stream?app_name=ValleyWalk",
      provider: "Audius",
    }));
}
async function searchOpenverse(
  q: string,
  signal: AbortSignal,
): Promise<Song[]> {
  const params = new URLSearchParams({
    q,
    category: "music",
    source: "jamendo",
    license: "cc0,by",
    page_size: "20",
    mature: "false",
  });
  const response = await fetch(
    "https://api.openverse.org/v1/audio/?" + params,
    { signal, referrerPolicy: "no-referrer" },
  );
  if (!response.ok) throw response;
  const { results }: { results: JamendoTrack[] } = await response.json();
  return results
    .filter(
      (r) =>
        /^https:\/\/[\w.-]+\.jamendo\.com\//.test(r.url) &&
        ["cc0", "by"].includes(r.license) &&
        r.license_url?.startsWith("https://creativecommons.org/") &&
        r.foreign_landing_url?.startsWith("https://www.jamendo.com/"),
    )
    .map((r) => ({
      name: r.title,
      style: r.creator,
      url: r.url,
      source: r.foreign_landing_url,
      terms: r.license_url,
      license: r.license === "cc0" ? "CC0" : "CC BY",
      provider: "Jamendo",
    }));
}
