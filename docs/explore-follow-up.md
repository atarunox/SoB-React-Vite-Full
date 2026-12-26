# DM Explore follow-up

Claude reviewed `47ad9a4`. Codex compared the findings with local `ui/redesign` commit `b4298c0`. At handoff, the remote was at `47ad9a4`. The local commit passed 157 tests, the build and the simulated multiplayer walkthrough. Live Firebase and physical iPhone testing remain outstanding.

## Before the next push

- [ ] **3 · High — Duplicate card effects.** `CardActions.jsx` keeps a same-tab warning in session storage. A second DM can still apply the same wound. Record effects and affected heroes with the shared encounter, atomically with the hero changes. Show prior applications on resume and allow intentional repeats explicitly. Test concurrent DMs and reload. One wound should take 10 HP to 9 only once.
- [ ] **4 · Medium — Restored XP.** `RecoveryPanel.jsx` warns that restoring the track leaves hero changes intact. An old pending roll can still pay twice. Keep a stable payout record outside the restored track and check it in the award transaction. Test 100 XP → 125 → restore → resolve again → 125. Preserve legitimate unpaid rolls.

## Remaining review

- [ ] **6 · Low — Threat difficulty.** `AdventureJourney.jsx` remembers the override within one tab. Share it for the pending encounter. Verify another DM resumes at the chosen level and Auto still works.
- [ ] **7 · Low — Benched hero.** Pending XP blocks resolution until the hero returns. Provide an explicit way to resolve the outstanding award without silently losing XP.
- [ ] **8 · Low — Darkness race.** `CardActions.jsx` does not await the Darkness write. Verify the update returns a promise and prevent resolution while saving. Test immediate Resolve with a delayed write and a failed write.
- [ ] **1 · Low — Raw card visibility.** Hero and Play hide the pending card, but the shared adventure and local history contain its data. Trusted-posse assumption. Revisit DM-only storage if stronger privacy is needed.
- [x] **2 · Reveal controls.** The mission encounter hides card details and advanced encounters until revealed. Keep checking Both mode and reload.
- [x] **5 · Duplicate tests and XP controls.** Journey-managed tests suppress matching rolls and XP controls in Additional effects. Keep the shared test, pending XP and required Attack checks in the walkthrough.

## Coordination and verification

Claude handed Codex `CardActions.jsx` for this pass. Codex owns Explore, recovery, sync and walkthroughs. Claude retains TownTab and Gear. Recheck ownership before shared-file edits. Shared receipts and payout records would change saved data. Confirm that scope with Bryan before implementation.

Use throwaway heroes. Run `npm.cmd test`, `npm.cmd run build` and `$env:IN_PROCESS_VITE='1'; npm.cmd run walkthrough`. Keep the next push pending Bryan's approval.
