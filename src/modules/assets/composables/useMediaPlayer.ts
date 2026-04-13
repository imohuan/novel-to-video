import { ref } from "vue";

export function useMediaPlayer() {
  const playingMedia = ref<Record<string, boolean>>({});
  const mediaRefs = ref<Record<string, HTMLVideoElement | HTMLAudioElement>>({});

  function setMediaRef(id: string, el: HTMLVideoElement | HTMLAudioElement | null) {
    if (el) {
      mediaRefs.value[id] = el;
    }
  }

  function pauseAllMedia() {
    Object.keys(mediaRefs.value).forEach((id) => {
      const media = mediaRefs.value[id];
      if (media && !media.paused) {
        media.pause();
        playingMedia.value[id] = false;
      }
    });
  }

  function toggleVideoPlay(id: string) {
    const video = mediaRefs.value[id] as HTMLVideoElement;
    if (!video) return;

    if (playingMedia.value[id]) {
      video.pause();
      playingMedia.value[id] = false;
    } else {
      pauseAllMedia();
      video.play();
      playingMedia.value[id] = true;
    }
  }

  function toggleAudioPlay(id: string) {
    const audio = mediaRefs.value[id] as HTMLAudioElement;
    if (!audio) return;

    if (playingMedia.value[id]) {
      audio.pause();
      playingMedia.value[id] = false;
    } else {
      pauseAllMedia();
      audio.play();
      playingMedia.value[id] = true;
    }
  }

  return {
    playingMedia,
    setMediaRef,
    toggleVideoPlay,
    toggleAudioPlay,
  };
}
