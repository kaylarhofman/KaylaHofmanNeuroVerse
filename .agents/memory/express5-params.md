---
name: Express 5 params type
description: req.params values are string | string[] in Express 5, not plain string
---

In Express 5, `req.params.foo` returns `string | string[]`, not `string`.

**Why:** Express 5 changed the param type to support array params from multi-segment routes.

**How to apply:** Always wrap param access with a helper like:
```ts
function parseId(param: string | string[]): number {
  return parseInt(Array.isArray(param) ? param[0] : param, 10);
}
```
Never pass `req.params.id` directly to `parseInt()` or string functions — TypeScript will error.
