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
| 2 | Close what would embarrass a release: the clock's "11:60 pm" (`clockAt` in `tools/build_guide.js` and `site/app.js`); "Still aboard" short by the 120 in boats at the davits (`site/parts/50_boats.js`); the 4,408 comment in `site/parts/55_girder.js`; the app's self-test at 225 % scaling; the People view said to be experimental, with its boats its own | **Done** (2026-12-01), but for one thing. The People button's own title still says "a first scaffold, nothing fitted": `site/parts/90_people.js` is being worked in the lane, so its words are put right here after the next `git merge wt/crowd` (the Evidence tab already says it). The app's self-test row was run at step 3 and holds: this machine's display is the 225 % one (the window 1538 x 824 for 1536 x 821) |
| 3 | This machine's packages as pinned, and the Electron runtime for `tools/package_app.js` | **Done** (2026-12-01). This worktree has a `node_modules` of its own with the app's eight runtime packages and nothing else (`npm ci --omit=dev --ignore-scripts`, 7 s; the junction to `C:\Titanic_Sim\node_modules` is gone from here, and that folder was not touched). No suite needs the development packages: the browser suites use `tools/cdp.js`, which needs none; only `tools/make_assets.js`, `shot.js` and `site_test.js` ask for playwright. The Electron runtime is not downloaded again: `release\Titanic-win-x64` here is a copy of the 0.3.0 one in `C:\Titanic_Sim\release` (Electron 45.2.3, its exe's sha256 as stamped), and the packager uses it again. `node tools/gate.js --only package`: PASS. `node tools/app_test.js`: all 38 rows |
| 4 | The public words: CHANGELOG 0.4.0; the README's section on the people aboard; SOURCES.md for the research note's sources; a User Guide chapter for the People button, pictures retaken; the version to 0.4.0 | **Half done** (2026-12-01): the CHANGELOG's 0.4.0 section (its date still "in preparation"), the README (the top paragraph, the section "The people aboard (an experiment)", the boats' line under what is not modelled, `crowd/` in the layout), SOURCES.md, and the version (package.json, package-lock.json; `dist/` built for 0.4.0). **Still to do, after the next `git merge wt/crowd`:** hold the README's and the CHANGELOG's figures for the 1912 night to `tools/crowd_tests.js` as it then prints them (they are v16's: uncovered about 20 min, called about 37, ordered about 42; 127 to 143 in the first six boats; 655 to 690 in boats; 18 lowered; the first boat at 72 to 76 min); the People button's title; the guide: a section for the People button in its chapter on the page, its edition's line in chapter 1 (which still says 0.3.0), `node tools/guide_shots.js`, `node tools/build_guide.js`, `node tools/guide_check.js` |
| 5 | `node tools/gate.js --release`, whole | not begun (the quick gate: 25 of 25 at step 1) |
| 6 | `node tools/build_site.js`; `node tools/package_app.js --zip`; the app's self-test from the zip | not begun |
| 7 | The public tree: the six papers reworded, the tree and the zip scanned for names and this machine's paths, one commit on `C:\Titanic_Sim` main, the tag `v0.4.0`, the push, `gh release create` with the zip, its checksum and the guide. The scripts of 24 November: `C:\Titanic_Sim\_archive\2026-11-24_drive_0.3.0\publish_tools` | not begun; needs Bo's word |
| 8 | The site's deploy (`npm run deploy`), if wanted the same day | not begun; needs Bo's word |

## The public main moved once, by words only (2026-12-01, 23:30)

On Bo's word ("update my github description"), `C:\Titanic_Sim` main and GitHub are at `05c271d`: one commit after
`cacf21c`, the README alone, a section "In preparation for 0.4.0: the people aboard" before "What is modelled, and what
is not". It says the people are not yet in the download or on the page, gives no figure of the fitted night, and names
no file that the public tree lacks. The short description in the repository's About box was left as it is (it is true of
0.3.0). **At step 7 that section goes:** this branch's README has the real one ("The people aboard (an experiment)"), so
when the public tree is laid on `05c271d` the README is this branch's, whole.

## After the tag: the public main moved by pictures and words only (2026-12-02, 00:45)

On Bo's word ("the long description page ... there's no real photos"), one commit on `C:\Titanic_Sim` main after
`v0.4.0` (`4b38256`): the README gains "The night in pictures" (eleven stills, the project page's, taken from 0.3.0) and
four pictures of the people aboard taken from 0.4.0, all in the new `docs/readme/`. No file of the model, the page, the
guide or `dist/` is touched, and the tag stays where it is. The repository's About box (its description, its website
and its topics) was brought up to 0.4.0 at the same time. The site's deploy (step 8) was done the same night: bochen.xyz
v39, `/titanic/` and `/titanic/play/` at 0.4.0. Merge main into `release/0.4.0` before the next release's work.

## The guide's part of step 4 is being written elsewhere

Since 2026-12-01, 23:10: a subagent writes User Guide 1.16 in `C:\temp\titanic-guide`, the branch `guide/0.4.0`, a third
worktree of this repository. It stands on this branch at `06493fb` with one commit on top, `bd37cd1`, a SNAPSHOT of the
crowd lane's working tree as it stood uncommitted that minute (asking as an event, the chosen person's card, class as
geography begun), because Bo said to write the guide as if that work were done. **Only `docs/guide/` and the guide's
tools are to be carried from that branch to this one** (cherry-pick its two guide commits; never the snapshot). After the
lane's real commits are merged here: `node tools/guide_check.js`, retake what it says is stale, and look again at every
sentence the subagent's report lists as presumed.

What the guide's subagent found in the snapshot (2026-12-01, 23:30), to act on at the merge:

- **The README's and the CHANGELOG's figures for the 1912 night will be wrong after the merge.** They are v16's (75b5b62).
  The lane has since taken the British Report's counts by class for its population, begun class as geography and moved the
  fitted set; in the snapshot the same tool gave 384 to 603 in boats, 14 to 19 boats lowered, the first boat at 53 to 57
  min, and 45 to 71 % of sleepers woken in the first ten minutes. Rewrite both from `tools/crowd_tests.js` and
  `tools/crowd_timeline.js` as the merged lane prints them; "the people are invented, their numbers by class a guess" and
  "there is no class geography yet" must go from the README and the Evidence tab if the lane has made them untrue.
- **In the snapshot `node tools/crowd_tests.js` failed five rows** (the time scale, the loads, who is awake, the barriers,
  who leaves by berth). It was unfinished work; the lane's own commit must end `CROWD TESTS: PASS` before it is merged.
- **`people=1` is read from the wrong part of the address.** `site/parts/90_people.js` reads `location.search`, so
  `index.html?people=1#night=1912` shows the points and `#night=1912&people=1` (what `tools/people_site_test.js` opens, and
  how every other option of the page is given) does nothing; the suite passes because it calls `show(true)` itself. Mend
  it in the lane (read the fragment, as the page's other options are read) or here after the merge, and make the suite
  rely on it.
- The guide takes every figure about the people as a build fact from `tools/guide_shots.js`, so after the merge
  `node tools/guide_shots.js` and `node tools/build_guide.js` refresh them with no hand edit.

## If a step of 24 November's is not clear from its scripts

The session that made the 0.3.0 release ran in Claude Code on this machine, about 24 November 2026. Bo's index of those
sessions is `C:\everywhen`; `C:\everything` (`es.exe`, `search.py`) and `C:\facet` find any file on the disk. Search there for
that session's own words before guessing how a step was done.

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
