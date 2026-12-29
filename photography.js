const photos = [...document.querySelectorAll(".gallery a")];
const viewer = document.querySelector("dialog");
const frame = viewer.querySelector(".frame");
const image = new Image();
frame.prepend(image);
const caption = frame.querySelector(".caption");
const counter = viewer.querySelector("output");
const playback = document.querySelector("#playback");
const slideshow = document.querySelector("#slideshow");
let current = 0;
let timer;

function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const link = photos[current];
  const thumbnail = link.querySelector("img");
  counter.value = `${String(current + 1).padStart(2, "0")} / ${photos.length}`;

  // Keep the swipe target in place when the full photo replaces its preview.
  image.alt = thumbnail.alt;
  caption.textContent = thumbnail.alt;
  image.src = thumbnail.src;
  const full = new Image();
  full.onload = () => {
    if (photos[current] === link) image.src = full.src;
  };
  full.src = link.href;
}

function setPlaying(playing) {
  clearInterval(timer);
  timer = playing ? setInterval(() => showPhoto(current + 1), 5000) : null;
  playback.classList.toggle("playing", playing);
  playback.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
}

function step(direction) {
  setPlaying(false);
  showPhoto(current + direction);
}

if (viewer.showModal) {
  photos.forEach((link, index) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
      viewer.showModal();
    };
  });
  slideshow.hidden = false;
  slideshow.onclick = () => {
    showPhoto(0);
    viewer.showModal();
    setPlaying(true);
  };
}

playback.onclick = () => setPlaying(!timer);
document.querySelector("#previous").onclick = () => step(-1);
document.querySelector("#next").onclick = () => step(1);
document.querySelector("#close").onclick = () => viewer.close();
viewer.onclose = () => setPlaying(false);
viewer.onclick = (event) => {
  if (event.target === viewer || event.target === frame) viewer.close();
};
viewer.onkeydown = (event) => {
  if (event.key === "ArrowLeft") step(-1);
  if (event.key === "ArrowRight") step(1);
};

let start;
frame.ontouchstart = (event) => {
  start = event.touches.length === 1 ? event.touches[0] : null;
};
// Prevent a fast swipe from becoming a fling that consumes the next tap.
frame.ontouchmove = (event) => {
  if (start && event.cancelable) event.preventDefault();
};
frame.ontouchend = (event) => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
};
