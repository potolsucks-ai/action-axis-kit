# Slack status (optional, 5 minutes, once per editor)

Your kit can keep ONE Slack message per project up to date in your status channel:

```
🎬 Joanna – How to Make an Offer · now: ✅ Phase 2 A-roll QC done · Joanna_V2.prproj
──────────────
30 Nov 16:48  ✅ Phase 2 A-roll QC · 0 chopped words, 3 pauses fixed
30 Nov 16:46  ✅ Phase 1 A-roll cut · 212 clips kept, 14:32 min
```

It posts from **your own Slack account**, reads only the phase reports Claude writes in `<project>/_axis/`, and runs once a minute in the background (it exits in a fraction of a second when nothing changed). Status: ▶️ started, ✅ phase done, 🟡 NEED YOU, 🔴 STUCK, 🏁 finished.

## Setup

1. Go to **https://api.slack.com/apps** → **Create New App** → **From a manifest** → pick your workspace → paste the contents of `slack-app-manifest.json` (this folder) → **Create**.
   It asks for one permission only: `chat:write` as you.
2. **Install to Workspace** → **Allow**.
3. On **OAuth & Permissions**, copy the **User OAuth Token** (starts with `xoxp-`).
4. Open a **terminal** (not Claude) and run:
   - Windows: `python "%USERPROFILE%\.claude\skills\new-edit\scripts\aa_status.py" setup`
   - Mac: `python3 ~/.claude/skills/new-edit/scripts/aa_status.py setup`

   Paste the token when asked (it stays hidden) and type your status channel, e.g. `#editor-status` or its ID.
   The token goes into Windows Credential Manager / macOS Keychain, never into a file.
   **Never paste the token into the Claude chat.**
5. Check it (posts nothing): `... aa_status.py check`
6. Start the once-a-minute background run: `... aa_status.py install-schedule`
   (Windows Task Scheduler task `ActionAxisStatus` / Mac LaunchAgent `com.actionaxis.status`.
   Add `--print-only` first if you want to see exactly what it creates.)
7. Watch your projects: `... aa_status.py watch "D:\Projects"` (a parent folder: every project inside with
   `_axis/project.json` is picked up automatically) or `... aa_status.py watch "<one project folder>"`.

## Good to know

- **Silent:** no @mentions, no @here/@channel, no link previews. Later phases **edit** the same message, and edits never notify anyone.
- The **first post** of a new project is a normal new message: it only notifies people who set that channel to "All new messages".
- One project should not be posted? Put `"slack": false` in its `_axis/project.json`.
- Slack down or no internet: the update waits and goes out on the next run. Problems are written to `~/.claude/action-axis-status.log`.
- See what is watched / pending: `... aa_status.py status`.
- Stop: `... aa_status.py uninstall-schedule`, then `... aa_status.py forget-token`. You can also revoke the app any time in Slack (api.slack.com/apps → your app → Revoke / Remove app).
- Needs the `keyring` Python package (`python -m pip install keyring`). Without it, setup stops instead of saving the token in plain text.
