# JavaScript

`soxik.js` is a plain script, not a module. It starts by itself and adds one global, `Soxik`.

## Components

Set `data-sx` to the name.

| Name | Options | Event and `event.detail` |
|---|---|---|
| `tabs` | `aria-selected="true"` on a tab | `soxik:change` `{ index }` |
| `menu` | | |
| `carousel` | `--slide`: slide width | |
| `table` | `data-page="10"`, `data-search` | |
| `tags` | `value="a, b"`, `name` | `soxik:change` array of strings |
| `dropzone` | | native `change` on the file input |
| `spy` | links to `#id` | |
| `calendar` | `data-value`, `data-events` | `soxik:change` `{ value }` |
| `timer` | `data-seconds` | `soxik:done` |
| `todo` | `data-key` | `soxik:change` array of `{ text, done }` |
| `kanban` | | `soxik:move` `{ card, column, index }` |
| `chat` | | `soxik:send` `{ text }` |
| `wizard` | | native `submit` at the end |
| `palette` | | native `click` on the entry |

### Notes on single components

**table** sorts by the visible text, or by `data-value` on a cell. Set `data-value` for dates and formatted amounts, for example `<td data-value="2027-01-28">Jan 28, 2027</td>`. `data-nosort` on a `<th>` switches sorting off for that column. All rows have to be in the HTML; this is not meant for tens of thousands of them.

**tags** submits one form field per entry, all with the same name. Read them with `formData.getAll('topics')`.

**calendar** uses dates in the form `2027-01-31`. `data-events` is a JSON object from date to text.

**todo** saves to `localStorage` when `data-key` is set. After that the saved list wins over the one in the HTML.

**kanban** does not save anything. Listen to `soxik:move` and send the change to your server. `column` and `index` count from 0.

**wizard** needs one `<fieldset>` with a `<legend>` per step, and a `card-foot` or `modal-foot` with the submit button. Each step is validated before the next one opens.

**palette** opens with Ctrl K or ⌘ K. The browser may use that shortcut itself; the page takes precedence while it has focus.

## Events

Events bubble, so one listener can serve a whole page:

```js
document.addEventListener('soxik:move', e => {
  const { card, column, index } = e.detail;
  fetch(`/api/cards/${card.dataset.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ column, index }),
  });
});
```

`tabs` fires `soxik:change` once during setup, for the tab that is open first.

## Actions

Small jobs for a button, without any script of your own:

| Attribute | Effect |
|---|---|
| `data-toast="Saved"` | Shows a toast. Color with `data-tone="warning"` |
| `data-copy="#id"` | Copies the text or value of that element. Needs HTTPS or localhost |
| `data-dismiss=".alert"` | Removes the closest matching parent |
| `data-toggle="#id"` | Toggles the class `open` on an element, for example one with `collapse` |
| `data-step="1"` or `"-1"` | Changes the number field in the same `input-group` |
| `data-reveal` | Shows or hides the password in the same `input-group` |
| `data-theme-toggle` | Switches between light and dark |

A `collapse` can start open with the class `open`. Set `aria-expanded` on its button to match.

## The `Soxik` object

### Setup

`Soxik.init(element)` starts all components inside an element, and the element itself. Without an argument it covers the whole page.

### Toasts

```js
const close = Soxik.toast('Uploading …', { tone: 'secondary', time: 0 });
await upload();
close();
Soxik.toast('Uploaded');
```

`tone` is `primary` (default), `secondary` or `warning`. `time` is in milliseconds, 5000 by default, and `0` keeps the toast until it is closed.

### Chat

```js
chat.addEventListener('soxik:send', async e => {
  const answer = await ask(e.detail.text);
  Soxik.message(chat, answer);
});
```

`Soxik.message(chat, text, true)` adds a message on the user's own side.

### Theme

`Soxik.theme('dark')` or `Soxik.theme('light')` switches and remembers the choice.

### Your own components

Register them before the page has finished loading, or call `Soxik.init()` afterwards:

```html
<script src="soxik.js" defer></script>
<script defer src="my-components.js"></script>
```

```js
// my-components.js
Soxik.components.greeting = el => { el.textContent = `Hello ${el.dataset.name}` };
```

```html
<p data-sx="greeting" data-name="Mira"></p>
```

### Labels

`Soxik.text` holds the built-in labels. They are English, or German when `<html lang>` starts with `de`. For another language, change them in a deferred script after `soxik.js`:

```js
Object.assign(Soxik.text, { close: 'Fermer', search: 'Rechercher', next: 'Suivant', prev: 'Retour' });
```

The full list of keys is at the top of `soxik.js`.

## Security

Text that users enter is inserted as text, never as HTML. That covers toasts, chat, tasks and tags. HTML you insert yourself before calling `Soxik.init` is your responsibility.

## With a framework

Several components rebuild their own content, and a framework that manages the same elements will overwrite it. Let the framework render the outer element only, call `Soxik.init` once it is in the page, and pass data through events. The CSS works anywhere.

Next: [Theming](theming.md)
