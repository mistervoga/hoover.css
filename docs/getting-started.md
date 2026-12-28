# Getting started

## Install

Copy `soxik.css` and `soxik.js` next to your page and link both in the `<head>`:

```html
<link rel="stylesheet" href="soxik.css">
<script src="soxik.js" defer></script>
```

You can leave out the script if you only use static components. Accordions work without it too.

Set `lang` on `<html>`. It decides the language of built-in labels (English or German) and how the calendar writes dates.

## Four ideas

Once you know these, you can guess most of the library.

### 1. Classes give the look, endings give the color

`card` is a card. `card-primary` adds the primary color. The endings `-primary`, `-secondary` and `-warning` work the same way on every component that takes a color:

```html
<div class="card card-secondary">…</div>
<span class="badge badge-warning">Overdue</span>
<button class="btn btn-outline-primary">Edit</button>
```

Always write the base class as well: `card card-primary`, not `card-primary` alone.

### 2. `data-sx` gives behavior

The script looks for `data-sx` when the page loads and brings the element to life:

```html
<div class="timer" data-sx="timer" data-seconds="300"></div>
```

HTML you add later has to be announced once:

```js
list.insertAdjacentHTML('beforeend', html);
Soxik.init(list);
```

Calling `init` again is safe. Elements that are already running are skipped.

### 3. The browser does the heavy lifting

Dialogs, menus and accordions are native elements. You open a dialog with HTML alone:

```html
<button class="btn btn-primary" command="show-modal" commandfor="hello">Open</button>

<dialog class="modal" id="hello" closedby="any" aria-labelledby="hello-title">
  <h3 id="hello-title">Hello</h3>
  <form method="dialog"><button class="btn">Close</button></form>
</dialog>
```

So everything the platform documents about `<dialog>`, `popover` and `<details>` applies here too.

### 4. Your CSS always wins

All styles sit in `@layer soxik`. CSS outside a layer beats CSS inside one, whatever the specificity:

```css
.card { padding: 1rem }   /* this is enough */
```

This also means a global reset such as `* { padding: 0 }` overrides soxik.css. Put resets in an earlier layer:

```css
@layer reset, soxik;
@layer reset { * { padding: 0 } }
```

The first line must come before `soxik.css` is loaded, because the first mention of a layer sets its order.

## A small page

```html
<header class="navbar">
  <a class="brand" href="/">Workshop</a>
  <button class="btn btn-outline btn-s navbar-toggle" type="button"
          data-toggle="#nav" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="navbar-menu" id="nav" aria-label="Main">
    <a href="/classes">Classes</a>
    <a class="btn btn-primary btn-s end" href="/book">Book</a>
  </nav>
</header>

<main class="container section stack" style="--gap: var(--s5)">
  <h1>Build something</h1>
  <p class="lead">Evening classes for beginners.</p>
  <div class="grid">
    <article class="card card-primary"><h4>Woodshop</h4><p>Six evenings.</p></article>
    <article class="card card-secondary"><h4>Ceramics</h4><p>Four Saturdays.</p></article>
    <article class="card card-line"><h4>Open workshop</h4><p>Every Friday.</p></article>
  </div>
</main>
```

Next: [Components](components.md)
