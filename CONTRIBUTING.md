# Contributing to QuickTools

Thanks for helping! QuickTools stays useful by staying simple.

## Ground rules

1. **No dependencies.** Plain HTML, CSS and JavaScript only — no frameworks,
   no build step, no external fonts or scripts.
2. **Private by design.** Tools must run 100% in the browser. Never send
   user input to a server, and don't add analytics or tracking.
3. **Mobile first.** Most users are on phones. Check your tool at a narrow
   width before opening a pull request.

## Adding a new tool

1. Add the calculation as a pure function at the top of `app.js` and export
   it in the `module.exports` list.
2. Add a test for it in `test.js` and run `node test.js`.
3. Add a card for it in `index.html` (copy an existing card), with keywords
   in `data-name` so the search box finds it.
4. Wire up the button in the browser-UI section of `app.js`.
5. Add a row to the tools table in `README.md`.

## Reporting bugs / requesting tools

Open an issue describing what you expected and what happened (or the tool
you wish existed). Screenshots help.
