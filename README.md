# UCG Youth Asia

The youth companion to the members' site, for ages 5 to 12 and 12 to 19. Plain HTML, CSS and JavaScript, with no build step.

## Add a coloring picture

1. Put the SVG in `coloring/`. Shapes that children should be able to fill need a white fill.
2. Add an entry to `coloring/pages.json` with `id` (the file name without `.svg`), `set`, `label`, `title`, `story`, `verse`, `ref`, `alt` and `colors`. Copy an existing entry as a pattern.

Every picture ends with a band of scripture words to color. They are exact words from its verse, listed in `keys.js` beside the drawing script, and repeated as `key` in `pages.json`. The printed page is built around them: the words to color, the whole verse, then a line to trace (ages 5 to 12) or lines to write on (ages 12 to 19).

A new picture works on phones, iPads and paper with nothing else to do: printing and the PDFs are made from the same SVG.

Pictures are grouped by `set`. A new set name gets its own button by itself. Each page shows one set at a time. The page for ages 5 to 12 shows eight pictures at most (or a full set of nine), with a button for more, so keep a set for ages 12 to 19 to eight or nine. The line under the buttons comes from `SETNOTE` in `js/app.js`.

An entry with `"age": "teens"` shows on the page for ages 12 to 19 instead, under "Color and think". All the pages except Creation are drawn by `draw-coloring-pages.js`, kept outside this site.

Do not use hearts in any picture: the church does not use that symbol. In the pictures for ages 12 to 19, also keep out crosses (including window bars that make one), Trinity symbols such as linked rings, triangles or a dove, halos, mandalas, sunbursts, crescent moons, butterflies, and any other pagan or new age symbol.

## Other content

- `js/data.js`: cities, Holy Days, stories, children's quiz, teens' questions, planner and studies.
- `js/words.js`: proverbs, verses and teens' quizzes.
- `holy-days.ics`: the calendar file, the same one as the members' site.

## Go live

Upload the whole folder to any static host. Search engines are told to stay away by the `noindex` line in `index.html`; remove it at launch.

Visitors' colorings, stars, plans and letters stay in their own browser. Nothing is sent anywhere.

Bible verses are from the World English Bible, printed with "the LORD". Teens' quizzes quote the NKJV.
