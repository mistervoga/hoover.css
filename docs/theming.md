# Theming

Everything you may want to change is a variable at the top of `soxik.css`. Don't edit that file. Override the variables in your own stylesheet, and updates stay simple.

## Colors

Each tone has a fill, a text color for that fill, and for two of them a readable version for text and borders:

| Tone | Fill | Text on the fill | On the page background |
|---|---|---|---|
| Primary | `--primary` | `--on-primary` | `--primary` |
| Secondary | `--secondary` | `--on-secondary` | `--secondary-text` |
| Warning | `--warning` | `--on-warning` | `--warning-text` |

Why the last column? A pale lilac makes a good button, but as a thin border or as text on white it is hard to see. Outline, soft, underlined and text-only buttons therefore use the darker version.

```css
:root {
  --primary: light-dark(#1b3a8a, #a9bfff);
  --on-primary: light-dark(#ffffff, #0a1a45);
  --secondary: #ffe08a;
  --on-secondary: #3d2c00;
  --secondary-text: light-dark(#7a5900, #ffe08a);
}
```

`light-dark(a, b)` uses the first value in light mode and the second in dark mode. A single value applies to both.

Check three pairs for a contrast of at least 4.5 to 1, in both modes: `--on-…` on its fill, `--…-text` on `--bg`, and `--primary` on `--bg`.

Neutral colors: `--bg`, `--fg` (text), `--surface` (quiet areas), `--line` (dividers), `--edge` (field borders).

## Light and dark

By default the page follows the system. Force one mode for the page or for a part of it:

```html
<html data-theme="dark">
```

If you offer a switch (`data-theme-toggle`), the choice is stored in `localStorage` and applied when `soxik.js` runs. On slow connections the page may flash in the other mode first. To avoid that, put this before the stylesheet:

```html
<script>
  try {
    const t = JSON.parse(localStorage.getItem('soxik-theme'));
    if (t) document.documentElement.dataset.theme = t;
  } catch {}
</script>
```

## Corners

| Variable | Used for | Default |
|---|---|---|
| `--r-btn` | Buttons and fields | `.1875rem` |
| `--r-s` | Small surfaces: menu items, tooltips, chat bubbles | `.1875rem` |
| `--r-m` | Alerts, menus, code blocks | `0` |
| `--r-l` | Cards, dialogs, Kanban columns | `0` |

A softer version:

```css
:root { --r-btn: .5rem; --r-s: .5rem; --r-m: .75rem; --r-l: 1.5rem }
```

Badges, chips, avatars and switches are always round.

## Type

`--font` is a stack of system fonts, so nothing has to be downloaded and the look varies a little between devices. For the same look everywhere, load a font and set it:

```css
@font-face { font-family: "My Font"; src: url("my-font.woff2") format("woff2"); font-weight: 100 900 }
:root { --font: "My Font", system-ui, sans-serif }
```

Sizes run from `--t-s` over `--t-m` (body text), `--t-l`, `--t-xl` and `--t-2xl` to `--t-3xl` (main heading). The larger ones grow with the window.

## Spacing

`--s1` to `--s6`, from tight to very wide. Each step grows by √|ν| ≈ 1.678, every second one by |ν| ≈ 2.815. Set `--s1` on `:root` to resize the whole scale. For a denser interface, such as an admin area, override them in one place only:

```css
.admin { --s3: 1rem; --s4: 1.25rem; --s5: 2rem; --s6: 3rem }
```

## Your own tone

A tone sets three variables. Add a class after the base class:

```css
.tone-info { --tone: #cfe8ff; --on-tone: #06304f; --ink: #0b5c94 }
```

```html
<div class="alert tone-info">…</div>
<button class="btn btn-outline tone-info">Details</button>
```

`--tone` is the fill, `--on-tone` the text on it, `--ink` the color for borders and text on the page background.

Next: [Accessibility](accessibility.md)
