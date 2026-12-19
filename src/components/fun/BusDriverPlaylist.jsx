import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, ExternalLink,
  Maximize2, Minimize2,
} from 'lucide-react';
import './bus-driver.css';

const PLAYLISTS = {
  nepali: 'PLscFRufiHwjeHGqOzpSz5jXRagi1I4eYS',
  hindi: 'PLcVfz1-_0rj-7o8K2LwOCTT9RP3f-Q53L',
  hindi90: 'PLAFjPVdERAkt7jNU1XW7EWXHLyYyf7Sux',
  nepali90: 'PLD7wW5VULQmg3RSs1XKmTEbAUDzc1O_DG',
};

const ROTATIONS = [
  {
    id: 'raat',
    no: '०१',
    np: 'रातको हाईवे',
    en: 'Raat Ko Highway',
    time: '22:00 – 05:00',
    hours: [22, 23, 0, 1, 2, 3, 4],
    desc: 'सुनसान बाटो, बालिरहेको बत्ती र घरको सम्झना।',
    list: PLAYLISTS.hindi,
  },
  {
    id: 'bihani',
    no: '०२',
    np: 'बिहानीको बाटो',
    en: 'Bihani Ko Bato',
    time: '05:00 – 09:00',
    hours: [5, 6, 7, 8],
    desc: 'बिहानको चिसो हावा, पहिलो बस र नयाँ दिनको सुरुवात।',
    list: PLAYLISTS.nepali,
  },
  {
    id: 'din',
    no: '०३',
    np: 'दिउँसोको यात्रा',
    en: 'Diu Ko Yatra',
    time: '09:00 – 18:00',
    hours: [9, 10, 11, 12, 13, 14, 15, 16, 17],
    desc: 'लामो यात्राका दिउँसोका चर्चित गीतहरू।',
    list: PLAYLISTS.hindi,
  },
  {
    id: 'saanjh',
    no: '०४',
    np: 'साँझको मोड',
    en: 'Saanjh Ko Mod',
    time: '18:00 – 22:00',
    hours: [18, 19, 20, 21],
    desc: 'घाम ओर्लँदा बल्ने बत्ती र बिस्तारै सुस्ताउने मन।',
    list: PLAYLISTS.nepali,
  },
  {
    id: 'hindi90',
    no: '०५',
    theme: 'din',
    np: 'हिन्दी ९०s मूभी',
    en: "90's Hindi Movies · 1990–2010",
    time: '1990 – 2010',
    hours: [],
    desc: 'नब्बेको दशकदेखि २०१० सम्मका हिन्दी चलचित्रका पुराना गीत।',
    list: PLAYLISTS.hindi90,
  },
  {
    id: 'nepali90',
    no: '०६',
    theme: 'saanjh',
    np: 'नेपाली ९०s मूभी',
    en: "90's Nepali Movies · 1990–2010",
    time: '1990 – 2010',
    hours: [],
    desc: 'नब्बेको दशकदेखि २०१० सम्मका नेपाली चलचित्रका पुराना गीत।',
    list: PLAYLISTS.nepali90,
  },
];

const BUNTING = ['#e09a3e', '#c24832', '#2f6b4f', '#4a6ea5', '#e8a33d', '#b8434f'];
const BUNTING_COUNT = 28;

let ytApiPromise = null;

const loadYouTubeApi = () => {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === 'function') {
        try { previous(); } catch { /* ignore */ }
      }
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('YouTube player could not load'));
    document.head.appendChild(script);
    window.setTimeout(() => {
      if (!(window.YT && window.YT.Player)) reject(new Error('YouTube player timed out'));
    }, 9000);
  });
  return ytApiPromise;
};

const nptParts = () => {
  const now = new Date();
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now);
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now)
  );
  return { time, hour };
};

const rotationForHour = (hour) => ROTATIONS.find((r) => r.hours.includes(hour)) || ROTATIONS[2];

const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

