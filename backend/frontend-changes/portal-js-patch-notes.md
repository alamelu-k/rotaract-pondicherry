# How to patch portal.js (Phase 3)

`portal.js` calls `getRegistrations(session.gmail)` and `isRegistered(session.gmail, id)`
**synchronously**, in about 8 places. The new API-backed versions are `async`
(they need to `fetch` from the backend), so the cleanest fix — without rewriting
every render function as `async` — is to fetch registrations **once** when the
portal loads, cache the list, and read from that cache everywhere.

### 1. Replace lines 5–15 (the auth guard + demo pre-seed block) with:

```js
// ---- Auth guard ----
const session = getSession();
if (!session) { window.location.href = 'login.html'; }

// ---- Registrations cache (fetched once from the backend) ----
let regsCache = [];

async function refreshRegsCache() {
  regsCache = await getRegistrations();
}

function isRegisteredCached(eventId) {
  return regsCache.includes(eventId);
}
```

(Delete the old "pre-seed demo registrations" block entirely — that was only
ever needed for the fake localStorage accounts. Your real Supabase accounts
start with zero registrations, which is correct.)

### 2. Find-and-replace across the rest of the file

| Old call | New call |
|---|---|
| `getRegistrations(session.gmail)` | `regsCache` |
| `isRegistered(session.gmail, ev.id)` | `isRegisteredCached(ev.id)` |
| `isRegistered(session.gmail, eventId)` | `isRegisteredCached(eventId)` |
| `addRegistration(session.gmail, eventId)` | `await addRegistration(eventId); await refreshRegsCache();` |

The one place `addRegistration` is called (around the "register" button
handler, line ~362–366) needs its enclosing function marked `async` so you
can `await` inside it. Since it's a DOM `onclick`/event listener callback,
just add `async` before `function`.

### 3. At the very bottom of the file (after everything is defined), add:

```js
refreshRegsCache().then(() => {
  renderEvents(activeFilter); // or whatever your initial render call is
});
```

This makes sure the cache is populated *before* the first render, instead of
racing the fetch.

### Why this approach instead of async-ifying everything

`renderEvents`, `renderProfile`, `renderCalendar` etc. call `isRegistered`
many times each while building HTML strings — converting all of those to
`async`/`await` would mean `await`-ing inside `.map()` callbacks, which is
messy and error-prone. Fetching once into a plain array and reading it
synchronously is simpler, faster (no repeated network calls), and is a
completely standard pattern for this kind of app.
