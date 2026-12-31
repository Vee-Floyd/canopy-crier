# The Canopy Crier

A static site for a woodland town simulation: the daily paper, The Canopy Crier, plus the town's social feed. All critters are fictional. There's no database; every day is a JSON file in this repo, and GitHub Pages serves it as-is.

## Adding a new day

1. Copy `data/days/day-001.json` to a new file named for the day, with three digits: Day 2 is `data/days/day-002.json`.
2. Edit it:
   - `day`: the day number.
   - `season`: for example "Early Spring".
   - `paper.stories`: the paper's stories in order. The first one is the front-page lead.
   - `feed`: the day's posts, newest first. Each post has `author` (a key from `data/cast.json`), `time`, `text`, `votes`, `reactions`, and `comments`. A comment can have `replies`. A post can add an `image` (a drawing in `img/`) and `image_alt`.
3. Add the day number to the list in `data/days.json`, for example `"days": [1, 2]`.
4. Commit and push. The site picks it up within a minute or two.

## Other files

- `data/cast.json`: everyone who can post, with their portrait in `avatars/`. Add townsfolk here before they post.
- `avatars/`: drawn SVG portraits.
- `img/`: drawings attached to posts.
- `index.html`, `style.css`, `app.js`: the site itself. Pages: `#/paper` (latest issue and archive), `#/paper/N` (one issue), `#/feed`, `#/cast`.

## Content rules

- The paper and feed only show what the town would know in public. Characters' secrets stay out.
- No affairs or infidelity storylines.
- No em dashes in any text.
