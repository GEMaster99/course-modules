// Play checked-in ElevenLabs recordings without relying on browser voices.
const recordedSpeech = (() => {
  let current;
  let fallbackButton;

  function stop() {
    if (fallbackButton) { window.speechSynthesis?.cancel(); fallbackButton.classList.remove("speaking"); fallbackButton = undefined; }
    if (!current) return;
    current.audio.pause();
    current.button?.classList.remove('speaking');
    current = undefined;
  }

  function play(path, button, status) {
    stop();
    const player = { audio: new Audio(path), button };
    current = player;
    button?.classList.add('speaking');
    if (status) status.textContent = '';

    function end(message) {
      if (current !== player) return;
      stop();
      if (status) status.textContent = message || '';
    }

    player.audio.addEventListener('ended', () => end(), { once: true });
    player.audio.addEventListener('error', () => end('No se pudo cargar el audio. Inténtalo otra vez.'), { once: true });
    player.audio.play().catch(() => end('No se pudo reproducir el audio. Inténtalo otra vez.'));
  }

  // Temporary fallback for only the prompts whose recordings are awaiting credits.
  function playFallback(text, button, status) {
    stop();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      if (status) status.textContent = 'Audio aún no disponible en este navegador.';
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    const voice = window.speechSynthesis.getVoices().find(v => /^es(?:-|$)/i.test(v.lang));
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'es-MX'; u.rate = 0.88;
    fallbackButton = button;
    button?.classList.add('speaking');
    if (status) status.textContent = '';
    u.onend = u.onerror = () => {
      if (fallbackButton === button) { button?.classList.remove('speaking'); fallbackButton = undefined; }
    };
    window.speechSynthesis.speak(u);
  }
  window.addEventListener('pagehide', stop);
  return { play, stop, playFallback };
})();
