# Design notes — The Far Side Lost & Found

## Why this theme

The previous round's neighbourhood was saturated with lantern harbours.
A lost property office on the Moon's far side gives a unified object
language — helmets, gloves, claim tags, labelled boxes, a cat — where
differences hide inside what objects are for: a tag number changes, a
FRAGILE box becomes HEAVY, one boot walks off. Each room re-colours the
same office (indigo reception, green sorting room, plum vault) so the
three screenshots read as one game with rising difficulty.

## Difference design

Twelve per room, all explicit data in `levels.js`: each names its target
object and the single change applied to the right panel. Types rotate
through absence, colour, label text, rotation and scale, mixed easy to
subtle within every room so the hunt stays fair after ten finds. No
difference is a few pixels; every target is a whole object a player can
point at, and click radius matches object size.

## Pressure you can see

Oxygen is the clock and it is in the HUD, in the footer rules, and in
every find/miss message (+6s / −4s). Combo rewards streaks, hints are
limited to three per room and reset the combo, and pause hides both
pictures so it cannot be used to study the scene.

## Screenshots

Four real renders, each proving one thing: cover mid-hunt with four
markers, five remaining, combo and oxygen on screen; sorting room with
label mismatches; the vault with subtler changes; results veil closing
the loop. Twin panels fill the frame in every shot.
