/* Sharing happens only after a visitor chooses it. No third-party widgets. */
(function () {
  var url = 'https://8bv.world/';
  var copy = document.querySelector('[data-copy]');
  var share = document.querySelector('[data-share]');
  var status = document.querySelector('.share-status');
  if (!copy || !share || !status) return;
  function fallback() {
    var box = document.querySelector('.share-fallback');
    box.hidden = false;
    var input = box.querySelector('input');
    input.focus();
    input.select();
    status.textContent = 'Select and copy the link below.';
  }
  copy.hidden = false;
  copy.addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied — ready to share.';
    } catch (error) { fallback(); }
  });
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener('click', async function () {
      try {
        await navigator.share({ title: 'Maieutic · 众声', text: 'Read The Scripture of Many Voices free in English and Chinese.', url: url });
      } catch (error) {
        if (error.name !== 'AbortError') fallback();
      }
    });
  }
})();
