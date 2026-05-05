const FRAME_TOTAL = 240;
const FRAME_PATH = "Assest/Hero section frames 30fps";

const canvas = document.getElementById("hero-sequence");
const ctx = canvas.getContext("2d", { alpha: false });

let viewportW = 0;
let viewportH = 0;
let loadedFrames = [];
let firstFrameReady = false;
let activeFrameIndex = -1;
let loadedCount = 0;

function frameName(index) {
  return `${FRAME_PATH}/ezgif-frame-${String(index).padStart(3, "0")}.jpg`;
}

function setupCanvasSize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewportW = window.innerWidth;
  viewportH = window.innerHeight;
  canvas.width = Math.floor(viewportW * dpr);
  canvas.height = Math.floor(viewportH * dpr);
  canvas.style.width = `${viewportW}px`;
  canvas.style.height = `${viewportH}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawCoverImage(image) {
  if (!image || !image.width || !image.height) return;
  const canvasRatio = viewportW / viewportH;
  const imageRatio = image.width / image.height;
  let drawW;
  let drawH;
  let offsetX = 0;
  let offsetY = 0;

  if (imageRatio > canvasRatio) {
    drawH = viewportH;
    drawW = drawH * imageRatio;
    offsetX = (viewportW - drawW) / 2;
  } else {
    drawW = viewportW;
    drawH = drawW / imageRatio;
    offsetY = (viewportH - drawH) / 2;
  }

  ctx.fillStyle = "#fafbfc";
  ctx.fillRect(0, 0, viewportW, viewportH);
  ctx.drawImage(image, offsetX, offsetY, drawW, drawH);
}

function drawFrame(index) {
  const safeIndex = Math.max(1, Math.min(FRAME_TOTAL, index));
  if (activeFrameIndex === safeIndex) return;
  const frame = loadedFrames[safeIndex];
  if (!frame || !frame.complete || frame.naturalWidth === 0) return;
  drawCoverImage(frame);
  activeFrameIndex = safeIndex;
}

function getHeroProgress() {
  const hero = document.querySelector(".hero");
  const rect = hero.getBoundingClientRect();
  const totalScrollable = hero.offsetHeight - window.innerHeight;
  if (totalScrollable <= 0) return 0;
  return Math.max(0, Math.min(1, -rect.top / totalScrollable));
}

function updateHeroLockState(progress) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  // Keep hero clean until sequence is essentially complete.
  if (progress >= 0.995) {
    hero.classList.remove("hero-locked");
  } else {
    hero.classList.add("hero-locked");
  }
}

function updateFrameFromScroll() {
  const progress = getHeroProgress();
  const frame = Math.round(progress * (FRAME_TOTAL - 1)) + 1;
  drawFrame(frame);
  updateHeroLockState(progress);
}

function preloadFrames() {
  // Load the full sequence so all provided frames are playable.
  for (let i = 1; i <= FRAME_TOTAL; i += 1) {
    const image = new Image();
    image.decoding = "async";
    image.loading = "eager";
    image.onload = () => {
      loadedCount += 1;
      if (loadedCount % 20 === 0 || loadedCount === FRAME_TOTAL) {
        document.documentElement.style.setProperty("--frames-loaded", `${loadedCount}`);
      }
      if (i === 1) {
        firstFrameReady = true;
        drawFrame(1);
      }
    };
    image.src = frameName(i);

    loadedFrames[i] = image;
  }
}

let scrollRaf = null;
function onScroll() {
  // Animation is scroll-driven. If scrolling stops, frame updates stop automatically.
  if (scrollRaf) return;
  scrollRaf = window.requestAnimationFrame(() => {
    updateFrameFromScroll();
    scrollRaf = null;
  });
}

function init() {
  setupCanvasSize();
  preloadFrames();
  if (!firstFrameReady) {
    ctx.fillStyle = "#fafbfc";
    ctx.fillRect(0, 0, viewportW, viewportH);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    setupCanvasSize();
    updateFrameFromScroll();
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in");
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));

  const magneticButtons = document.querySelectorAll(".magnetic");
  magneticButtons.forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const box = button.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      button.style.transform = `translate(${x * 0.08}px, ${y * 0.12}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });
}

init();
