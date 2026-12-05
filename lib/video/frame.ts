export interface FrameGrabber {
  /** Grab one JPEG (max 720 px wide, quality 0.7), or null when no picture is available. */
  grab: () => Promise<Blob | null>;
  dispose: () => void;
}

/** Create a grabber for the video track of a MediaStream using a hidden video element and a canvas. */
export function createFrameGrabber(stream: MediaStream): FrameGrabber | null {
  if (stream.getVideoTracks().length === 0) return null;
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream(stream.getVideoTracks());
  void video.play().catch(() => undefined);
  const canvas = document.createElement("canvas");

  return {
    grab: () =>
      new Promise((resolve) => {
        if (video.videoWidth === 0) return resolve(null);
        const scale = Math.min(1, 720 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.7);
      }),
    dispose: () => {
      video.pause();
      video.srcObject = null;
    },
  };
}
