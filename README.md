# The Canopy Crier

A static site for a woodland town simulation: the daily paper, The Canopy Crier, plus the town's social feed. All critters are fictional. There's no database; every day is a JSON file in this repo, and GitHub Pages serves it as-is.

## Adding a new day

1. Copy `data/days/day-001.json` to a new file named for the day, with three digits: Day 2 is `data/days/day-002.json`.
2. Edit it:
   - `day`: the day number.
   - `season`: for example "Early Spring".
   - `town`: the town's name ("Lantern Hollow" from Day 7 on). The paper's tagline shows it.
   - `paper.stories`: the paper's stories in order. The first one is the front-page lead. Each story can have an `image` (a drawing) and `image_alt` (a short description of it).
   - `feed`: the day's posts, newest first. Each post has `author` (a key from `data/cast.json`), `time`, `text`, `votes`, `reactions`, and `comments`. A comment can have `replies`. A post can add an `image` (a drawing in `img/`) and `image_alt`.
3. Add the day number to the list in `data/days.json`, for example `"days": [1, 2]`. The `town` field there sets the name under the site header.
4. Commit and push. The site picks it up within a minute or two.

## Adding a message in a bottle

Bottles are private notes from the critters that float out of town to the reader. They only show on the Bottles tab, never in the paper or feed. To add one, append an entry to `data/bottles.json`:

```
{ "number": 2, "day": 9, "writer": "marty", "signature": "M.", "text": "First paragraph.\n\nSecond paragraph." }
```

`writer` is a key from `data/cast.json`, and a blank line in `text` starts a new paragraph. Bottles hint at secrets and feelings; they never give a secret away outright.

## Other files

- `data/cast.json`: everyone who can post, with their portrait in `avatars/`. Add townsfolk here before they post. The eight named characters also carry `attitude`, `secret`, `goal` and `grudge`; the Cast page shows each character's card, with secret, goal and grudge hidden behind tap-to-reveal spoilers.
- `avatars/`: drawn SVG portraits.
- `img/`: drawings attached to feed posts.
- `img/paper/`: one drawing per paper story, named by day and story, for example `img/paper/day-002-tower.svg`. Simple drawn SVG, about 400 by 220, no photos.
- `index.html`, `style.css`, `app.js`: the site itself. Pages: `#/paper` (latest issue and archive), `#/paper/N` (one issue), `#/feed`, `#/cast` (everyone), `#/cast/bram` (one character's card), `#/bottles` (messages in bottles).

## Content rules

- The paper and feed only show what the town would know in public. Characters' secrets stay out of them; they live only behind the spoilers on the Cast page.
- No affairs or infidelity storylines.
- No em dashes in any text.
