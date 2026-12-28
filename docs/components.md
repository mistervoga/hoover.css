# Components

A reference of classes. For complete markup, open `index.html` and choose "Show HTML" below any example.

"Tones" means the endings `-primary`, `-secondary` and `-warning`.

## Layout

| Class | What it does | Adjust with |
|---|---|---|
| `container` | Centered column with a maximum width | |
| `section` | Large vertical padding | |
| `stack` | Children below each other | `--gap` |
| `cluster` | Children in a row, wrapping | `--gap` |
| `grid` | Equal columns that wrap by themselves | `--min` (column width), `--gap` |
| `row` with `col-1` to `col-11` | Twelve columns from 60rem, stacked below | `--gap` |
| `layout` with `sidebar` | Sticky sidebar beside the content from 72rem, widths 1 : 2.815 | |
| `hero` | Fills the screen | `--hero-offset` (navbar height) |
| `footer` | Page footer | |

```html
<div class="grid" style="--min: 24rem">…</div>
```

Inside `row`, a child without a `col-` class takes the full width.

## Text and utilities

`lead`, `display`, `small`, `muted`, `center`, `end` (pushes to the right in a row), `between` (spreads a `cluster`), `text-warning`, `visually-hidden`, `skip` (skip link).

## Buttons

| Style | Neutral | With a tone |
|---|---|---|
| Solid | `btn` | `btn btn-primary` |
| Outline | `btn btn-outline` | `btn btn-outline-primary` |
| Soft | `btn btn-soft` | `btn btn-soft-primary` |
| Underlined | `btn btn-line` | `btn btn-line-primary` |
| Text only | `btn btn-ghost` | `btn btn-ghost-primary` |

**Which one?** One solid primary button per view. Put an outline or ghost button next to it. Use warning only when something gets lost.

**On colored cards** use the neutral styles. They take on the text color of the card, while a toned outline can disappear against it.

- Sizes: `btn-s`, `btn-l`, `btn-block`
- Icon only: `btn-icon`, together with an `aria-label`
- Loading: `aria-busy="true"` shows a spinner and blocks clicks. It does not block the keyboard, so also guard against double submits in your code.
- Group: `btn-group` around several buttons
- Close button: `<button class="close" type="button" aria-label="Close"></button>`

Inside a form, a `<button>` submits by default. Give all others `type="button"`.

## Badges, chips, avatars

`badge` takes tones. `chip` can hold a `close` button. `avatar` works on text or an `<img>` and is sized with `--size`. `avatar-group` overlaps several.

## Cards

```html
<article class="card">
  <img class="card-media" src="cabin.jpg" alt="">
  <h4><a class="card-link" href="/cabin">Cabin weekend</a></h4>
  <p>Two nights by the lake.</p>
  <div class="card-foot"><span class="badge badge-secondary">3 spots left</span></div>
</article>
```

- Filled: `card`, plus tones
- Border only: `card-line`, `card-line-primary` and so on
- `card-foot` sticks to the bottom, so the feet of neighboring cards line up
- `card-link` makes the whole card clickable. Don't put other buttons in such a card, they would be covered.

## Accordion

```html
<div class="accordion">
  <details name="faq" open><summary>Question</summary><p>Answer</p></details>
  <details name="faq"><summary>Question</summary><p>Answer</p></details>
</div>
```

The same `name` keeps only one open. Leave it out to allow several.

## Tabs

A `tab-list` with buttons, followed by exactly one element per button, in the same order. Preselect one with `aria-selected="true"`.

```html
<div data-sx="tabs">
  <div class="tab-list" aria-label="Product details"><button>Size</button><button>Care</button></div>
  <div>45 cm high</div>
  <div>Wipe with a damp cloth</div>
</div>
```

## Feedback

| Class | Notes |
|---|---|
| `alert` | Tones, and border only as `alert-line-primary` and so on |
| `progress` | On `<progress>`, takes tones |
| `spinner`, `skeleton` | Loading states |
| `empty` | Empty state with a hint and an action |

For toasts see [JavaScript](javascript.md#toasts).

## Dialogs and drawers

`modal` (wider with `modal-l`), `drawer` (from the right) and `drawer drawer-start` (from the left), always on `<dialog>`. `modal-head` and `modal-foot` arrange title and buttons.

- Open: `command="show-modal" commandfor="id"` on a button
- Close: `command="close" commandfor="id"`, or a button in `<form method="dialog">`
- `closedby="any"` also closes on a backdrop click

## Menus, popovers, tooltips

```html
<button class="btn" popovertarget="actions">Actions</button>
<div class="menu" id="actions" popover data-sx="menu">
  <button>Rename</button>
  <hr>
  <button class="text-warning">Delete</button>
</div>
```

`popover` is the same thing for any content. For a tooltip, add `data-tip="Text"` to a button or link. Tooltips don't appear on touch, so keep essential information out of them.

## Forms

Wrap label, control and messages in a `field`:

```html
<div class="field">
  <label for="mail">Email</label>
  <input class="input" id="mail" type="email" required>
  <span class="hint muted">We only use it for your booking.</span>
  <span class="error">The address needs an @ and a domain.</span>
</div>
```

`error` stays hidden until someone has used the field and left it invalid. The rules are plain HTML: `required`, `type`, `minlength`, `pattern`.

| Class | Goes on |
|---|---|
| `input` | `<input>`, `<select>`, `<textarea>` |
| `input-group`, `input-addon` | Field with attached buttons or text |
| `check` | `<label>` around a checkbox or radio button |
| `switch` | Checkbox with `role="switch"`, inside `check` |
| `range` | `<input type="range">` |
| `segmented` | Radio buttons as a toggle |
| `rating` | Radio buttons as stars |
| `dropzone` | `<label>` around a file input |

## Navigation

`navbar` with `brand`, `navbar-toggle` and `navbar-menu` collapses below 60rem. Also `sidebar`, `breadcrumb`, `pagination` and `steps`. Mark the current entry with `aria-current`, which is also what the styles use. Finished steps get the class `done`.

## Data

| Class | Notes |
|---|---|
| `table` | Wrap it in `table-wrap` so it can scroll on phones. `num` right-aligns numbers |
| `stat` | A `<div>` with `<dt>` and `<dd>` inside a `<dl>` |
| `list`, `timeline` | On `<ul>` or `<ol>` |
| `quote` | On `<blockquote>`, source in `<footer>` |
| `chart` | Bars, with the height in percent as `--v` |

```html
<ul class="chart" aria-label="Attendance per month">
  <li><b style="--v: 40">24</b>Jan</li>
  <li><b style="--v: 100">60</b>May</li>
</ul>
```

Next: [JavaScript](javascript.md)
