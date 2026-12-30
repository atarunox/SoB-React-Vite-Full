# Two-phone Firebase playtest

Use disposable characters on a trusted Wi-Fi network. Keep the host computer awake. The trial uses Firestore under `playtests/{room}/...` in the configured project. This separates game data by path. It provides no access control. Never use real player details, credentials, scans or save imports. Keep the normal app and its saves closed during the test.

## Start together

1. Open the DM link on one phone and the Player link on the other. Stay in the same browser tabs. Both should show the same six-character TEST code and green **Firebase · Live**. If the code differs, access is blocked, or the badge is missing, stop. If a different save is detected, use a fresh private browser session. Keep it open throughout the test.
2. Check **DM → Explore** shows Battlefield shared and two heroes, Playtest Bandida and Playtest Marshal. On Player, use **Posse → Roster → Playtest Bandida → Set Active** if another hero is selected. If starting an empty trial, create a disposable Bandida with Twin Guns on Player first.
3. Use the same house rules on each device. Leave one phone in charge of adventure moves and one in charge of hero inventory, Health and currency. For deliberate races below, wait for both phones to show the same starting values first. The badge monitors the roster, adventure and battlefield listeners. Check the other phone before repeating any action.

## Run the game

- [ ] On Player, reduce Health by one. On DM, open Tools → Players, verify the new value, then have Player restore it.
- [ ] Before starting the adventure, add a second throwaway hero via More → Heroes & posse if needed. On the DM phone, choose Both in device settings. Switch to Hero and use Posse → Roster → the second hero → Set Active. Check that the two player screens show different names. Switch back to DM to start the adventure.
- [ ] DM selects **Under Siege**. Confirm Lost Army Adventure is on and locked. Toggle a second optional mode on and off, then clear the Mission. Confirm the automatic mode clears too.
- [ ] DM starts a short adventure with the Collect clues objective. Player taps Play. Compare world, depth, Darkness, objective and turn. Advance once, check both, and keep a pending encounter face down on Player.
- [ ] After exploring three connected tiles, have the DM put both heroes on tile 3. Switch the DM phone to Hero. On both phones open Play → Your Map Tile and tap Show all tiles if needed. On a count of three, the first player taps Move to 1 and the second taps Move to 2. Both screens should show the first hero on 1 and the second on 2. Reload both, check again, then switch the DM phone back to DM.
- [ ] On the DM phone open Explore → Adventure → Map · who is where → Edit tiles & doors. Pick tile 3. On the Player phone open Play → Your Map Tile. Count down together. DM taps a free green doorway on tile 1 while Player moves the hero from tile 1 to tile 2. DM taps Done. Confirm that both heroes are on tile 2 and tile 3 joins tile 1 on both screens. Reload both and compare again.
- [ ] DM draws a Threat. Check initiative, enemy abilities, start effects and a manual die roll. On Player, use Device settings → Both to inspect the same fight. Pick a figure with at least 3 HP. Tap Wound once on each device together. Verify a total of two wounds, then Undo on the last writer and confirm one wound remains. Reload both tabs and compare HP, markers and turn. Return Player to Hero.
- [ ] Lock one phone for five minutes while the other advances a turn. Unlock and compare. Briefly disable the network on one phone, make a change on the connected phone, reconnect and check convergence. Avoid reloading with unsaved edits.
- [ ] Finish the fight. Compare XP before and after settlement. Try claiming the same loot from both devices and check it was granted only once. Reload and check inventory. Finish the adventure and check Town arrival on each device.
- [ ] In Upgrade, verify the 4×4 skill grid, learned glow and photo tokens. Use both phones on the same disposable hero for a deliberate level race. Prepare different eligible 2D6 results for the same next level. Submit together, reload and verify exactly one new result, one level and one recovery. Repeat a gained roll and verify it is blocked.

## Overland Map checks

