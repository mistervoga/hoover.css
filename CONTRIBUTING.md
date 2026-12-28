# Contributing to soxik.css

Thanks for helping out. There is nothing to install: edit a file, reload the page.

## Reporting a bug

Please include:

- the smallest HTML that shows the problem
- what you expected and what happened
- browser, version and operating system

## Before you build something new

Open an issue first for new components or larger changes, so nobody writes code that won't be merged. Small fixes can go straight to a pull request.

A change fits when it follows these principles:

1. **The browser comes first.** If `<dialog>`, `popover`, `<details>` or plain CSS can do it, no JavaScript.
2. **No dependencies, no build step.** The files in the repository are the files people ship.
3. **Colors come from tokens.** Components never contain a fixed color.
4. **It works without a mouse.** Everything is reachable and usable by keyboard and touch.
5. **Text stays text.** User content goes into the page as text nodes, never through `innerHTML`.

## Adding a component

1. Add the styles to `soxik.css`, in the section where they belong and inside `@layer soxik`. Use `--tone`, `--on-tone` and `--ink` for color, and `--s1` to `--s6` for spacing.
2. If it needs behavior, add a function to `components` in `soxik.js`. Its name is the value of `data-sx`, and it receives the element:

   ```js
   counter(el) {
     let n = 0;
     const b = btn('0', () => { b.textContent = ++n; emit(el, 'change', { n }) }, 'btn-primary');
     el.append(b);
   },
   ```

   Build elements with the `h()`, `btn()` and `iconBtn()` helpers. Announce changes with `emit()`.
3. Put text that the script shows into the `text` object, in both English and German.
4. Add an example to `index.html`, wrapped in `<div class="example">`. The "Show HTML" view is generated from it.
5. Describe it in `docs/components.md`, and in `docs/javascript.md` if it has behavior.
6. If it has logic, add a check to `test.html`.

## Testing

`test.html` loads the demo, clicks through it and checks the results. In Chromium, from the repository root:

```sh
chromium --headless --allow-file-access-from-files --virtual-time-budget=8000 --dump-dom test.html | grep '<title>'
```

The title reads `all ok`, or the number of failures. Without the `grep` you see the full log.

In any other browser, start a server and open `http://localhost:8000/test.html`. The tab title shows the result, and failures are listed below the demo:

```sh
python3 -m http.server
```

Then look at your change yourself:

- light and dark mode
- a narrow window, about 390 px
- keyboard only, with visible focus
- reduced motion turned on, if anything moves

## Pull requests

- One topic per pull request.
- Say what changes for people using the library. Add a screenshot for visual changes.
- Call out anything that breaks existing markup, class names or events.
- Match the style of the surrounding code. Comments explain why, not what.

## License

soxik.css is licensed under the [Apache License 2.0](LICENSE). As section 5 of the license says, contributions you submit are under the same terms unless you state otherwise. Only submit work you have the right to share.
