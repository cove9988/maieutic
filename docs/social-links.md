# Community links

The homepage follows MoonPole's compact social row, using Maieutic's existing colors and typography. GitHub is live. WhatsApp, Instagram, X, YouTube, and Discord are explicitly marked **Coming soon**, with no guessed handles or inactive links.

To activate a channel in `index.html`, replace its `.community-item` span with an anchor using the confirmed official HTTPS URL, remove `aria-disabled`, add `target="_blank" rel="noopener noreferrer"`, and replace “Coming soon” with “Follow ↗” or “Join ↗”. Update the introduction once channels are live. Keep the platform name visible and the icon decorative.

WhatsApp's **Share on WhatsApp** action near the title shares the website; it is not a community invitation. The footer slot is reserved for an official group, channel, or contact link. Instagram's future link goes to the project profile, not a fabricated share endpoint.

The native Share button appears only when supported. Copy link falls back to a selectable URL if clipboard access fails. No social widgets, tracking scripts, account creation, or automatic messages are included.
