# Deliver Launcher Mod Registry

Public mod registry for **Deliver Launcher**. The launcher pulls `registry.json` and mod files **directly from this repo** (raw GitHub) – there are no GitHub Releases involved.

## Entry format

`registry.json`:

```json
{
  "schema": 1,
  "updatedAt": "2026-12-10T00:00:00.000Z",
  "mods": [
    {
      "id": "example-mod",
      "name": "Example Mod",
      "gameId": "lucky-shot",
      "version": "1.0.0",
      "author": "you",
      "description": "What it does.",
      "iconUrl": "https://raw.githubusercontent.com/Lianogamer/deliver-launcher-mods/main/mods/example-mod/icon.png",
      "files": [
        {
          "source": "mods/example-mod/ExampleMod.dll",
          "target": "BepInEx/plugins/ExampleMod/ExampleMod.dll"
        }
      ]
    }
  ]
}
```

- `source` is relative to the repo root.
- `target` is relative to the game root (e.g. `BepInEx/plugins/<Mod>/<Mod>.dll`).
- `gameId` matches the launcher ids: `lucky-shot`, `lucky-shot-vr`, `dodgy-deliveries`, `the-5th-door`, `ripstack`, `web-scaping`.

## Adding a mod

1. Put the files under `mods/<id>/`.
2. Add the entry to `registry.json`.
3. Commit and push to `main`.

The launcher reads from `main` by default.
