const openLetter = document.getElementById('openLetter');
const closeLetter = document.getElementById('closeLetter');
const closeLetterBackdrop = document.getElementById('closeLetterBackdrop');
const overlay = document.getElementById('letterOverlay');
const audio = document.getElementById('audio');
const playPause = document.getElementById('playPause');
const progressTrack = document.getElementById('progressTrack');
const progressFill = document.getElementById('progressFill');
const currentTime = document.getElementById('currentTime');
const duration = document.getElementById('duration');
const toast = document.getElementById('toast');

function formatTime(value) {
  if (!Number.isFinite(value)) return '0:00';
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function setPlayingUI(isPlaying) {
  playPause.textContent = isPlaying ? '❚❚' : '▶';
  playPause.setAttribute('aria-label', isPlaying ? 'Pausar canción' : 'Reproducir canción');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

async function startMusic() {
  try {
    await audio.play();
    setPlayingUI(true);
  } catch (error) {
    // El navegador puede bloquear la reproducción; el primer clic del usuario suele permitirla.
    setPlayingUI(false);
    showToast('La carta se abrió. Pulsa ▶ para iniciar la canción ♡');
  }
}

function openExperience() {
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  window.setTimeout(startMusic, 120);
}

function closeExperience() {
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

openLetter.addEventListener('click', openExperience);
closeLetter.addEventListener('click', closeExperience);
closeLetterBackdrop.addEventListener('click', closeExperience);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && overlay.classList.contains('active')) closeExperience();
});

playPause.addEventListener('click', async () => {
  if (audio.paused) {
    await startMusic();
  } else {
    audio.pause();
    setPlayingUI(false);
  }
});

audio.addEventListener('loadedmetadata', () => {
  duration.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  }
});

audio.addEventListener('ended', () => {
  setPlayingUI(false);
  progressFill.style.width = '0%';
  currentTime.textContent = '0:00';
});

progressTrack.addEventListener('click', (event) => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const rect = progressTrack.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
});

window.addEventListener('pageshow', () => {
  setPlayingUI(!audio.paused);
});
