// مشغّل الصوت العالمي: يدعم التشغيل المتواصل (درس / وحدة / مستوى / المنهج)، الخلفية، والتنزيل بدون إنترنت
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio, AVPlaybackStatus } from 'expo-av';
import {
  getAllReadyLessonsInOrder,
  getLesson,
  getLevel,
  getReadyLessonsOfUnit,
  getUnit,
  getUnitsOfLevel,
} from '../data';
import {
  deleteAllDownloadedAudio,
  downloadLessonAudio,
  getDownloadedSizeBytes,
  getPlayableAudioUri,
  isOfflineStorageSupported,
  listDownloadedLessonIds,
} from '../services/audioStorage';

const LAST_AUDIO_KEY = 'aqeedah_last_audio_v1';
const RATES = [0.75, 0.85, 1, 1.15, 1.25, 1.5] as const;

export interface LastAudioState {
  lessonId: string;
  positionMs: number;
}

export interface DownloadProgress {
  label: string;
  done: number;
  total: number;
}

interface AudioContextValue {
  currentLessonId: string | null;
  queue: string[];
  queueIndex: number;
  queueLabel: string | null;
  isPlaying: boolean;
  isLoading: boolean;
  positionMs: number;
  durationMs: number;
  rate: number;
  autoAdvance: boolean;
  error: string | null;
  lastAudio: LastAudioState | null;
  offlineSupported: boolean;
  downloadedIds: Set<string>;
  downloadedBytes: number;
  downloading: DownloadProgress | null;
  playLesson: (lessonId: string, queueIds?: string[], label?: string, startPositionMs?: number) => Promise<void>;
  playUnit: (unitId: string, startLessonId?: string) => Promise<void>;
  playLevel: (levelId: string) => Promise<void>;
  resumeLastAudio: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  pause: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  seekBy: (deltaMs: number) => Promise<void>;
  seekTo: (ms: number) => Promise<void>;
  cycleRate: () => Promise<void>;
  increaseRate: () => Promise<void>;
  decreaseRate: () => Promise<void>;
  resetRate: () => Promise<void>;
  canIncreaseRate: boolean;
  canDecreaseRate: boolean;
  toggleAutoAdvance: () => void;
  stop: () => Promise<void>;
  downloadBatch: (lessonIds: string[], label: string) => Promise<void>;
  cancelDownload: () => void;
  clearDownloads: () => Promise<void>;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<string[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(-1);
  const [queueLabel, setQueueLabel] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [rate, setRate] = useState<number>(1);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAudio, setLastAudio] = useState<LastAudioState | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [downloading, setDownloading] = useState<DownloadProgress | null>(null);

  const soundRef = useRef<Audio.Sound | null>(null);
  const loadSeqRef = useRef(0);
  const queueRef = useRef<string[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const autoAdvanceRef = useRef(false);
  const rateRef = useRef(1);
  const lastSavedAtRef = useRef(0);
  const cancelDownloadRef = useRef(false);

  queueRef.current = queue;
  queueIndexRef.current = queueIndex;
  autoAdvanceRef.current = autoAdvance;
  rateRef.current = rate;

  const currentLessonId = queueIndex >= 0 && queueIndex < queue.length ? queue[queueIndex] : null;

  const persistLastAudio = useCallback((lessonId: string, posMs: number, force = false) => {
    const now = Date.now();
    if (!force && now - lastSavedAtRef.current < 5000) return;
    lastSavedAtRef.current = now;
    const state: LastAudioState = { lessonId, positionMs: Math.max(0, Math.floor(posMs)) };
    setLastAudio(state);
    AsyncStorage.setItem(LAST_AUDIO_KEY, JSON.stringify(state)).catch(() => {});
  }, []);

  const refreshDownloads = useCallback(async () => {
    if (!isOfflineStorageSupported) return;
    const [ids, bytes] = await Promise.all([listDownloadedLessonIds(), getDownloadedSizeBytes()]);
    setDownloadedIds(ids);
    setDownloadedBytes(bytes);
  }, []);

  useEffect(() => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    }).catch(() => {});

