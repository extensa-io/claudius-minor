# Live demo commands

Run these in `claudius-minor-live`. Stop the server with **Ctrl+C** before switching tags. Do not fetch remote tags until the rebuilt sequence is published.

## Reset to the starting checkpoint

```bash
git stash push -m "Preserve edits before presentation"
git switch --detach start
pnpm install --frozen-lockfile
```

## Start the local server

```bash
pnpm dev
```

## Step 1 · Web-search tools

```bash
git switch --detach step-1 && pnpm dev
```

## Step 2 · Durable conversations

```bash
git switch --detach step-2 && pnpm dev
```

## Step 3 · Personal memory

```bash
git switch --detach step-3 && pnpm dev
```

## Final · Completed app, optional

```bash
git switch --detach final && pnpm dev
```

Returning to `start` does **not** clear Atlas data.
