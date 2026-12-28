# Accessibility

The library handles the mechanics. Names, order and meaning come from you. It has not been audited with a range of screen readers, so test your own pages.

## Built in

- **Keyboard:** everything interactive can be reached with Tab and has a visible focus outline.
- **Focus in dialogs:** the browser keeps focus inside an open dialog and returns it afterwards.
- **Roles:** the script adds roles and states for tabs, the command palette, sorting and the calendar.
- **Motion:** transitions are switched off when the system asks for reduced motion.
- **Alternatives to dragging:** Kanban cards have arrow buttons, and the dropzone is a normal file field.
- **Zoom:** sizes are relative and layouts wrap.

## Keys

| Where | Keys |
|---|---|
| Tabs | Left, Right, Home, End |
| Menu | Up, Down, Home, End, Esc |
| Calendar | Arrow keys by day and week, Page Up and Page Down by month, Enter to select |
| Command palette | Ctrl K or ⌘ K, Up, Down, Enter, Esc |
| Tags | Enter or comma to add, Backspace in the empty field to remove the last one |

## Your part

- Set `lang` on `<html>`.
- Give every field a `<label>`, and icon buttons an `aria-label`.
- Give dialogs a name with `aria-labelledby`.
- Name repeated landmarks: `<nav aria-label="Main">`.
- Choose heading levels by structure. If the size doesn't fit, change it with a class or in your CSS.
- Never let color carry meaning alone. "Overdue" in the badge says it, orange just underlines it.
- Use `role="alert"` only for problems that appear while someone is working, not for text that was there from the start.
- Connect error messages to their field with `aria-describedby` if you want them read out together:

```html
<input class="input" id="mail" type="email" required aria-describedby="mail-error">
<span class="error" id="mail-error">The address needs an @ and a domain.</span>
```

- Toasts disappear. Anything people must not miss belongs in an alert or a dialog.
- Check contrast again after changing colors, see [Theming](theming.md#colors).
