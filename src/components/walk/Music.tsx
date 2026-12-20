import { useEffect, useRef, useState, type RefObject } from "react";
import { arrange, tracks } from "./cafeMusic";
import "./music.css";

import { audius, openverse, type Song } from "./catalog";
const originals: Song[] = tracks.map(({ name, style }, local) => ({
  name,
  style,
  local,
}));

export function Music({
  dialog,
  inside,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  inside: boolean;
}) {
  const stream = useRef<HTMLAudioElement>(null);
  const synth = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    stop?: (seconds: number) => void;
    index?: number;
  } | null>(null);
  const [song, setSong] = useState(originals[0]),
    [playing, setPlaying] = useState(false),
    [waiting, setWaiting] = useState(false);
  const [volume, setVolume] = useState(80),
    [error, setError] = useState(""),
    [status, setStatus] = useState("");
  const [query, setQuery] = useState(""),
    [results, setResults] = useState<Song[]>([]);
  const [position, setPosition] = useState(0),
    [duration, setDuration] = useState(0);
  const manual = useRef(false),
    sequence = useRef({ id: 0 }),
    searchRequest = useRef<AbortController | null>(null);
  const [files, setFiles] = useState<Song[]>([]);
  const urls = useRef<string[]>([]);
  const pick = useRef<HTMLInputElement>(null);
  const [outputs, setOutputs] = useState<MediaDeviceInfo[]>([]);
  const [sink, setSink] = useState("");
  const list = [...originals, ...files, ...results];
  async function chooseOutput(id: string) {
    const audio = stream.current!;
    try {
      await audio.setSinkId(id);
      const ctx = synth.current?.ctx;
      if (ctx && "setSinkId" in ctx)
        await (
          ctx as AudioContext & { setSinkId: (s: string) => Promise<void> }
        ).setSinkId(id);
      setSink(id);
      setError("");
    } catch {
      await audio.setSinkId(sink).catch(() => {});
      setError("Speaker unavailable. Try your default output.");
    }
  }
  useEffect(() => {
    const update = async () => {
      if (
        !navigator.mediaDevices?.enumerateDevices ||
        !stream.current?.setSinkId
      )
        return;
      const devices = await navigator.mediaDevices
        .enumerateDevices()
        .catch(() => []);
      setOutputs(
        devices.filter(
          (d) =>
            d.kind === "audiooutput" && d.deviceId && d.deviceId !== "default",
        ),
      );
    };
    void update();
    navigator.mediaDevices?.addEventListener("devicechange", update);
    return () =>
      navigator.mediaDevices?.removeEventListener("devicechange", update);
  }, []);

  function prepare() {
    if (!synth.current) {
      const ctx = new AudioContext(),
        gain = ctx.createGain();
      gain.gain.value = volume / 100;
      // Bring the quiet synth closer to normal recording levels, limiting peaks.
      const boost = ctx.createGain(),
        limiter = ctx.createDynamicsCompressor();
      boost.gain.value = 3.2;
      limiter.threshold.value = -5;
      limiter.ratio.value = 12;
      limiter.knee.value = 4;
      gain.connect(boost).connect(limiter).connect(ctx.destination);
      if (sink && "setSinkId" in ctx)
        void (ctx as AudioContext & { setSinkId: (s: string) => Promise<void> })
          .setSinkId(sink)
          .catch(() => setSink(""));
      synth.current = { ctx, gain };
    }
    return synth.current;
  }
  function pause() {
    manual.current = true;
    sequence.current.id++;
    stream.current?.pause();
    if (synth.current) void synth.current.ctx.suspend();
    setPlaying(false);
    setWaiting(false);
  }
  async function play(track: Song, user = true) {
    if (user) manual.current = true;
    const token = ++sequence.current.id;
    setSong(track);
    setError("");
    setWaiting(true);
    setPlaying(false);
    const audio = stream.current!;
    try {
      if (track.local !== undefined) {
        audio.pause();
        const sound = prepare();
        await sound.ctx.resume();
        if (sound.ctx.state !== "running")
          throw Error("Audio output suspended");
        if (sequence.current.id !== token) return;
        if (sound.index !== track.local) {
          sound.stop?.(0.15);
          sound.stop = arrange(sound.ctx, track.local, sound.gain);
          sound.index = track.local;
        }
      } else if (track.url) {
        if (synth.current) void synth.current.ctx.suspend();
        if (audio.src !== track.url || audio.error) {
          setDuration(0);
          setPosition(0);
          audio.src = track.url;
        }
        audio.volume = volume / 100;
        await audio.play();
      }
      if (token === sequence.current.id) {
        setPlaying(true);
        setWaiting(false);
      }
    } catch {
      if (token === sequence.current.id) {
        setWaiting(false);
        setError(
          "Couldn’t start this track. Press Play again or choose another song.",
        );
      }
    }
  }
  function step(delta: number) {
    const i = list.indexOf(song);
    void play(list[i < 0 ? 0 : (i + delta + list.length) % list.length]);
  }
  function adjust(value: number) {
    setVolume(value);
    if (stream.current) stream.current.volume = value / 100;
    const sound = synth.current;
    if (sound)
      sound.gain.gain.setTargetAtTime(
        value / 100,
        sound.ctx.currentTime,
        0.025,
      );
  }
  useEffect(() => {
    const audio = stream.current!;
    const requests = sequence.current;
    const localUrls = urls.current;
    return () => {
      requests.id++;
      localUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      searchRequest.current?.abort();
      const sound = synth.current;
      sound?.stop?.(0);
      void sound?.ctx.close();
      synth.current = null;
    };
  }, []);
  // Automatic café ambience only runs until the listener takes control.
  const autoStart = useRef<() => void>(() => {});
  useEffect(() => {
    autoStart.current = () => {
      if (!manual.current && !playing && !waiting)
        void play(originals[0], false);
    };
  });
  useEffect(() => {
    if (!inside || manual.current) return;
    const begin = () => autoStart.current();
    const id = window.setTimeout(begin, 0);
    window.addEventListener("pointerup", begin);
    window.addEventListener("keydown", begin);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("pointerup", begin);
      window.removeEventListener("keydown", begin);
    };
  }, [inside]);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        dialog.current?.open ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.code === "KeyP") {
        if (document.pointerLockElement) document.exitPointerLock();
        dialog.current?.showModal();
      }
      if (e.code === "KeyN") step(1);
      if (e.code === "KeyM") {
        if (playing || waiting) pause();
        else void play(song);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });
  async function search() {
    const q = query.trim();
    searchRequest.current?.abort();
    setResults([]);
    setStatus("");
    if (!q) return;
    const controller = new AbortController();
    searchRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    setStatus("Searching Audius and Jamendo…");
    let count = 0,
      failures = 0;
    await Promise.all(
      [audius, openverse].map(async (find) => {
        try {
          const songs = await find(q, controller.signal);
          if (searchRequest.current !== controller) return;
          count += songs.length;
          setResults((prev) => [...prev, ...songs]);
          if (count) setStatus(count + " tracks · searching…");
        } catch {
          failures++;
        }
      }),
    );
    clearTimeout(timeout);
    if (searchRequest.current !== controller) return;
    setStatus(
      count
        ? count +
            " tracks" +
            (failures ? " · One catalog unavailable" : " · Audius and Jamendo")
        : failures === 2
          ? "Online search unavailable. Try a local file."
          : "No streams found. Try a different title or artist.",
    );
  }
  useEffect(() => {
    if (!waiting) return;
    const timeout = window.setTimeout(() => {
      sequence.current.id++;
      stream.current?.pause();
      setWaiting(false);
      setError("Playback timed out. Press Play or choose a different song.");
    }, 15000);
    return () => window.clearTimeout(timeout);
  }, [waiting, song]);
  const clock = (seconds: number) =>
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0");
  const local = [...files, ...originals].filter((t) =>
    (t.name + " " + t.style).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <audio
        ref={stream}
        preload="none"
        onDurationChange={(e) =>
          setDuration(
            Number.isFinite(e.currentTarget.duration)
              ? e.currentTarget.duration
              : 0,
          )
        }
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onEnded={() => step(1)}
        onError={() => {
          if (song.url) {
            setPlaying(false);
            setWaiting(false);
            setError("Stream unavailable. Try another track.");
          }
        }}
      />
      <dialog
        ref={dialog}
        className="music-box"
        aria-label="Valley music"
        onKeyDown={(e) => e.stopPropagation()}
        onCancel={(e) => e.stopPropagation()}
      >
        <header>
          <h2>Valley music</h2>
          <button
            aria-label="Close music"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        <section className="now-playing">
          <small>
            {waiting
              ? "Connecting…"
              : playing
                ? "Now playing"
                : "Ready to play"}
          </small>
          <h3>{song.name}</h3>
          <p>
            {song.style}{" "}
            {song.source && (
              <>
                <a href={song.source} target="_blank" rel="noreferrer">
                  {song.provider}
                </a>{" "}
                <a href={song.terms} target="_blank" rel="noreferrer">
                  {song.license}
                </a>
              </>
            )}
          </p>
          <div className="transport">
            <button aria-label="Previous track" onClick={() => step(-1)}>
              ◀
            </button>
            <button
              className="play-toggle"
              onClick={() => (playing || waiting ? pause() : void play(song))}
            >
              {waiting ? "Cancel" : playing ? "Pause" : "Play"}
            </button>
            <button aria-label="Next track" onClick={() => step(1)}>
              ▶
            </button>
          </div>
          {song.url && duration > 0 && (
            <label>
              {clock(position)}
              <input
                aria-label="Seek"
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={position}
                onChange={(e) => {
                  stream.current!.currentTime = +e.target.value;
                  setPosition(+e.target.value);
                }}
              />
              <span>{clock(duration)}</span>
            </label>
          )}
          <label>
            Volume
            <input
              type="range"
              aria-label="Music volume"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => adjust(+e.target.value)}
            />
            <span>{volume}%</span>
          </label>
        </section>
        {volume === 0 && (
          <button onClick={() => adjust(65)}>
            Volume at zero · Restore sound
          </button>
        )}
        {outputs.length > 0 && (
          <label>
            Speakers
            <select
              aria-label="Speakers"
              value={sink}
              onChange={(e) => void chooseOutput(e.target.value)}
            >
              <option value="">System default</option>
              {outputs.map((d, i) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || "Output " + (i + 1)}
                </option>
              ))}
            </select>
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void search();
          }}
        >
          <input
            type="search"
            placeholder="Song, artist or genre"
            aria-label="Search music"
            maxLength={100}
            value={query}
            onChange={(e) => {
              searchRequest.current?.abort();
              searchRequest.current = null;
              setQuery(e.target.value);
              setResults([]);
              setStatus("");
            }}
          />
          <button type="submit">Search</button>
        </form>
        <div className="library-actions">
          <input
            type="file"
            ref={pick}
            hidden
            multiple
            accept="audio/*"
            onChange={(e) => {
              const added = Array.from(e.target.files ?? []).map((f) => {
                const url = URL.createObjectURL(f);
                urls.current.push(url);
                return { name: f.name, style: "On this device", url };
              });
              if (!added.length) return;
              e.target.value = "";
              searchRequest.current?.abort();
              searchRequest.current = null;
              setQuery("");
              setResults([]);
              setStatus("");
              setFiles((prev) => [...added, ...prev]);
              void play(added[0]);
            }}
          />
          <button onClick={() => pick.current?.click()}>
            Open audio files
          </button>
          {query.trim() && (
            <a
              href={
                "https://music.youtube.com/search?q=" +
                encodeURIComponent(query.trim())
              }
              target="_blank"
              rel="noreferrer"
            >
              YouTube Music ↗
            </a>
          )}
        </div>
        <small role="status">
          {status || "Search Audius and Jamendo or play your files"}
        </small>
        <div className="tracklist">
          {[...results, ...local].map((item, i) => (
            <button
              key={i}
              onClick={() => void play(item)}
              aria-pressed={song === item}
            >
              <span>
                <b>{item.name}</b>
                <small>
                  {item.style} {item.provider} {item.license}
                </small>
              </span>
              <span>▶</span>
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
