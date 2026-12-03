# AGENTS.md

Standing rules for this repo, for any agent or person changing it. `CLAUDE.md` only imports this file.

## What this is

Games played inside the painting of Qijin Xu's personal site (one long Chinese ink handscroll; each page is a place
on it). The site loads a game as a package pinned to a release tag; README.md has the contract and the release steps.

## The art

- A game is drawn in the painting, never beside it: on the host's own pictures, with figures in the painting's hand.
  An object in another style set next to the painting has failed every time, however well drawn.
- Figures are small, pale and fine: light colour over ink. White robes, pale indigo, azurite; ink lines. No red,
  yellow or gold; no birds; no blossom or petals; nothing large lettered on the painting.
- Themes come from his life outside work (the xianxia novels he reads, the games he plays), never from his job.

## Words

- A game has no words of its own: the host passes every word it shows (`data-words`, the markup). The site approves
  each word before it goes live.
- No Chinese text in any file: no CJK characters in code, comments, words or file names. The genre's terms go in
  English (Qi Refining, Foundation Establishment, Golden Core, Nascent Soul).

## Speed (not negotiable)

- Nothing runs when nothing moves: frames only while the game is in the window and something moves; idle hovering at
  half rate at most; asleep a minute after the last input; no timers left running.
- On a phone (390 px wide, CPU 4x slower): no frame over 20 ms while playing, no task over 100 ms.
- No dependencies at runtime. Canvas 2D or WebGL2, drawn sprites made once and reused.
- The host loads a game only after the visitor's first movement, once it is near the window. Keep each game's file
  small (the sword flight is about 7 KB gzipped).
- Under `quiet` (reduced motion, or the host's "still" switch): no flashes, no drifting by itself; it still answers
  the hand.
- The real measure is on the site: its speed check runs a QA build on the real GPU, with this release in it.

## This repo is public

- Pushing publishes. Nothing personal goes in: no phone number, no street address, no email but qxjack@gmail.com, no
  employer's or client's work.
- No link to the website's own repository.
- The demo's pictures are copies of the site's published stills; take new ones from the site's published files only.

## Working

- Jack is not a designer and speaks in feelings; judge beauty yourself and show him a running demo before a release.
- Commit and tag only when he agrees. A release is `npm version <patch|minor|major>` then `git push --follow-tags`.
- `npm run check` (types, format) and `npm run build` before every commit; CI checks that `dist/` is built from
  `src/`.
- Node 24 (`.node-version`). Versions are exact pins.

## Git attribution

Omit automatic AI co-author trailers, attribution footers, and session links from commit messages and pull request titles or descriptions. Preserve existing authorship and human co-author credits.