    AsyncStorage.getItem(LAST_AUDIO_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as LastAudioState;
        if (parsed?.lessonId && getLesson(parsed.lessonId)) {
          setLastAudio(parsed);
        }
      })
      .catch(() => {});

    refreshDownloads();

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, [refreshDownloads]);

  const unloadCurrent = useCallback(async () => {
    const s = soundRef.current;
    soundRef.current = null;
    if (s) {
      try {
        s.setOnPlaybackStatusUpdate(null);
        await s.unloadAsync();
      } catch {
        // ignore
      }
    }
  }, []);

  const loadAtIndex = useCallback(
    async (idx: number, explicitQueue?: string[], startPositionMs = 0) => {
      const q = explicitQueue ?? queueRef.current;
      if (idx < 0 || idx >= q.length) return;
      const lessonId = q[idx];
      const seq = ++loadSeqRef.current;

      setError(null);
      setIsLoading(true);
      setIsPlaying(false);
      setQueueIndex(idx);
      setPositionMs(startPositionMs);
      setDurationMs(0);

      await unloadCurrent();
      if (seq !== loadSeqRef.current) return;

      try {
        const { uri } = await getPlayableAudioUri(lessonId);
        if (seq !== loadSeqRef.current) return;

        const { sound } = await Audio.Sound.createAsync(
          { uri },
          {
            shouldPlay: true,
            positionMillis: startPositionMs,
            rate: rateRef.current,
            shouldCorrectPitch: true,
            progressUpdateIntervalMillis: 500,
          }
        );

        if (seq !== loadSeqRef.current) {
          await sound.unloadAsync().catch(() => {});
          return;
        }

        soundRef.current = sound;
        persistLastAudio(lessonId, startPositionMs, true);

        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (seq !== loadSeqRef.current) return;
          if (!status.isLoaded) {
            if ('error' in status && status.error) {
              setError('تعذّر تشغيل الصوت. تأكد من الاتصال بالإنترنت أو نزّل الدرس.');
              setIsPlaying(false);
              setIsLoading(false);
            }
            return;
          }
          setIsLoading(status.isBuffering && !status.isPlaying);
          setIsPlaying(status.isPlaying);
          setPositionMs(status.positionMillis ?? 0);
          setDurationMs(status.durationMillis ?? 0);

          if (status.isPlaying) {
            persistLastAudio(lessonId, status.positionMillis ?? 0, false);
          }

          if (status.didJustFinish) {
            const nextIdx = queueIndexRef.current + 1;
            if (autoAdvanceRef.current && nextIdx < queueRef.current.length) {
              loadAtIndex(nextIdx, queueRef.current, 0);
            } else {
              setIsPlaying(false);
              persistLastAudio(lessonId, 0, true);
            }
          }
        });

        setIsLoading(false);
        setIsPlaying(true);
      } catch {
        if (seq !== loadSeqRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setError('تعذّر تحميل الصوت. تأكد من الاتصال بالإنترنت أو نزّل الدرس للاستماع بدون نت.');
      }
    },
    [persistLastAudio, unloadCurrent]
  );

  const pause = useCallback(async () => {
    const s = soundRef.current;
    if (!s) {
      setIsPlaying(false);
      return;
    }
    try {
      const status = await s.getStatusAsync();
      if (status.isLoaded && status.isPlaying) {
        await s.pauseAsync();
      }
      setIsPlaying(false);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const playLesson = useCallback(
    async (lessonId: string, queueIds?: string[], label?: string, startPositionMs = 0) => {
      const q = queueIds && queueIds.length > 0 ? queueIds : getAllReadyLessonsInOrder().map((l) => l.id);
      const idx = Math.max(0, q.indexOf(lessonId));
      setQueue(q);
      queueRef.current = q;
      setQueueLabel(label ?? null);
      await loadAtIndex(idx, q, startPositionMs);
    },
    [loadAtIndex]
  );

  const playUnit = useCallback(
    async (unitId: string, startLessonId?: string) => {
      const unit = getUnit(unitId);
      const lessons = getReadyLessonsOfUnit(unitId);
      if (lessons.length === 0) return;
      const ids = lessons.map((l) => l.id);
      const target = startLessonId && ids.includes(startLessonId) ? startLessonId : ids[0];
      await playLesson(target, ids, unit ? `وحدة: ${unit.title}` : undefined, 0);
    },
    [playLesson]
  );

  const playLevel = useCallback(
    async (levelId: string) => {
      const level = getLevel(levelId);
      const ids = getUnitsOfLevel(levelId).flatMap((u) => getReadyLessonsOfUnit(u.id).map((l) => l.id));
      if (ids.length === 0) return;
      await playLesson(ids[0], ids, level ? level.title : undefined, 0);
    },
    [playLesson]
  );

  const resumeLastAudio = useCallback(async () => {
    if (!lastAudio) {
      const first = getAllReadyLessonsInOrder()[0];
      if (first) await playLesson(first.id);
      return;
    }
    await playLesson(lastAudio.lessonId, undefined, undefined, lastAudio.positionMs);
  }, [lastAudio, playLesson]);

  const togglePlayPause = useCallback(async () => {
    const s = soundRef.current;
    if (!s) {
      if (currentLessonId) await loadAtIndex(queueIndexRef.current, queueRef.current, positionMs);
      return;
    }
    try {
      const st = await s.getStatusAsync();
      if (!st.isLoaded) return;
      if (st.isPlaying) {
        await s.pauseAsync();
        if (currentLessonId) persistLastAudio(currentLessonId, st.positionMillis ?? 0, true);
      } else {
        await s.playAsync();
      }
    } catch {
      // ignore
    }
  }, [currentLessonId, loadAtIndex, persistLastAudio, positionMs]);

  const next = useCallback(async () => {
    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx < queueRef.current.length) {
      await loadAtIndex(nextIdx, queueRef.current, 0);
    }
  }, [loadAtIndex]);

  const prev = useCallback(async () => {
    if (positionMs > 5000 && soundRef.current) {
      await soundRef.current.setPositionAsync(0).catch(() => {});
      return;
    }
    const prevIdx = queueIndexRef.current - 1;
    if (prevIdx >= 0) {
      await loadAtIndex(prevIdx, queueRef.current, 0);
    }
  }, [loadAtIndex, positionMs]);

  const seekBy = useCallback(
    async (deltaMs: number) => {
      const s = soundRef.current;
      if (!s) return;
      const target = Math.max(0, Math.min(durationMs || Number.MAX_SAFE_INTEGER, positionMs + deltaMs));
      await s.setPositionAsync(target).catch(() => {});
      setPositionMs(target);
    },
    [durationMs, positionMs]
  );

  const seekTo = useCallback(async (ms: number) => {
    const s = soundRef.current;
    if (!s) return;
    const target = Math.max(0, ms);
    await s.setPositionAsync(target).catch(() => {});
    setPositionMs(target);
  }, []);

  const applyRate = useCallback(async (nextRate: number) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (soundRef.current) {
      await soundRef.current.setRateAsync(nextRate, true).catch(() => {});
    }
  }, []);

  const cycleRate = useCallback(async () => {
    const idx = RATES.indexOf(rateRef.current as (typeof RATES)[number]);
    const nextRate = RATES[(idx + 1) % RATES.length];
    await applyRate(nextRate);
  }, [applyRate]);

  const increaseRate = useCallback(async () => {
    const idx = RATES.indexOf(rateRef.current as (typeof RATES)[number]);
    if (idx >= 0 && idx < RATES.length - 1) {
      await applyRate(RATES[idx + 1]);
    }
  }, [applyRate]);

  const decreaseRate = useCallback(async () => {
    const idx = RATES.indexOf(rateRef.current as (typeof RATES)[number]);
    if (idx > 0) {
      await applyRate(RATES[idx - 1]);
    }
  }, [applyRate]);

  const resetRate = useCallback(async () => {
    await applyRate(1);
  }, [applyRate]);

  const rateIdx = RATES.indexOf(rate as (typeof RATES)[number]);
  const canIncreaseRate = rateIdx >= 0 && rateIdx < RATES.length - 1;
  const canDecreaseRate = rateIdx > 0;

  const toggleAutoAdvance = useCallback(() => {
    setAutoAdvance((v) => !v);
  }, []);

  const stop = useCallback(async () => {
    loadSeqRef.current++;
    if (currentLessonId) persistLastAudio(currentLessonId, positionMs, true);
    await unloadCurrent();
    setIsPlaying(false);
    setIsLoading(false);
    setQueue([]);
    setQueueIndex(-1);
    setQueueLabel(null);
    setPositionMs(0);
    setDurationMs(0);
    setError(null);
  }, [currentLessonId, persistLastAudio, positionMs, unloadCurrent]);

  // Web MediaSession for lock screen / Bluetooth headset controls in PWA
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const lesson = currentLessonId ? getLesson(currentLessonId) : undefined;
    if (!lesson) return;
    try {
      const unit = getUnit(lesson.unitId);
      navigator.mediaSession.metadata = new MediaMetadata({
        title: lesson.title,
        artist: 'دروس في العقيدة والتوحيد',
        album: unit?.title ?? queueLabel ?? '',
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
    } catch {
      // ignore unsupported MediaSession handlers
    }
  }, [currentLessonId, next, prev, queueLabel, togglePlayPause]);

  const downloadBatch = useCallback(
    async (lessonIds: string[], label: string) => {
      if (!isOfflineStorageSupported || downloading) return;
      const missing = lessonIds.filter((id) => !downloadedIds.has(id));
      if (missing.length === 0) return;

      cancelDownloadRef.current = false;
      setDownloading({ label, done: 0, total: missing.length });

      let done = 0;
      for (const id of missing) {
        if (cancelDownloadRef.current) break;
        const ok = await downloadLessonAudio(id);
        done++;
        if (ok) {
          setDownloadedIds((prevSet) => {
            const nextSet = new Set(prevSet);
            nextSet.add(id);
            return nextSet;
          });
        }
        setDownloading({ label, done, total: missing.length });
      }
      setDownloading(null);
      await refreshDownloads();
    },
    [downloadedIds, downloading, refreshDownloads]
  );

  const cancelDownload = useCallback(() => {
    cancelDownloadRef.current = true;
  }, []);

  const clearDownloads = useCallback(async () => {
    await deleteAllDownloadedAudio();
    await refreshDownloads();
  }, [refreshDownloads]);

  return (
    <AudioContext.Provider
      value={{
        currentLessonId,
        queue,
        queueIndex,
        queueLabel,
        isPlaying,
        isLoading,
        positionMs,
        durationMs,
        rate,
        autoAdvance,
        error,
        lastAudio,
        offlineSupported: isOfflineStorageSupported,
        downloadedIds,
        downloadedBytes,
        downloading,
        playLesson,
        playUnit,
        playLevel,
        resumeLastAudio,
        togglePlayPause,
        pause,
        next,
        prev,
        seekBy,
        seekTo,
        cycleRate,
        increaseRate,
        decreaseRate,
        resetRate,
        canIncreaseRate,
        canDecreaseRate,
        toggleAutoAdvance,
        stop,
        downloadBatch,
        cancelDownload,
        clearDownloads,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}
