# December 25 OneDrive card review

The source batch contains 55 sheets. Compare against Claude's recovery through `030b80d`. The original sheets and OCR drafts stay outside Git. Individual map tile faces are included as game assets.

The merge through `785506c` includes this same batch. Do not import it again. Cynder and Jargono each have 17 map faces and 19 physical cards. Two faces per world use `copies: 2`. The repeated encounters in The Canyons and Blasted Wastes predate this batch.

| Source | Sheets | Integration |
| --- | ---: | --- |
| Cynder and Jargono Threats | 5 | 15 and 7 scaled definitions. Preserve the existing Epic decks. |
| Cynder and Jargono Maps | 6 | 17 distinct faces per world. All 18 advanced references resolve, including Chained Slave and Lost Army Camp Site from Mines. |
| Cynder and Jargono Encounters | 9 | 28 and 32 distinct cards. Armor of the Fallen on Cynder sheet 4 is an Artifact. |
| Cynder, Jargono and Targa Artifacts | 10 | 15, 19 and 13 distinct cards. Use the full third Targa scan for the cut-off bottom row, including Rift Gun and Plasma Lantern. |
| Daily Event pack 1 | 2 | All 12 titles already present. Retain 4 Rolling Tumbleweeds as listed. Correct Killer on the Loose in place. |
| Heroes and starting gear | 16 | 29 starting ability faces including 9 existing cards. 8 Tricks, 11 Sermons, Six Shooter and Gambling Tricks instructions in Reference. Four Jargono Personal Items. Reuse printed starting equipment IDs. |
| Misc stacks | 4 | 6 new Gear, Roughskin Gloves, Trophy Shield, Bloodborn Pistol, 1 Darkness and 3 Growing Dread. Reuse Badlands Adventure Gear, Expedition Boots, Bandana and Dark Stone Bracelet. |
| Personal Gear | 3 | 15 distinct cards. Weathered Newspaper uses the complete rescan. |

## Matching and use

- Count one definition per unique face in a world. Keep separate encounters and Threats across worlds, and separate the $750 Gear Red Sash from the Gambling Hall purchase. Keep the original Dark Stone Blade ID and move it to Gear as printed. Leave the Cloud library editable and filter matching saved copies at draw time.
- The new Artifact count is 50 including the three found outside the Artifact folder. The Personal Item deck gains 20. Starting gear can also be selected under Gear. The starting picker references existing definitions and does not generate an extra draw pile.
- Reference contains condensed rules. The game uses its existing Hero templates. The scanned abilities for Gambler, Indian Scout, Law Man, Preacher and Rancher are available for reference without inventing missing Hero sheets. Cards for classes already supported appear during creation.
- Some conditional effects, secondary skill tests, Tricks, Sermons and Rift Gun damage still require manual play. The merged reference includes cost and XP for Weaken and Revitalize. The Haunted by Darkness checklist is not a substitute for missing card faces.
- Five Cynder cards need enemy sheets before they can automatically spawn. Those are Shadow Lurkers, Soul Hunters (Temple Dogs), Magma Fiends, Scourge Dead and Charred Onmorake. The printed bands remain in Reference. Automatic draws skip incomplete groups.
- The Explore walkthrough uses a local throwaway hero to draw Statue Chamber, reveal and play Stone Sentry, and enter Jargono. Tests cover scaled Threats, all advanced links, item identity, printed attacks and duplicate filtering.
