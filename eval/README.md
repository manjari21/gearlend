# Testing the AI photo check

**What it does.** [DINOv2-small](https://huggingface.co/facebook/dinov2-small), an open vision model, describes 1,024 squares in each photo. Squares in the return photo with no close match in the pickup photo count as changed. The check then gives one of two answers: no clear change, or damage found.

**Test set.** 128 photo pairs: 16 kinds of gear, 4 damage levels, 2 rounds. The "photos" are this site's drawings with small random changes in angle, position, light and grain. Thresholds were set on 8 kinds of gear and scored on the other 8, split by listing order.

| | Held-out gear | Gear used for tuning |
|---|---|---|
| Right answer | 56 of 64 | 56 of 64 |
| Damage caught | 44 of 48 | 42 of 48 |
| Minor scratches | 12 of 16 | 11 of 16 |
| Moderate or severe | 32 of 32 | 31 of 32 |
| False alarms | 4 of 16 | 2 of 16 |

Nearly every miss is a minor scratch. The two halves score about the same.

**What the tests changed.** Each round of testing narrowed what the check is allowed to say.

1. The first version named four damage levels. On held-out gear it called 14 of 16 minor scratches "moderate", so minor and moderate were merged.
2. After the gear was redrawn with more detail, it called 13 of 16 moderate marks "severe". Severity was dropped, and the lender now sets it. That change came after seeing the held-out results, so treat the table as a check of the final version rather than a fully blind test.

**Limits**

- It has not been tested on a proper set of real photos. In a quick look at two real product photos with marks added digitally, it got all 6 pairs right, which is too few to rely on.
- It missed minor scratches on bikes, kayaks, skis, hockey sticks, golf clubs and badminton rackets, and one moderate mark on a bike.
- It can't tell damage from dirt, a sticker or a changed setting.

**Run it again.** Serve the project folder, open `eval/index.html?gear=skis,tent&seeds=1,2`, save the `rows` array from the console as JSON, then run `python eval/score.py yourfile.json`.
