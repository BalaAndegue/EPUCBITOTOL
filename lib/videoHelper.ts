const YOUTUBE_ID = /^[\w-]{6,20}$/;

/** Adresse du lecteur intégré pour une vidéo YouTube ou Facebook, null pour tout autre lien. */
export function getEmbeddedVideoUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^(www|m|web)\./, '');
  const [first, second] = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id =
      host === 'youtu.be'
        ? first
        : ['embed', 'live', 'shorts', 'v'].includes(first)
          ? second
          : parsed.searchParams.get('v');
    return id && YOUTUBE_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
  }

  // Les liens courts /share/ ne sont pas acceptés par le lecteur de Facebook.
  if (host === 'facebook.com' && first !== 'share') {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`;
  }

  return null;
}

/** Vrai pour un fichier son que le navigateur peut lire directement. */
export function isAudioFile(url: string): boolean {
  try {
    return /\.(mp3|m4a|aac|ogg|oga|opus|wav)$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}
