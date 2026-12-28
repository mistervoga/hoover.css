# soxik.css

Big, calm UI components in plain CSS and vanilla JavaScript. No jQuery, no dependencies, no build step.

- **Broad:** from buttons, cards and forms to a Kanban board, calendar and command palette.
- **Native first:** dialogs, menus and accordions use what the browser already offers. Script is added only where HTML and CSS stop.
- **Easy to override:** everything lives in a CSS layer, so your own styles win without `!important`.
- **Three colors:** primary, secondary and warning. Change them and every component follows, in light and dark mode.

## Quick start

Get the files:

```sh
git clone https://github.com/mistervoga/soxik.css.git
```

Copy `soxik.css` and `soxik.js` into your project and link them:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="soxik.css">
  <script src="soxik.js" defer></script>
</head>
<body>
  <main class="container section stack">
    <h1>Hello</h1>
    <button class="btn btn-primary" data-toast="It works">Try it</button>
  </main>
</body>
</html>
```

Then open `index.html` from this repository. It shows every component with its HTML.

## How it fits together

| You want | You write |
|---|---|
| A look | A class: `card`, `btn`, `alert` |
| A color | An ending: `card-primary`, `btn-outline-warning` |
| Behavior | An attribute: `data-sx="tabs"` |
| A small action | An attribute: `data-toast="Saved"` |
| Your brand | A variable: `--primary: navy` |

## Documentation

- [Getting started](docs/getting-started.md): the ideas behind the library and a first page
- [Components](docs/components.md): every class and the markup it expects
- [JavaScript](docs/javascript.md): widgets, actions, events and the `Soxik` object
- [Theming](docs/theming.md): colors, type, spacing, corners, dark mode
- [Accessibility](docs/accessibility.md): what is built in and what stays your job

## Browser support

The baseline is Chrome and Edge 123, Firefox 128 and Safari 17.5. Older versions miss features the design depends on, such as `light-dark()`. The self-test has been run in current Chromium and Firefox. Safari has not been tested yet.

Some extras need newer browsers and degrade quietly: without anchor positioning, menus open in the center of the screen, and without `closedby`, a click on the backdrop does not close a dialog.

## Files

| File | Purpose |
|---|---|
| `soxik.css` | All styles |
| `soxik.js` | Behavior for interactive components |
| `index.html` | Demo with copyable HTML |
| `test.html` | Self-test, runs in the browser |
| `docs/` | Documentation |

## Contributing

Bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache License 2.0](LICENSE)
