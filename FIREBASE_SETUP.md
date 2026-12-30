# Private Firebase rollout

The default build keeps the existing connection behavior. The proposed rules require membership and will block the old client. Use a staging project first. No rules deploy automatically.

1. Back up the project. Enable Anonymous sign-in in Firebase Authentication. Keep automatic anonymous account cleanup off for long-lived devices.
2. In staging, install firestore.rules and build with VITE_REQUIRE_MEMBERSHIP=1 plus the existing Firebase config. Each new browser shows a UID. Verify it with the player before creating members/{uid} in the Firestore console with a label field. Only create documents for trusted devices. Retry in the app.
3. Test a second unapproved browser. Verify it cannot read heroes, add scans, edit the world or grant itself membership. Test hero edits, scans and adventure updates between two approved devices. Remove a membership and verify new requests fail.
4. Coordinate a maintenance window for production. Publish the gated client and rules together, then enroll each trusted browser. Never create membership records under open write rules. Roll back to a local-only build if needed.

Every member can edit and delete any hero and scanned card in all shared campaigns. Removing the membership document revokes future server access. Local copies remain on the device. Clearing browser data loses the UID and local history. A fresh browser needs approval again. The gate requires internet on startup. The existing unauthenticated seed script cannot write protected config.

References [Firebase anonymous sign-in](https://firebase.google.com/docs/auth/web/anonymous-auth) and [Firestore rule conditions](https://firebase.google.com/docs/firestore/security/rules-conditions).

## Battlefield rollout

The app uses gameState/battlefield for a single shared posse. The document is created on the first action. The state field contains the serialized fight and rev counts committed edits. Do not create a blank document. Give enrolled devices access to both the battlefield and heroes before testing. Earlier rules that deny this path will block shared fights.

- Start between fights. Existing local combat saves stay on the device and are not automatically uploaded. Local-only games use sob_field_v1 and can read the previous device save on first launch.
- Verify two staging browsers show Battlefield · shared. Draw a threat, wound the same figure from both devices, change initiative and resolve markers. Confirm both views agree after reloading.
- In DM → Fight results, review kill credit and wound XP, heal, award XP and open the loot pool. Verify a second submission does not grant a second payout. Close the fight and check adventure depth and hero inventories.
- The live fight shares enemy groups, markers, turn progress, loot ownership, healing and XP settlement. Private hands, remaining decks, the treasure pool and the local history display are device-specific. Everyone enrolled is trusted to act as DM.
- Transactions need a connection. Review the current shared state before retrying a failed edit. The browser walkthrough uses an in-memory adapter and does not validate deployed rules or Firebase network behavior.

## Campaign saves

Original campaign continues to use the existing heroes, gameState and shared paths. New shared games use campaigns/{slot} and the same three paths beneath that document. All enrolled devices can open and edit every shared campaign. Scans are common to the whole group. Only enable shared saves for people who trust one another.

In staging, create a shared Fortress campaign and join it on a second enrolled device. Confirm a new hero, turn and combat round arrive there. Check the original campaign is unchanged on both devices. Repeat the denied access check for campaign listing, creation and hero writes from an unenrolled browser. The isolated phone trial uses separate playtests paths and is not a test of these production rules.

### Shared decks and recovery

New named shared campaigns use revisioned gameState/hands and gameState/piles documents inside the campaign. The first device seeds the piles. All enrolled members can read these documents, including unrevealed card data. Face-down cards are hidden in the player UI only. Original campaign keeps its private deck state on each browser. Test card moves and a reload with two devices. A rejected stale draw requires checking any related award before retrying.

Renaming, archiving and moving a shared save to Trash update its listing. This is reversible and does not revoke access or erase nested documents. Permanent deletion is limited to archived local saves. Download private backups before clearing browser data. Restore creates a separate local campaign. Device photos, the shared scan library, recovery history, credentials and unresolved manual input are outside the backup.
