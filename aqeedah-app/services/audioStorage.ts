// إدارة ملفات الصوت: روابط GitHub Releases + التنزيل المحلي للاستماع بدون إنترنت
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

export const AUDIO_BASE_URL =
  'https://github.com/anubisland/aqeedah/releases/download/audio-v1';

const AUDIO_DIR = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}aqeedah-audio/` : '';

export const isOfflineStorageSupported = Platform.OS !== 'web' && !!AUDIO_DIR;

export function getRemoteAudioUrl(lessonId: string): string {
  return `${AUDIO_BASE_URL}/${lessonId}.mp3`;
}

export function getLocalAudioPath(lessonId: string): string {
  return `${AUDIO_DIR}${lessonId}.mp3`;
}

async function ensureDir(): Promise<void> {
  if (!isOfflineStorageSupported) return;
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
  }
}

export async function listDownloadedLessonIds(): Promise<Set<string>> {
  if (!isOfflineStorageSupported) return new Set();
  try {
    const info = await FileSystem.getInfoAsync(AUDIO_DIR);
    if (!info.exists) return new Set();
    const files = await FileSystem.readDirectoryAsync(AUDIO_DIR);
    const ids = files
      .filter((f) => f.endsWith('.mp3'))
      .map((f) => f.slice(0, -4));
    return new Set(ids);
  } catch {
    return new Set();
  }
}

export async function getDownloadedSizeBytes(): Promise<number> {
  if (!isOfflineStorageSupported) return 0;
  try {
    const info = await FileSystem.getInfoAsync(AUDIO_DIR);
    if (!info.exists) return 0;
    const files = await FileSystem.readDirectoryAsync(AUDIO_DIR);
    let total = 0;
    for (const f of files) {
      if (!f.endsWith('.mp3')) continue;
      const fi = await FileSystem.getInfoAsync(`${AUDIO_DIR}${f}`);
      if (fi.exists && 'size' in fi && typeof fi.size === 'number') {
        total += fi.size;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export async function getPlayableAudioUri(lessonId: string): Promise<{ uri: string; isLocal: boolean }> {
  if (isOfflineStorageSupported) {
    const local = getLocalAudioPath(lessonId);
    try {
      const info = await FileSystem.getInfoAsync(local);
      if (info.exists && 'size' in info && info.size > 1000) {
        return { uri: local, isLocal: true };
      }
    } catch {
      // fall back to remote
    }
  }
  return { uri: getRemoteAudioUrl(lessonId), isLocal: false };
}

export async function downloadLessonAudio(lessonId: string): Promise<boolean> {
  if (!isOfflineStorageSupported) return false;
  await ensureDir();
  const dest = getLocalAudioPath(lessonId);
  const existing = await FileSystem.getInfoAsync(dest);
  if (existing.exists && 'size' in existing && existing.size > 1000) {
    return true;
  }
  const tmp = `${dest}.tmp`;
  try {
    const res = await FileSystem.downloadAsync(getRemoteAudioUrl(lessonId), tmp);
    if (res.status >= 200 && res.status < 300) {
      const info = await FileSystem.getInfoAsync(tmp);
      if (info.exists && 'size' in info && info.size > 1000) {
        await FileSystem.moveAsync({ from: tmp, to: dest });
        return true;
      }
    }
    await FileSystem.deleteAsync(tmp, { idempotent: true });
    return false;
  } catch {
    await FileSystem.deleteAsync(tmp, { idempotent: true });
    return false;
  }
}

export async function deleteAllDownloadedAudio(): Promise<void> {
  if (!isOfflineStorageSupported) return;
  try {
    await FileSystem.deleteAsync(AUDIO_DIR, { idempotent: true });
  } catch {
    // ignore
  }
}