const BusDriverPlaylist = () => {
  const initial = useMemo(() => {
    const { time, hour } = nptParts();
    return { time, rotation: rotationForHour(hour) };
  }, []);

  const [clock, setClock] = useState(initial.time);
  const [rotationId, setRotationId] = useState(initial.rotation.id);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [title, setTitle] = useState('');
  const [sub, setSub] = useState('');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(60);
  const [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false);

  const rotation = ROTATIONS.find((r) => r.id === rotationId) || ROTATIONS[2];
  const autoRotation = useMemo(() => {
    const { hour } = nptParts();
    return rotationForHour(hour);
  }, []);

  const playerRef = useRef(null);
  const stageRef = useRef(null);
  const playerHostRef = useRef(null);
  const readyRef = useRef(false);
  const volumeRef = useRef(volume);
  const rotationRef = useRef(rotation);
  const rotationIdRef = useRef(rotation.id);
  const pendingPlayRef = useRef(false);

  rotationRef.current = rotation;
  volumeRef.current = volume;

  // Full screen uses the browser full screen API on the stage.
  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFull = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else if (stageRef.current?.requestFullscreen) {
        stageRef.current.requestFullscreen();
      }
    } catch {
      /* ignore */
    }
  }, []);  // Live Nepal clock (changes the rotation on its own through the day).
  useEffect(() => {
    const tick = () => {
      const { time: t } = nptParts();
      setClock(t);
    };
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);

  const syncMeta = useCallback(() => {
    const p = playerRef.current;
    if (!p || typeof p.getVideoData !== 'function') return;
    try {
      const data = p.getVideoData() || {};
      if (data.title) setTitle(data.title);
      if (data.author) setSub(data.author);
      const d = p.getDuration();
      const t = p.getCurrentTime();
      if (typeof d === 'number' && d > 0) setDuration(d);
      if (typeof t === 'number') setTime(t);
      if (typeof p.getPlayerState === 'function') setPlaying(p.getPlayerState() === 1);
    } catch {
      /* player not ready */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let pollId = 0;
    let instance = null;
    const shouldPlay = pendingPlayRef.current;
    pendingPlayRef.current = false;
    setReady(false);
    setPlaying(false);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !playerHostRef.current) return;
        playerHostRef.current.innerHTML = '';
        const mount = document.createElement('div');
        playerHostRef.current.appendChild(mount);
        try {
          instance = new YT.Player(mount, {
            width: '200',
            height: '120',
            playerVars: {
              list: rotationRef.current.list,
              listType: 'playlist',
              autoplay: shouldPlay ? 1 : 0,
              controls: 0,
              disablekb: 1,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: () => {
                if (cancelled) return;
                playerRef.current = instance;
                readyRef.current = true;
                setReady(true);
                try { instance.setVolume(volumeRef.current); } catch { /* ignore */ }
                if (shouldPlay) {
                  try { instance.playVideo(); } catch { /* ignore */ }
                }
                pollId = window.setInterval(syncMeta, 500);
              },
              onStateChange: (event) => {
                if (event.data === 1) setPlaying(true);
                else if (event.data === 0 || event.data === 2 || event.data === 5) setPlaying(false);
              },
              onError: () => setFailed(true),
            },
          });
        } catch {
          setFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      window.clearInterval(pollId);
      playerRef.current = null;
      readyRef.current = false;
      try { instance?.destroy?.(); } catch { /* ignore */ }
    };
  }, [rotationId, syncMeta]);

  const playRotation = useCallback((next) => {
    setTitle('');
    setSub('');
    setTime(0);
    setDuration(0);
    setFailed(false);
    if (next.id === rotationIdRef.current) {
      const p = playerRef.current;
      if (p && readyRef.current) {
        try { p.playVideo(); } catch { setFailed(true); }
        setPlaying(true);
      }
      return;
    }
    pendingPlayRef.current = true;
    rotationIdRef.current = next.id;
    setRotationId(next.id);
  }, []);

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    try {
      const state = typeof p.getPlayerState === 'function' ? p.getPlayerState() : -1;
      if (state === 1) p.pauseVideo();
      else p.playVideo();
    } catch {
      setFailed(true);
    }
  }, []);

  const skip = useCallback((dir) => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    try {
      if (dir > 0) p.nextVideo();
      else p.previousVideo();
    } catch {
      /* ignore */
    }
  }, []);

  const seek = (event) => {
    const p = playerRef.current;
    if (!p || !readyRef.current || duration <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    try { p.seekTo(ratio * duration, true); } catch { /* ignore */ }
    setTime(ratio * duration);
  };

  const changeVolume = (event) => {
    const value = Number(event.target.value);
    setVolume(value);
    if (value > 0 && muted) {
      setMuted(false);
      try { playerRef.current?.unMute?.(); } catch { /* ignore */ }
    }
    try { playerRef.current?.setVolume?.(value); } catch { /* ignore */ }
  };

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    try {
      if (muted || volume === 0) {
        p.unMute();
        if (volume === 0) {
          setVolume(60);
          p.setVolume(60);
        }
        setMuted(false);
      } else {
        p.mute();
        setMuted(true);
      }
    } catch { /* ignore */ }
  };

  const pct = duration > 0 ? Math.min(100, Math.max(0, (time / duration) * 100)) : 0;
  const autoId = autoRotation.id;
  const playlistUrl = `https://www.youtube.com/playlist?list=${rotation.list}`;

  return (
    <section className={`bdp ${full ? 'bdp-full' : ''}`} data-theme={rotation.theme || rotation.id} aria-label="Ghumna Jam Playlist">
      <div ref={stageRef} className="bdp-stage">
        <img
          className="bdp-bg"
          src="/assets/bus-driver-hero.jpg"
          alt="Suman Travel bus parked at a sunlit Nepali hill bazaar street, with Kathmandu and Biratnagar boards"
        />
        <div className="bdp-shade" aria-hidden="true" />

        <div className="bdp-chrome">
          <span className="bdp-clock">{clock} NPT</span>
          <span className="bdp-onair">
            <span className="bdp-dot" aria-hidden="true" /> <b>ON AIR</b> <span>सवारी</span>
          </span>
          <div className="bdp-chrome-actions">
            <button
              type="button"
              className="bdp-pill bdp-fullbtn"
              onClick={toggleFull}
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              title={full ? 'Exit full screen' : 'Full screen'}
            >
              {full ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              <span className="bdp-fullbtn-txt">{full ? 'Exit' : 'Full screen'}</span>
            </button>
            <a className="bdp-pill bdp-pill-yt" href={playlistUrl} target="_blank" rel="noreferrer">
              YouTube
            </a>
            <a className="bdp-navlink" href="#bdp-rotations">
              Playlists
            </a>
          </div>
        </div>

        <div className="bdp-hero">
          <h3 className="bdp-brand">
            <span className="bdp-brand-np">घुम्न जाम</span>
            <span className="bdp-brand-sub">Ghumna Jam Playlist</span>
            <span className="bdp-brand-tag">Nepali &amp; Hindi highway radio · 90s movie songs</span>
          </h3>
          <div className="bdp-hero-pills">
            <button type="button" onClick={() => playRotation(ROTATIONS[0])}>रातको हाईवे</button>
            <button type="button" onClick={() => playRotation(ROTATIONS[2])}>दिउँसोको यात्रा</button>
            <button type="button" onClick={() => playRotation(ROTATIONS[4])}>हिन्दी ९०s</button>
            <button type="button" onClick={() => playRotation(ROTATIONS[5])}>नेपाली ९०s</button>
          </div>
        </div>

        <div className="bdp-playerwrap">
          <div className="bdp-player" role="region" aria-label="Now playing">
            <div className="bdp-thumb">
              <img src="/assets/bus-driver-hero.jpg" alt="" />
            </div>

            <div className="bdp-now">
              <div className="bdp-meta">
                <div className="bdp-title">{title || rotation.np}</div>
                <div className="bdp-sub">{sub || `${rotation.en} · ${rotation.time}`}</div>
              </div>
              <div className="bdp-seekrow">
                <button type="button" className="bdp-progress" onClick={seek} aria-label="Seek">
                  <span className="bdp-track">
                    <span className="bdp-fill" style={{ width: `${pct}%` }}>
                      <i className="bdp-knob" />
                    </span>
                  </span>
                </button>
                <div className="bdp-times">
                  <span>{formatTime(time)}</span>
                  <span className="bdp-sep">/</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>

            <div className="bdp-controls">
              <button type="button" className="bdp-ctrl" onClick={() => skip(-1)} disabled={!ready} aria-label="Previous song">
                <SkipBack size={18} />
              </button>
              <button
                type="button"
                className="bdp-ctrl bdp-play"
                onClick={togglePlay}
                disabled={!ready}
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button type="button" className="bdp-ctrl" onClick={() => skip(1)} disabled={!ready} aria-label="Next song">
                <SkipForward size={18} />
              </button>
            </div>

            <div className="bdp-vol">
              <button type="button" className="bdp-ctrl bdp-volbtn" onClick={toggleMute} disabled={!ready} aria-label="Mute">
                {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                className="bdp-volrange"
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={changeVolume}
                style={{ '--vol': `${volume}%` }}
                aria-label="Volume"
              />
            </div>
          </div>

          {!ready && !failed && <p className="bdp-note">Loading player…</p>}
          {failed && (
            <p className="bdp-note">
              Player could not load here.{' '}
              <a href={playlistUrl} target="_blank" rel="noreferrer">Open the playlist on YouTube</a>.
            </p>
          )}
        </div>

        <div ref={playerHostRef} className="bdp-yt" aria-hidden="true" />
      </div>

      <div className="bdp-paper">
        <div className="bdp-bunting" aria-hidden="true">
          {Array.from({ length: BUNTING_COUNT }).map((_, i) => (
            <i key={i} style={{ background: BUNTING[i % BUNTING.length] }} />
          ))}
        </div>

        <div className="bdp-board">
          <span className="bdp-board-kicker">PLAYLIST BOARD</span>
          <h4 className="bdp-board-title">यात्राका रोटेसन</h4>
          <span className="bdp-board-sub">FOUR CLOCK ROTATIONS + 90s MOVIE MIXES</span>
        </div>

        <div id="bdp-rotations" className="bdp-rotlist">
          {ROTATIONS.map((rot) => {
            const isCurrent = rotationId === rot.id;
            return (
              <button
                key={rot.id}
                type="button"
                className={`bdp-rot ${isCurrent ? 'on' : ''}`}
                onClick={() => playRotation(rot)}
                aria-pressed={isCurrent}
              >
                <span className="bdp-rot-no">{rot.no}</span>
                <span className="bdp-rot-main">
                  <span className="bdp-rot-top">
                    <span className="bdp-rot-np">{rot.np}</span>
                    <span className="bdp-rot-time">{rot.hours.length ? rot.time : `On demand · ${rot.time}`}</span>
                  </span>
                  <span className="bdp-rot-meta">
                    <span className="bdp-rot-en">{rot.en}</span>
                    {autoId === rot.id && <span className="bdp-tag">अहिले</span>}
                    {isCurrent && playing && (
                      <span className="bdp-tag bdp-tag-on">
                        <span className="bdp-eq" aria-hidden="true"><i /><i /><i /></span> बज्दै
                      </span>
                    )}
                  </span>
                  <span className="bdp-rot-desc">{rot.desc}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="bdp-horn">हर्न <b>ठीक</b> छ <span>· HORN OK PLEASE</span></p>

        <div className="bdp-foot">
          <p className="bdp-foot-text">
            Songs play from YouTube. Pick any rotation, or just press play. The four clock rotations follow Nepal time and change through the day on their own. The two 90s rotations play Hindi and Nepali movie songs from 1990 to 2010. No sign-up needed.
          </p>
          <div className="bdp-foot-links">
            <a href={`https://www.youtube.com/playlist?list=${PLAYLISTS.nepali}`} target="_blank" rel="noreferrer">
              Nepali Yatra playlist <ExternalLink size={10} />
            </a>
            <a href={`https://www.youtube.com/playlist?list=${PLAYLISTS.hindi}`} target="_blank" rel="noreferrer">
              Hindi Highway playlist <ExternalLink size={10} />
            </a>
            <a href={`https://www.youtube.com/playlist?list=${PLAYLISTS.hindi90}`} target="_blank" rel="noreferrer">
              Hindi 90s Movies playlist <ExternalLink size={10} />
            </a>
            <a href={`https://www.youtube.com/playlist?list=${PLAYLISTS.nepali90}`} target="_blank" rel="noreferrer">
              Nepali 90s Movies playlist <ExternalLink size={10} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusDriverPlaylist;