- [ ] Enable **Tools → Options → Hexcrawl mode** on the DM device. Open **Explore → More → Hexcrawl** and move the Posse to a Mine. Check the read-only Overland Map on Player under Play. Between Adventures it is on the Town page.
- [ ] Put both phones in DM mode and enable Hexcrawl on each. Move the Posse on one while changing a Mine's status on the other. Compare both changes after reload. From the same day, tap **+1 Day** together. The shared day should advance once. Use one DM for the device-local Darkness pursuit tracker.
- [ ] Choose an available Mine, explore tiles, record a Gate, and finish the Adventure. Revisit that Mine with its saved map enabled. Verify the known route and Gate. Return the second phone to Player mode.

## Shop and trade checks

- [ ] On both phones use DM mode for this check. Open **Town → Town Phase**. Select River Town on one phone, wait for the other to show River Town, then stock Black Market Alley once. If needed, use the Hero screen to give each throwaway buyer enough Gold.
- [ ] Select the same offer on both phones for different buyers. Confirm together. Expect one success, one refusal, one debit and one delivered copy. Reload both phones and compare the inventories and remaining stock.
- [ ] Open **Rewards → Trade Items**. Select that item on both phones and trade it to the other hero at the same time. Only the successful phone should offer Undo for that trade. Undo there, reload both, and verify exactly one copy returned.
- [ ] Return the Player phone to Player mode. Leave any real campaigns closed throughout the test.

Shared Town offers and purchase limits sync through Firebase. Hero positions, enemy positions, tile links, the Overland Map and Hexcrawl day are shared. Device-local state includes house rules, Town day and visits, Hexcrawl preferences and Darkness pursuit, DM hand, Darkness and Growing Dread decks, map drawer controls, posse items, buffs and treasure pool. The HTTP test host does not exercise live camera capture or the offline service worker.

For any mismatch, record the time, device, action, both displayed values and badge state before retrying. Stop if a payout duplicates, cards leak, or a reload changes the shared result. Review findings before merging into release.

## Host notes

Use a dedicated test project when available. This trial launcher uses the live client configuration from `.env.local`. It requires existing access to the trial paths. If blocked, stop and use a permitted staging environment. Do not loosen rules or grant membership to run it.

From the project root, choose an unused port and a new room. Keep the room ID locally to resume the trial. Use the same host, port, project and ID for both devices and across restarts.

```powershell
$room = [guid]::NewGuid().ToString('N')
node scripts/phoneTrial.mjs <LAN-IPv4> $room 4192
```

Open `http://<LAN-IPv4>:4192/?role=DM` and `http://<LAN-IPv4>:4192/?role=Player`. The role is removed from the address after initial selection. Use Device settings to change it. The normal build does not use the trial adapter. Stop the server after the test. Test documents remain in the identified room until separately cleaned up. Never delete root collections.

## Separate campaign check

1. Finish pending rolls and wait for Live. In device settings open Campaigns and choose Save a copy. This makes a playable local checkpoint. Playing it updates that copy.
2. On one phone choose Start new campaign, name it, select Forbidden Fortress and This device only. The test badge should say This device only. Create a hero and start a Fortress mission. Verify the other phone is unchanged.
3. Open Campaigns again and switch to Original campaign. Both phones should agree on the original roster and turn.
4. Create a new shared campaign on one phone. Reopen Campaigns on the second phone and choose that name. Confirm a new hero and adventure appear on both. Switch only one phone back and verify changes stay in their own games.
5. Use the same browser and address to reopen local copies. Closing a private session can erase them. A local copy includes this phone's DM hand and decks. Open forms and pending manual hits are excluded.

For an automated live check, run `node tests/liveCampaign.mjs --live-trial` only with the intended Firebase trial configuration. This creates a new random test room with disposable records. It uses two isolated Chrome sessions and writes no normal campaign data. The room remains in Firestore after the run. It checks concurrent Health changes, a face-down Growing Dread card, reload and switching to the original empty trial game.
