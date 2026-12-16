"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { glossary, normaliseWord } from "./glossary";

type Mode = "listen" | "repeat" | "shadow" | "recall";
type Segment = { id: number; text: string; zh: string; keywords: string[]; start: number; end: number };
type WordSelection = { word: string; meaning: string; sentence: string };
type YTPlayer = {
  cueVideoById: (options: { videoId: string; startSeconds: number; endSeconds?: number }) => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: { Player: new (id: string, options: Record<string, unknown>) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const VIDEO_ID = "__VIDEO_ID__";
const RANGE_START = Number("__START_SECONDS__");
const RANGE_END = Number("__END_SECONDS__");
const SOURCE_NAME = "__SOURCE__";
const VIDEO_TITLE = "__VIDEO_TITLE__";
const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}&t=${Math.floor(RANGE_START)}s`;
const STORAGE_KEY = "shadowing-practice-v1";
const MODES: { id: Mode; label: string; note: string }[] = [
  { id: "listen", label: "Listen", note: "只听原声" },
  { id: "repeat", label: "Read & Repeat", note: "看句跟读" },
  { id: "shadow", label: "Shadowing", note: "同步模仿" },
  { id: "recall", label: "Recall", note: "关键词回忆" },
];

const formatTime = (seconds: number) => {
  const min = Math.floor(seconds / 60).toString().padStart(2, "0");
  const sec = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${min}:${sec}`;
};

