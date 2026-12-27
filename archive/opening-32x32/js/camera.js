// "See yourself at 32 x 32". The camera starts only after a click. Frames are
// averaged down to 32 x 32 on this page and are never stored or sent.
import { canvas2d, Mosaic, shrink } from './mosaic.js';
import { drawArt } from './art.js';

export function setupCamera(cv, button, message) {
  const out = cv.getContext('2d');
  const work = canvas2d(256, 256, { willReadFrequently: true });
  const startText = button.textContent, privacy = message.textContent;
  let stream = null, video = null, frame = 0, last = 0, request = 0, theme = 'light';

  const idle = () => {
    out.putImageData(new ImageData(new Mosaic(drawArt('you', theme)).levels[0], 32, 32), 0, 0);
    cv.setAttribute('aria-label', 'A 32 by 32 mosaic of a person');
  };

  const stop = (text = privacy) => {
    request++;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((t) => t.stop());
    if (video) video.srcObject = null;
    stream = video = null;
    work.clearRect(0, 0, 256, 256);
    button.textContent = startText;
    message.textContent = text;
    idle();
  };

  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 40 || !video?.videoWidth) return;
    last = now;
    const { videoWidth: w, videoHeight: h } = video, s = Math.min(w, h);
    work.setTransform(-1, 0, 0, 1, 256, 0); // mirror, so it moves the way you do
    work.drawImage(video, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 256, 256);
    work.setTransform(1, 0, 0, 1, 0, 0);
    out.putImageData(new ImageData(shrink(work.getImageData(0, 0, 256, 256).data, 256, 8), 32, 32), 0, 0);
  };

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      message.textContent = 'This browser does not offer a camera here.';
      return;
    }
    const mine = ++request;
    button.textContent = 'Cancel';
    message.textContent = 'Waiting for your permission to use the camera.';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false });
      if (mine !== request) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.srcObject = s;
      s.getVideoTracks()[0].addEventListener('ended', () => { if (stream === s) stop('The camera was disconnected.'); });
      await video.play();
      if (mine !== request) return;
      button.textContent = 'Turn camera off';
      message.textContent = 'This is you in 1,024 pixels. Nothing is stored or sent.';
      cv.setAttribute('aria-label', 'Your camera as a live 32 by 32 mosaic');
      frame = requestAnimationFrame(tick);
    } catch (e) {
      if (mine !== request) return;
      stop({
        NotAllowedError: 'The camera is blocked. To try again, allow it in your browser settings.',
        NotFoundError: 'No camera was found on this device.',
        NotReadableError: 'Another app may be using the camera. Close it and try again.',
      }[e.name] ?? 'The camera could not start.');
    }
  };

  button.addEventListener('click', () => (stream || button.textContent !== startText ? stop() : start()));
  // Never leave the camera running out of sight.
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && stream) stop(); }).observe(cv);
  addEventListener('pagehide', () => stream && stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden && stream) stop(); });

  return (t) => { theme = t; if (!stream) idle(); };
}
