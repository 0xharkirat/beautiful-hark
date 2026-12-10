# Redesign brief (shared by all 5 prototypes)

Site: harksingh.com, "Tales of Hark". Astro 6 + TinaCMS, static, no React (see AGENTS.md).

## Who Hark is (facts only, never invent more)
- Harkirat "Hark" Singh, 24, software engineer at SSW in Newcastle, Australia. Works on EagleEye.
  C#, .NET, Azure, Playwright, Flutter. Developer relations for TinaCMS. Makes videos with SSW TV.
- Born in Amritsar, India. Parents are teachers. Theatre at school; first stage: Cinderella play, 2009.
- Wanted to join the Indian Navy, couldn't (glasses). CS50 turned him to computing.
- Sydney Jan 2022 with uncle Herry (pizza shop, UNO nights). Newcastle 2023, Amazon warehouse, arrived on an Amazon truck.
- The "Error 404 - Developer Not Found" sign, 8 minutes before the tram, emailed every 3 months for a year, intern April 2025, full time 5 months later.
- Plays tabla since Year 5; plays at Newcastle Gurdwara Sat and Sun. Tabla reels on Instagram (src/lib/reels.ts).
- Uncle Iroh fan, tea all day, "tea with strangers" page at /tea.
- Writes posts (engineering, AI, Azure, life) and poems (Punjabi and English; no Hindi poems yet, so never claim Hindi).
- Single, "open to applications" (/dating exists, linked lightly).

Sources of truth: src/content/pages/about.mdx (rewritten, first person), src/lib/home.ts, src/content/**.

## Voice and copy rules
- First person, plain, warm, a bit cheeky. Short sentences. Hark's own humour ("His Holy Harkness") is his; keep it.
- NO em dashes anywhere in copy. Use commas, full stops, or " - ".
- Write "Done Video" with both words capitalised.
- No AI slop: no "passionate", "journey", "crafting", "delve", "tapestry", "seamless", "elevate", "I'm on a mission".
- No invented facts, numbers, testimonials, clients, or stats.
- Prefer own words over quoted blurbs.

## Must keep
- Every route works: /, /about, /posts, /posts/[slug], /poems, /poems/[slug], /recommendations, /tea, /hawky, /dating, /tags, /tags/[name], /404, feeds.
- The watercolour footer painting (public/art/amritsar-newcastle-{day,night}-{960,1920}.webp): Amritsar's Golden Temple on the left, Newcastle's Nobbys Lighthouse on the right, "one water, two homes". Hark loves it. Every prototype keeps it, styled for its own direction.
- Tina editing (data-tina-field, TinaIsland) keeps working where it already exists.
- Recommendations checklist (localStorage ticks).
- WCAG AA, 24px min targets, prefers-reduced-motion, keyboard focus states, light + dark.
- Fast: lazy media, preload="none" on videos below the fold, no big JS. anime.js only if it truly earns it (import only the module you use).

## Media
- Tabla reel: public/reels/tabla-i-wanna-be-yours.{webm,mp4} + -poster.webp (540x960, 43s, has sound).
- Existing clips in public/clips, photos in public/photos (src/lib/photos.ts), hero film public/uploads/hero-*.webm.
