// Instagram reports the full post height again when its media or layout changes.
window.addEventListener("message", event => {
  if (event.origin !== "https://www.instagram.com" || !event.source) return;
  let message = event.data;
  if (typeof message === "string") {
    try {
      message = JSON.parse(message);
    } catch {
      return;
    }
  }
  if (message?.type !== "MEASURE") return;
  const height = message.details?.height;
  if (!Number.isFinite(height) || height < 100 || height > 10000) return;
  const frames = document.querySelectorAll('.ig iframe[src^="https://www.instagram.com/"]');
  for (const frame of frames) {
    if (frame.contentWindow === event.source) {
      frame.style.height = Math.ceil(height) + "px";
      break;
    }
  }
});
