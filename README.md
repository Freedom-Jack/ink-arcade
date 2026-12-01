# ink-arcade

Small games played inside a Chinese ink handscroll painting. Each game draws in the painting's own hand, on the
painting's own pictures, and asks for nothing until someone plays.

They are made for Qijin Xu's personal site, where the whole site is one long ink scroll. The site brings a game in as
a package pinned to a release, so a change here goes live only once the site takes that release and passes its own
checks.

## Games

| Game         | Import              | What it is                                                                                                                                             |
| ------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sword flight | `ink-arcade/flight` | A small cultivator on a flying sword over a stretch of the painting: gather motes of light to break through the realms, then the heavenly tribulation. |

## Try it

```bash
npm install
npm run build
npm run demo
```

Then open http://localhost:4106/demo/. The demo plays on a copy of the site's own pictures of its first stretch; the
"Quiet" box shows the flight as it is under reduced motion.

## The contract

A game owns its mechanics and its drawing. The host owns everything else: the markup, the pictures, every word, and
when the game is loaded. So the host's own checks (its approved words, its painting, its speed budget) still cover
everything a visitor sees.

The host serves a figure and calls `attach` on it once a visitor is near it:

```ts
import { attach } from 'ink-arcade/flight';

const undo = await attach(figure, {
  quiet: () => matchMedia('(prefers-reduced-motion: reduce)').matches, // or the host's own "still" switch
  quietEvent: 'my-site:still', // fired when `quiet` may have changed
  qa: false, // true in previews only: window.__flight for test tools
});
// later, when the page goes: undo()
```

The figure (see `demo/index.html` for a working copy):

| Part                | What it carries                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `[data-flight]`     | The figure. `data-wide` and `data-phone`: the stretch's pictures as `[[files (1x, 2x)], x, w]`, `x` and `w` in window widths along the scroll. |
|                     | `data-words`: `{"realms": [...], "trial": "...", "ascended": "..."}`.                                                                          |
| `canvas`            | The game draws here. Its parent is the stage; the host shows the first picture as the stage's background until the game is on.                 |
| `[data-realm]`      | The realm's name (polite live region).                                                                                                         |
| `[data-meter]`      | The realm's line, scaled from 0 to 1.                                                                                                          |
| `[data-burst]`      | A breakthrough's words, faded in and out by the game.                                                                                          |
| `[data-fly-start]`  | Touch screens: "Fly" gives the picture to the finger.                                                                                          |
| `[data-fly-land]`   | "Land" gives the page back.                                                                                                                    |
| `[data-fly-again]`  | After ascension, starts over.                                                                                                                  |
| `[data-hint-touch]` | Optional: its text becomes this attribute's value on touch screens.                                                                            |

What the game sets on the figure, for the host's styles: `data-flight` (`wait` as served, `on`, `off` where it cannot
run), `data-touch`, `data-flying`, `data-dark` (during the storm) and `data-ascended`.

## Releasing

```bash
npm version patch   # or minor / major: builds dist/, commits it, tags vX.Y.Z
git push --follow-tags
```

The site pins a release by its tag (`"ink-arcade": "github:Freedom-Jack/ink-arcade#v0.1.0"`). A new tag reaches the
site as a pull request that changes that one line; the site's preview build is where the new release is tried before
it goes live.

## Rules

[AGENTS.md](AGENTS.md): the art, the speed bar and what never goes in this public repo.
