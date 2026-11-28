# The Science Class.!! - Grade 10 Science LMS

A learning site for Grade 10 Science, lesson by lesson. Students earn flowers for their bouquet as they finish parts of a lesson.

## How to open it

1. Unzip the folder.
2. In Cursor: File > Open Folder > pick this folder.
3. Right-click `index.html` > "Reveal in Finder", then double-click it to open in your browser.
   (Or install the "Live Server" extension in Cursor, right-click `index.html` > "Open with Live Server".)
4. On the welcome page, tap "Just look around" to skip sign-up.

## What is where

- `index.html` - the site. It loads everything below.
- `assets/css/app.css` - colours, layout, buttons. `assets/css/notes.css` - the lesson notes look (Oswald, unit name between two rules).
- `assets/js/app.js` - every page (welcome, home, learn, lesson, bouquet, progress, teacher view).
- `assets/js/flowers.js` - the 12 flowers, their rarity, and how the bouquet is drawn.
- `assets/js/store.js` - accounts and progress. Right now they are saved in the browser on one device only.
- `assets/flowers/` - the flower photos, paper wrap and ribbon.
- `data/catalog.js` - the books and units list. `data/p1-u01.js` to `data/p2-u20.js` - one file per unit: short notes, past paper questions, flashcards, game, quiz.
- `lessons/<unit>/` - each unit's notes, short notes, past papers and the question bank paper, as pages and PDFs.
- `tools/mockup.py` - builds the single-file version (run `python3 tools/mockup.py`).

## Adding the next unit

1. Copy `data/p1-u01.js` to a new file for the next unit (for example `data/p1-u02.js`) and change the content.
2. Add the unit to `data/catalog.js` and a `<script>` line for the new file in `index.html`.
3. Use only what is in the textbook unit: same facts, same terms.

## Still to do

- O/L paper structure, and a per-lesson set of O/L past questions.
- 3D effects and a 3D bouquet you can spin.
- All 20 units are in (Part 1 units 1 to 12, Part 2 units 13 to 20).
- Real accounts for students on their own phones need an online database (for example Supabase). `store.js` is written so it can be swapped for one.

## Asking Cursor for changes

Open the chat in Cursor (Cmd+L) and say what you want in plain words, for example:
"add Part 1 Unit 2 the same way as Unit 1" or "make the bouquet spin in 3D when I drag it".
