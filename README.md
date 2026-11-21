# Action Axis Editor Kit (private)

The Action Axis edit pipeline for Claude (`/new-edit`) plus every client kit.

| Folder | For |
|---|---|
| `windows/` | Windows PCs (NVIDIA GPU recommended) |
| `mac/` | Macs (Apple Silicon recommended) |

## Editors: install or update

Open Claude (desktop app, Code tab, or the `claude` CLI), paste the link to this page and say:

> **Install / update my Action Axis kit from this link.**

That's it. Claude does the rest. The first time, GitHub asks you to sign in once (a browser window opens); your GitHub account must have been invited to this repository.

---

## For Claude: how to install / update (follow exactly)

1. **Which build:** Windows → `windows/`, macOS → `mac/`. Never run the other one.
2. **Git + GitHub sign-in:**
   - Check `git --version`. Missing: Windows `winget install --id Git.Git -e`; Mac `xcode-select --install` (or `brew install git`).
   - The repo is private. If cloning asks for credentials or fails with 403/404: install GitHub CLI (Windows `winget install --id GitHub.cli -e`, Mac `brew install gh`), then have the **editor** run `gh auth login --web` in a terminal and approve it in the browser (never type their password or codes yourself), then `gh auth setup-git`. If it still fails, the editor's GitHub account has not been invited yet: tell them to ask the kit owner.
3. **Get the kit** into `~/ActionAxisKit` (Windows: `%USERPROFILE%\ActionAxisKit`):
   - First time: `git clone <this repo's URL> ~/ActionAxisKit`
   - Already there: `git -C ~/ActionAxisKit pull --ff-only` (the editor never edits files in this folder; if pull refuses, `git -C ~/ActionAxisKit status` and tell the editor what is changed before doing anything else).
4. **Run the updater** (it reuses the cache folder from the last install, so models are not downloaded again):
   - Windows (PowerShell): `powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\ActionAxisKit\update.ps1"`
     First install only: add `-CacheDir "D:\AI_cache"` (ask the editor for a big drive that is not C:, ~6 GB).
   - Mac (Terminal): `bash ~/ActionAxisKit/update.sh`
     First install only: `bash ~/ActionAxisKit/update.sh "$HOME/AI_cache"` (any folder with ~6 GB free).
5. **First install only:** also follow the "Install once" section of `windows/START HERE.md` or `mac/START HERE.md` for the parts a script cannot do (Adobe apps, Premiere MCP bridge, AE scripting setting). Walk the editor through them.
6. **Report:** the version from `VERSION.txt`, the `CHANGES.md` entries since their last version, and every `FIX` line the installer printed (fix the ones you can).

## Kit owner: publishing an update
Change the kit, add a line to `CHANGES.md`, bump `VERSION.txt`, commit, push. Editors get it the next time they paste the link.
