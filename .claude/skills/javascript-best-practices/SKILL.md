---
description: Reviews JavaScript for clear, safe, and maintainable use of modern language features
---

# JavaScript review notes

Prefer straightforward code that makes data flow and side effects easy to
follow. Use `const` by default, changing to `let` only when a binding must be
reassigned. Use strict equality and avoid implicit coercion.

## Async work

- Use `async` and `await` when they make promise flow easier to read.
- Handle rejected promises at a boundary that can report or recover from them.
- Use `Promise.all` when tasks are independent and should run together.
- Clear timers and remove event listeners when they are no longer needed.

## Readability and correctness

- Choose array methods or loops based on which makes the operation clearest.
- Be careful with `this`, closures, and mutation inside callbacks.
- Prefer optional chaining and nullish coalescing when they express the intended
  fallback clearly.
- Avoid deeply nested conditionals when an early return would clarify a branch.

## Performance and safety

- Avoid repeated expensive work inside loops.
- For browser code, limit unnecessary DOM updates and consider debouncing
  frequent events.
- Do not use `eval` or `Function` with untrusted input.
- Treat inserted HTML and parsed external data as untrusted; validate or
  sanitize them where appropriate.

## Response

For each finding, explain where it occurs, why it matters, and how to address
it. Include a short example when one makes the fix clearer, and assign a
severity that matches the actual impact.
