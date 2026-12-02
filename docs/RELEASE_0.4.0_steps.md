# Release 0.4.0: the steps, and where each stands

A living file on the branch `release/0.4.0`. Whoever works the release updates it before stopping.

## Where the release is worked

- **Here:** `C:\temp\titanic-release`, the branch `release/0.4.0`, a git worktree of the repository in
  `C:\temp\titanic-wt-crowd`. The crowd lane works in that other folder on `wt/crowd`, often in another session at the same
  time. **Never switch branches, merge or commit in `C:\temp\titanic-wt-crowd` for the release.** Take the lane's work by
  `git merge wt/crowd` here, when the lane has committed it.
- **The public repository** is `C:\Titanic_Sim` (`origin` on GitHub, `main` at `cacf21c`, the tag `v0.3.0`). Nothing is
  pushed, and nothing goes there until step 7, on Bo's word.
- Neither folder here may be pushed anywhere as it is: the tree holds six papers in the working wording, and the lane's
  notes hold this machine's paths. Step 7 makes the public tree.

## The steps

| # | Step | State |
|---|---|---|
| 1 | One tree of three: the public main's three commits after 0.3.0, the working tree (join 25), the crowd lane | **Done**, `7baa324` (2026-12-01). The lane as of `75b5b62`; merge `wt/crowd` again before step 5 |
| 2 | Close what would embarrass a release: the clock's "11:60 pm" (`clockAt` in `tools/build_guide.js` and `site/app.js`); "Still aboard" short by the 120 in boats at the davits (`site/parts/50_boats.js`); the 4,408 comment in `site/parts/55_girder.js`; the app's self-test at 225 % scaling; the People view said to be experimental, with its boats its own | **Done** (2026-12-01), but for two things. The app's self-test row is changed and not run: this machine has no runtime for it until step 3. The People button's own title still says "a first scaffold, nothing fitted": `site/parts/90_people.js` is being worked in the lane, so its words are put right here after the next `git merge wt/crowd` (the Evidence tab already says it) |
| 3 | This machine's packages as pinned (`node_modules` is October's, through a junction to `C:\Titanic_Sim`; the gate's row `package` fails for it), and the Electron runtime for `tools/package_app.js` | not begun |
| 4 | The public words: CHANGELOG 0.4.0; the README's section on the people aboard; SOURCES.md for the research note's sources; a User Guide chapter for the People button, pictures retaken; the version to 0.4.0 | not begun |
| 5 | `node tools/gate.js --release`, whole | not begun (the quick gate: 25 of 25 at step 1) |
| 6 | `node tools/build_site.js`; `node tools/package_app.js --zip`; the app's self-test from the zip | not begun |
| 7 | The public tree: the six papers reworded, the tree and the zip scanned for names and this machine's paths, one commit on `C:\Titanic_Sim` main, the tag `v0.4.0`, the push, `gh release create` with the zip, its checksum and the guide. The scripts of 24 November: `C:\Titanic_Sim\_archive\2026-11-24_drive_0.3.0\publish_tools` | not begun; needs Bo's word |
| 8 | The site's deploy (`npm run deploy`), if wanted the same day | not begun; needs Bo's word |

## Open, for Bo

- Whether the deck plans' permission (asked 24 November, D130) was answered.
- Whether her roll at the touch (BACKLOG M9) is mended before this release. It moves the calibration; the plan leaves it for
  the release after.

## What happened on 1 December, so that it is not done twice

A first attempt at step 1 was made in the lane's own folder: it switched that checkout to a new branch and its merge commit
took up the lane session's unfinished files with it. It was undone the same hour: the lane's checkout is back on `wt/crowd`
with that session's work uncommitted as it was, and the nine files only the merge had written are as the lane has them.
That commit is kept as the branch `detour/one-tree-a4beaaf` (nothing depends on it; its resolutions are in `7baa324`).

The Drive download of 24 November (`C:\drive-download-20261124T233631Z-1-001.zip`) holds the same three files as
`C:\Titanic_Sim\_archive\2026-11-24_drive_0.3.0`: the bundle of 14:37 (the working history to `a3b8c6e`, before join 25), the
0.3.0 zip and User Guide 1.14. Join 25 is not in it; its tree came with the crowd lane's archive (`laptop-main`, `6c259ab`).
