const installButtons = document.querySelectorAll('[data-install]');
const standalone = window.matchMedia('(display-mode: standalone)');
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canInstall = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
let installPrompt;

function updateInstallButtons() {
  const show = canInstall && !standalone.matches && !navigator.standalone &&
    (installPrompt || typeof navigator.install === 'function' || appleMobile);
  installButtons.forEach(button => button.classList.toggle('hidden', !show));
}

window.addEventListener('beforeinstallprompt', event => {
  if (typeof navigator.install !== 'function') event.preventDefault();
  installPrompt = event;
  updateInstallButtons();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installButtons.forEach(button => button.classList.add('hidden'));
});
standalone.addEventListener('change', updateInstallButtons);

installButtons.forEach(button => button.addEventListener('click', async () => {
  try {
    if (typeof navigator.install === 'function') {
      await navigator.install();
    } else if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      await prompt.prompt();
      updateInstallButtons();
    } else if (appleMobile) {
      showToast('In Safari, tap Share, then Add to Home Screen.');
    }
  } catch (error) {
    if (error.name !== 'AbortError') showToast('Use your browser menu to install Alangulam Connect.');
  }
}));

if (canInstall && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
updateInstallButtons();
