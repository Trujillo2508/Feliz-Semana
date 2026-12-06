(() => {
  'use strict';

  const openLetter = document.getElementById('openLetter');
  const closeLetter = document.getElementById('closeLetter');
  const closeLetterBackdrop = document.getElementById('closeLetterBackdrop');
  const overlay = document.getElementById('letterOverlay');
  const audio = document.getElementById('audio');
  const playPause = document.getElementById('playPause');
  const progressTrack = document.getElementById('progressTrack');
  const currentTime = document.getElementById('currentTime');
  const duration = document.getElementById('duration');
  const toast = document.getElementById('toast');

  let toastTimer;
  let lastFocusedElement = null;

  function formatTime(value) {
    if (!Number.isFinite(value) || value < 0) return '0:00';
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3600);
  }

  function setPlayingUI(isPlaying) {
    playPause.textContent = isPlaying ? 'Ⅱ' : '▶';
    playPause.setAttribute('aria-label', isPlaying ? 'Pausar canción' : 'Reproducir canción');
  }

  async function startMusic() {
    try {
      // Llamamos play() directamente desde el toque del usuario para que
      // Safari/iOS y otros navegadores móviles no bloqueen el audio.
      const playRequest = audio.play();
      await playRequest;
      setPlayingUI(true);
    } catch (error) {
      setPlayingUI(false);
      if (audio.error) {
        showToast('No se encontró el archivo de música. Revisa que sigamos-el-viaje.mp3 esté junto a index.html.');
      } else {
        showToast('La carta está abierta. Pulsa el botón ▶ para escuchar la canción.');
      }
    }
  }

  function openExperience() {
    lastFocusedElement = document.activeElement;
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    closeLetter.focus({ preventScroll: true });

    // No usar setTimeout aquí: el navegador móvil puede perder el permiso
    // de reproducción automática si play() se ejecuta después del clic.
    void startMusic();
  }

  function closeExperience() {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  openLetter.addEventListener('click', openExperience);
  closeLetter.addEventListener('click', closeExperience);
  closeLetterBackdrop.addEventListener('click', closeExperience);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('active')) closeExperience();
  });

  playPause.addEventListener('click', () => {
    if (audio.paused) {
      void startMusic();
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
      progressTrack.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    }
  });

  progressTrack.addEventListener('input', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = (Number(progressTrack.value) / 1000) * audio.duration;
  });

  audio.addEventListener('play', () => setPlayingUI(true));
  audio.addEventListener('pause', () => setPlayingUI(false));
  audio.addEventListener('ended', () => {
    setPlayingUI(false);
    progressTrack.value = '0';
    currentTime.textContent = '0:00';
  });

  audio.addEventListener('error', () => {
    setPlayingUI(false);
    showToast('No se pudo cargar la canción. Comprueba que el MP3 esté en el mismo nivel que index.html.');
  });

  // Aviso visible si la foto no está en la ruta correcta.
  const coverPhoto = document.querySelector('.photo-frame img');
  coverPhoto.addEventListener('error', () => {
    coverPhoto.alt = 'No se encontró la foto. Revisa que amorcito.webp esté junto a index.html.';
    showToast('No se encontró la foto. Revisa que amorcito.webp esté junto a index.html.');
  });
})();
