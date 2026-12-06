# Learn2u website pages

Paste-ready content for the two WordPress pages on learn2u.co.uk. They are written for this version of the game (Sprout's Learning Garden).

| File | WordPress page |
|---|---|
| `home.html` | Home (page 6, https://www.learn2u.co.uk/) |
| `adaptive.html` | Adaptive learning (page 15, https://www.learn2u.co.uk/learn2u-adaptive/) |

## How to update a page

1. Open the page in WordPress (**Pages → Edit**).
2. Open the **⋮** menu (top right), then choose **Code editor** (or press Ctrl+Shift+Alt+M).
3. Select everything in the box and delete it.
4. Paste the whole contents of the file, including the `<!-- wp:html -->` lines.
5. Click **Exit code editor**, then **Save**.

Before you publish, replace `YOUR-EMAIL@learn2u.co.uk` (in both files) with your real email address.

## Notes

- The screenshots and the Sprout picture are served from the game's Vercel site (`https://georgia-zeta.vercel.app/assets/site/`). If the game's address changes, find and replace `georgia-zeta.vercel.app` in both files. Or upload the images from `assets/site/` to the WordPress media library and use those addresses instead.
- The home page embeds the live game in an iframe, so visitors can play it on the page. Any voice they trigger uses the OpenAI text-to-speech key, which is another reason to keep a monthly spending limit on that key.
- The styles are scoped under `.l2u-wrap` and use floats (no flexbox or grid), like the previous version, so the theme can't easily override them.
