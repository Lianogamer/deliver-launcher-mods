# Deliver Launcher Mod Registry

Public mod registry for **Deliver Launcher**. The launcher pulls `registry.json` and the built mod files **directly from this repo** (raw GitHub) – no GitHub Releases.

## How it works

1. Add a mod under `mods/<id>/` with a `mod.json` and its source/prebuilt files.
2. Push to `main`.
3. The GitHub Action **Build registry** (`.github/workflows/build-registry.yml`) runs `scripts/build-registry.mjs`:
   - builds the mod (`dotnet build`) if `project` is set,
   - copies the output into `dist/<id>/<version>/`,
   - hashes every file (SHA-256) and regenerates `registry.json`.
4. The action commits `dist/` and `registry.json` back to `main`.
5. The launcher reads `registry.json` and downloads the built files from `dist/`.

## `mods/<id>/mod.json`

```json
{
  "id": "example-mod",
  "name": "Example Mod",
  "gameId": "lucky-shot",
  "version": "1.0.0",
  "author": "you",
  "description": "What it does.",
  "iconUrl": "https://raw.githubusercontent.com/Lianogamer/deliver-launcher-mods/main/mods/example-mod/icon.png",
  "project": "src/ExampleMod/ExampleMod.csproj",
  "files": [
    {
      "source": "src/ExampleMod/bin/Release/net6.0/ExampleMod.dll",
      "target": "BepInEx/plugins/ExampleMod/ExampleMod.dll"
    }
  ]
}
```

- `project` is optional – omit it for prebuilt files.
- `source` is relative to `mods/<id>/`.
- `target` is relative to the game root.
- `gameId`: `lucky-shot`, `lucky-shot-vr`, `dodgy-deliveries`, `the-5th-door`, `ripstack`, `web-scaping`.

## Generated registry entry

```json
{
  "id": "example-mod",
  "name": "Example Mod",
  "gameId": "lucky-shot",
  "version": "1.0.0",
  "files": [
    {
      "source": "dist/example-mod/1.0.0/ExampleMod.dll",
      "target": "BepInEx/plugins/ExampleMod/ExampleMod.dll",
      "sha256": "…",
      "size": 12345
    }
  ]
}
```

The launcher verifies `sha256` after downloading if it is present.
