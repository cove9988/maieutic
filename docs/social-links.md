# Community links

The homepage uses MoonPole’s compact icon-only communication strip. GitHub is first, at the far left, and links to the Maieutic repository. WhatsApp, X, Instagram, YouTube, Discord, Facebook, TikTok, Xiaohongshu, WeChat, and Reddit remain grey and non-clickable until official accounts are supplied. Accessible names and hover titles identify each icon and its pending status.

To activate a channel in `index.html`, replace its outer `.social-link` span with an anchor containing the confirmed HTTPS URL. Remove `role="img"` and `aria-disabled`, set `target="_blank" rel="noopener noreferrer"`, and update its aria-label/title. Preserve the platform class and inner decorative icon: removing the disabled state restores the platform color (X remains monochrome). Add a brand color in `assets/home.css` for newly activated channels if needed.

The separate Share on WhatsApp button shares the page; it does not represent an official community account. No guessed account URLs, trackers, or external widget scripts are used.

## Icon sources

GitHub and WhatsApp SVGs: Simple Icons (CC0), retrieved from the published simple-icons package via jsDelivr. Other SVGs reuse the existing MoonPole communication-strip assets. Assets are served locally; CSS masks apply active/pending colors without changing the logo shapes.