export default function Home() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [dataError, setDataError] = useState("");
  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState("");
  const [mode, setMode] = useState<Mode>("repeat");
  const [speed, setSpeed] = useState(1);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showChinese, setShowChinese] = useState(true);
  const [autoNext, setAutoNext] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loopTarget, setLoopTarget] = useState(1);
  const [loopCount, setLoopCount] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [practising, setPractising] = useState<number[]>([]);
  const [recordingId, setRecordingId] = useState<number | null>(null);
  const [recordings, setRecordings] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState("");
  const [selectedWord, setSelectedWord] = useState<WordSelection | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const gapTimerRef = useRef<number | null>(null);
  const activeRef = useRef<number | null>(null);
  const loopTargetRef = useRef(1);
  const loopCountRef = useRef(0);
  const autoNextRef = useRef(false);
  const segmentsRef = useRef<Segment[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingUrlsRef = useRef<Record<number, string>>({});

  useEffect(() => { activeRef.current = activeId; }, [activeId]);
  useEffect(() => { loopTargetRef.current = loopTarget; }, [loopTarget]);
  useEffect(() => { loopCountRef.current = loopCount; }, [loopCount]);
  useEffect(() => { autoNextRef.current = autoNext; }, [autoNext]);
  useEffect(() => { segmentsRef.current = segments; }, [segments]);

  useEffect(() => {
    fetch("./transcript.json")
      .then((response) => {
        if (!response.ok) throw new Error("字幕文件未找到");
        return response.json();
      })
      .then((data) => {
        const rows = Array.isArray(data.segments) ? data.segments : [];
        const valid = rows.filter((item: Segment) =>
          item && typeof item.text === "string" && Number.isFinite(item.start) &&
          Number.isFinite(item.end) && item.start >= RANGE_START && item.end <= RANGE_END && item.end > item.start
        );
        if (!valid.length) throw new Error("字幕数据为空或时间戳无效");
        setSegments(valid);
      })
      .catch((error) => setDataError(`${error.message}。请检查 public/transcript.json。`));
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (MODES.some((item) => item.id === saved.mode)) setMode(saved.mode);
      if ([0.75, 1, 1.25].includes(saved.speed)) setSpeed(saved.speed);
      if (typeof saved.showEnglish === "boolean") setShowEnglish(saved.showEnglish);
      if (typeof saved.showChinese === "boolean") setShowChinese(saved.showChinese);
      if (typeof saved.autoNext === "boolean") setAutoNext(saved.autoNext);
      if (Array.isArray(saved.completed)) setCompleted(saved.completed);
      if (Array.isArray(saved.practising)) setPractising(saved.practising);
    } catch { /* Ignore corrupted local preferences. */ }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, speed, showEnglish, showChinese, autoNext, completed, practising }));
  }, [mode, speed, showEnglish, showChinese, autoNext, completed, practising]);

  const clearTimers = useCallback(() => {
    if (stopTimerRef.current) window.clearInterval(stopTimerRef.current);
    if (gapTimerRef.current) window.clearTimeout(gapTimerRef.current);
    stopTimerRef.current = null;
    gapTimerRef.current = null;
  }, []);

  const playSegment = useCallback((id: number, resetLoops = true) => {
    const item = segmentsRef.current.find((row) => row.id === id);
    if (!item) return;
    if (!playerRef.current || !playerReady) {
      setNotice("播放器还在加载，请稍候再试。");
      return;
    }
    clearTimers();
    if (resetLoops) {
      loopCountRef.current = 0;
      setLoopCount(0);
    }
    activeRef.current = id;
    setActiveId(id);
    setPractising((prev) => prev.includes(id) ? prev : [...prev, id]);
    playerRef.current.seekTo(item.start, true);
    playerRef.current.setPlaybackRate(speed);
    playerRef.current.playVideo();
    setPlaying(true);
    setNotice("");

    stopTimerRef.current = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      if (player.getCurrentTime() >= item.end - 0.08) {
        player.pauseVideo();
        setPlaying(false);
        if (stopTimerRef.current) window.clearInterval(stopTimerRef.current);
        stopTimerRef.current = null;
        const nextCount = loopCountRef.current + 1;
        loopCountRef.current = nextCount;
        setLoopCount(nextCount);

        if (nextCount < loopTargetRef.current) {
          gapTimerRef.current = window.setTimeout(() => playSegment(id, false), 900);
        } else if (autoNextRef.current) {
          const index = segmentsRef.current.findIndex((row) => row.id === id);
          const next = segmentsRef.current[index + 1];
          if (next) gapTimerRef.current = window.setTimeout(() => playSegment(next.id, true), 900);
        }
      }
    }, 80);
  }, [clearTimers, playerReady, speed]);

  useEffect(() => {
    let cancelled = false;
    const init = () => {
      if (cancelled || !window.YT || playerRef.current) return;
      playerRef.current = new window.YT.Player("youtube-player", {
        videoId: VIDEO_ID,
        playerVars: { start: RANGE_START, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: (event: { target: YTPlayer }) => {
            event.target.cueVideoById({ videoId: VIDEO_ID, startSeconds: RANGE_START });
            event.target.setPlaybackRate(speed);
            setPlayerReady(true);
          },
          onError: () => setPlayerError("视频暂时无法播放。请检查网络，或点击下方原始视频链接。"),
        },
      });
    };
    if (window.YT?.Player) init();
    else {
      window.onYouTubeIframeAPIReady = init;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.onerror = () => setPlayerError("YouTube 播放器加载失败，请检查网络后刷新页面。");
        document.head.appendChild(script);
      }
    }
    return () => { cancelled = true; clearTimers(); };
  }, [clearTimers, speed]);

  useEffect(() => { playerRef.current?.setPlaybackRate(speed); }, [speed]);
  useEffect(() => () => {
    Object.values(recordingUrlsRef.current).forEach(URL.revokeObjectURL);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const stopPlayback = () => {
    clearTimers();
    playerRef.current?.pauseVideo();
    setPlaying(false);
    setLoopCount(0);
    loopCountRef.current = 0;
  };

  const beginRecording = async (id: number) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setNotice("当前浏览器不支持录音，请使用最新版 Chrome、Edge、Safari 或 Firefox。");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (recordingUrlsRef.current[id]) URL.revokeObjectURL(recordingUrlsRef.current[id]);
        const url = URL.createObjectURL(blob);
        recordingUrlsRef.current[id] = url;
        setRecordings((prev) => ({ ...prev, [id]: url }));
        stream.getTracks().forEach((track) => track.stop());
        setRecordingId(null);
        setNotice("录音已保存在此页面会话中，不会上传。");
      };
      recorder.start();
      setRecordingId(id);
      setNotice("正在录音…说完后点击“停止”。");
    } catch {
      setNotice("无法使用麦克风。请在浏览器设置中允许此页面访问麦克风。");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const deleteRecording = (id: number) => {
    if (recordingUrlsRef.current[id]) URL.revokeObjectURL(recordingUrlsRef.current[id]);
    delete recordingUrlsRef.current[id];
    setRecordings((prev) => { const next = { ...prev }; delete next[id]; return next; });
    setNotice("这条录音已删除。");
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    if (next === "listen") setShowEnglish(false);
    if (next === "repeat") setShowEnglish(true);
    if (next === "shadow") setShowEnglish(true);
  };

  const resetProgress = () => {
    if (!window.confirm("确定要清除所有完成标记和练习进度吗？")) return;
    setCompleted([]);
    setPractising([]);
    setActiveId(null);
    localStorage.removeItem(STORAGE_KEY);
    setNotice("学习进度已重置。");
  };

  const active = segments.find((item) => item.id === activeId) || segments[0];
  const progress = segments.length ? (completed.length / segments.length) * 100 : 0;
  const statusText = (id: number) => completed.includes(id) ? "已完成" : practising.includes(id) ? "练习中" : "未练习";
  const visibleSegments = demoMode ? (active ? [active] : []) : segments;
  const modeHint = useMemo(() => MODES.find((item) => item.id === mode)?.note, [mode]);

  return (
    <main className={demoMode ? "app demo-mode" : "app"}>
      <header className="hero">
        <nav className="topbar">
          <a className="brand" href="#top" aria-label="Shadowing 首页"><span>SH</span> Shadowing Lab</a>
          <div className="top-actions">
            <button className={`demo-toggle ${demoMode ? "active" : ""}`} onClick={() => setDemoMode(!demoMode)}>
              {demoMode ? "退出演示" : "演示模式"}
            </button>
          </div>
        </nav>
        <div className="hero-copy" id="top">
          <p className="eyebrow">AI-ASSISTED SPEAKING PRACTICE</p>
          <h1>Shadowing English Practice</h1>
          <p className="subtitle">用真实 YouTube 视频练习影子跟读</p>
          <div className="lesson-meta"><span>{VIDEO_TITLE}</span><i /> <span>Video: {formatTime(RANGE_START)}—{formatTime(RANGE_END)}</span></div>
        </div>
      </header>

      <section className="workspace">
        <div className="video-column">
          <div className="video-shell">
            <div id="youtube-player" />
            {!playerReady && !playerError && <div className="video-loading">正在连接 YouTube…</div>}
          </div>
          {playerError && <p className="alert">{playerError}</p>}
          <div className="source-row">
            <div><small>Source</small><strong>{SOURCE_NAME}</strong></div>
            <a href={VIDEO_URL} target="_blank" rel="noreferrer">Original video: {VIDEO_TITLE} ↗</a>
          </div>
        </div>

        <aside className="practice-panel">
          <div className="progress-head">
            <div><small>YOUR PROGRESS</small><strong>已完成 {completed.length} / {segments.length || "—"}</strong></div>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>

          <div className="mode-grid settings-extra">
            {MODES.map((item) => (
              <button key={item.id} className={mode === item.id ? "active" : ""} onClick={() => changeMode(item.id)}>
                <strong>{item.label}</strong><small>{item.note}</small>
              </button>
            ))}
          </div>

          <div className="control-block">
            <div className="control-row">
              <span>播放速度</span>
              <div className="segmented">{[0.75, 1, 1.25].map((rate) => <button key={rate} className={speed === rate ? "active" : ""} onClick={() => setSpeed(rate)}>{rate.toFixed(rate === 1 ? 1 : 2)}×</button>)}</div>
            </div>
            <div className="control-row settings-extra">
              <span>循环次数</span>
              <div className="segmented">{[[1,"一次"],[3,"三次"],[5,"五次"]].map(([value,label]) => <button key={value} className={loopTarget === value ? "active" : ""} onClick={() => setLoopTarget(Number(value))}>{label}</button>)}</div>
            </div>
            <div className="switch-row">
              <button className={`switch ${showEnglish ? "on" : ""}`} onClick={() => setShowEnglish(!showEnglish)}><span /></button>
              <span>{showEnglish ? "显示英文" : "隐藏英文"}</span>
            </div>
            <div className="switch-row settings-extra">
              <button className={`switch ${showChinese ? "on" : ""}`} onClick={() => setShowChinese(!showChinese)}><span /></button>
              <span>{showChinese ? "显示中文" : "隐藏中文"}</span>
            </div>
            <div className="switch-row settings-extra">
              <button className={`switch ${autoNext ? "on" : ""}`} onClick={() => setAutoNext(!autoNext)}><span /></button>
              <span>自动进入下一句</span>
            </div>
          </div>
          <button className="start-button" disabled={!segments.length || !playerReady} onClick={() => playSegment(segments[0].id)}>开始练习 <span>→</span></button>
          <p className="privacy-note">录音仅保存在当前浏览器会话中，不会上传服务器。</p>
        </aside>
      </section>

      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}

      <section className="practice-section">
        <div className="section-heading">
          <div><p className="eyebrow">SENTENCE PRACTICE</p><h2>{demoMode ? "当前句子" : "逐句练习"}</h2></div>
          <p className="settings-extra">当前模式：<strong>{MODES.find((item) => item.id === mode)?.label}</strong> · {modeHint}</p>
        </div>
        {dataError && <div className="empty-state"><strong>字幕暂时不可用</strong><p>{dataError}</p></div>}
        <div className="sentence-list">
          {visibleSegments.map((item, index) => {
            const isActive = item.id === activeId;
            const concealed = !showEnglish || mode === "listen";
            const recall = mode === "recall";
            return (
              <article key={item.id} className={`sentence-card ${isActive ? "active" : ""}`} onClick={() => playSegment(item.id)}>
                <div className="card-number">{String(demoMode ? segments.findIndex((row) => row.id === item.id) + 1 : index + 1).padStart(2, "0")}</div>
                <div className="sentence-content">
                  <div className="time-pill">{formatTime(item.start)}—{formatTime(item.end)}</div>
                  {recall ? <p className="keywords">{item.keywords.join(" · ")}</p> : (
                    <p className={concealed ? "english concealed" : "english"}>
                      {concealed ? "Tap ‘显示英文’ when you’re ready" : item.text.split(/(\s+)/).map((part, partIndex) => {
                        if (/^\s+$/.test(part)) return part;
                        const key = normaliseWord(part);
                        if (!key) return part;
                        return <button key={`${item.id}-${partIndex}`} className="word-button" onClick={(event) => { event.stopPropagation(); setSelectedWord({ word: part.replace(/^[^a-zA-Z]+|[^a-zA-Z'’]+$/g, ""), meaning: glossary[key] || "结合当前句子理解这个词的含义。", sentence: item.text }); }} aria-label={`查看 ${part} 的中文释义`}>{part}</button>;
                      })}
                    </p>
                  )}
                  {showChinese && <p className="chinese">{item.zh}</p>}
                  {isActive && loopTarget > 1 && <p className="loop-status">循环 {Math.min(loopCount + (playing ? 1 : 0), loopTarget)} / {loopTarget}</p>}
                  <div className="card-actions" onClick={(event) => event.stopPropagation()}>
                    <button className="primary-action" onClick={() => playSegment(item.id)}>{isActive && playing ? "重新播放" : "▶ 播放原声"}</button>
                    <button onClick={() => { setLoopTarget(3); loopTargetRef.current = 3; playSegment(item.id); }}>↻ 循环练习</button>
                    {isActive && playing && <button onClick={stopPlayback}>停止播放</button>}
                    {recordingId === item.id ? <button className="record active" onClick={stopRecording}>■ 停止录音</button> : <button className="record" disabled={recordingId !== null} onClick={() => beginRecording(item.id)}>● 开始录音</button>}
                    {recordings[item.id] && <button onClick={() => new Audio(recordings[item.id]).play()}>▷ 回听录音</button>}
                    {recordings[item.id] && <button className="danger-link" onClick={() => deleteRecording(item.id)}>删除录音</button>}
                  </div>
                </div>
                <button className={`status-button ${completed.includes(item.id) ? "done" : ""}`} onClick={(event) => { event.stopPropagation(); setCompleted((prev) => prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]); }}>
                  <span>{completed.includes(item.id) ? "✓" : "○"}</span>{statusText(item.id)}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {selectedWord && <div className="word-backdrop" onClick={() => setSelectedWord(null)}>
        <aside className="word-popover" role="dialog" aria-modal="true" aria-label="单词释义" onClick={(event) => event.stopPropagation()}>
          <button className="word-close" onClick={() => setSelectedWord(null)} aria-label="关闭释义">×</button>
          <p className="word-label">WORD IN CONTEXT</p>
          <h3>{selectedWord.word}</h3>
          <p className="word-meaning">{selectedWord.meaning}</p>
          <div className="word-context"><span>原句</span><p>{selectedWord.sentence}</p></div>
          <p className="word-tip">释义已按当前句子的语境简化。</p>
        </aside>
      </div>}

      <section className="how-to settings-extra">
        <div><p className="eyebrow">HOW TO PRACTISE</p><h2>如何练习</h2></div>
        <ol>
          <li><span>01</span>先完整听一句。</li><li><span>02</span>看着字幕模仿两到三次。</li>
          <li><span>03</span>隐藏字幕，跟随原声进行 Shadowing。</li><li><span>04</span>录下自己的声音，对比节奏和流畅度。</li>
        </ol>
        <p className="reminder">Shadowing 不是追求第一次就完全同步，而是逐渐模仿原声的发音、停顿、重音、语调和节奏。</p>
      </section>

      <footer className="settings-extra">
        <p>先模仿，再录音，最后对比原声和自己的节奏。</p>
        <button onClick={resetProgress}>重置学习进度</button>
      </footer>
    </main>
  );
}
