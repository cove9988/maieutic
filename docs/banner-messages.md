# Announcement messages

Edit `content/banner-messages.json` to update the top banner on the homepage and English/Chinese reading pages. No HTML editing is needed for wording.

- `enabled`: false hides the banner for everyone.
- `revision`: change this when publishing an important new message set so readers who dismissed the old one can see the update.
- `githubUrl` and `websiteUrl`: HTTPS destinations for the persistent Star and Copy website link actions.
- `messages`: ordered entries with stable `id`, English `en`, and Chinese `zh` text. The first entry appears first. Chinese pages use `zh`, falling back to English.

Messages are plain text, not Markdown or HTML. The first message is “Help more readers discover Maieutic.” GitHub Star and Copy website link stay visible while readers use Previous/Next to browse other messages. Messages advance automatically every 5 seconds (`rotationSeconds`). Hovering, keyboard focus, a hidden tab, or the Pause button stops rotation; resuming starts a fresh interval. Manual Previous/Next remain available. Dismissal is remembered across pages in this browser when local storage is available. Clipboard failures reveal a selectable link. A missing or invalid file leaves the reading pages usable without a banner. On an offline file:// copy, browsers may prevent JSON loading; the book remains readable.
