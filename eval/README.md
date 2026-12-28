# Testing the AI photo check

**What it does.** [DINOv2-small](https://huggingface.co/facebook/dinov2-small), an open vision model, describes 1,024 squares in each photo. Squares in the return photo with no close match in the pickup photo count as changed. The check then gives one of three answers: no clear change, some damage, or severe damage.

**Test set.** 128 photo pairs: 16 kinds of gear, 4 damage levels, 2 rounds. The "photos" are this site's drawings with small random changes in angle, position, light and grain. Thresholds were set on 8 kinds of gear and scored on the other 8, split by listing order.

| | Held-out gear | Gear used for tuning |
|---|---|---|
| Right answer | 57 of 64 | 47 of 64 |
| Damage caught | 47 of 48 | 41 of 48 |
| False alarms | 3 of 16 | 1 of 16 |

The held-out half scored better than the tuning half, so it probably contains easier gear. Treat both columns as the range to expect.

**What the test changed.** The first version named four damage levels. On held-out gear it called 14 of 16 minor scratches "moderate", which would have overcharged renters. The check now reports "some damage" and leaves that choice to the lender.

**Limits**

- It has not been tested on a proper set of real photos. In a quick look at two real product photos with marks added digitally, it got 5 of 6 pairs right and rated one scratch as severe.
- It missed damage on bikes, kayaks, soccer balls and skis during tuning.
- It can't tell damage from dirt, a sticker or a changed setting.

**Run it again.** Serve the project folder, open `eval/index.html?gear=skis,tent&seeds=1,2`, save the `rows` array from the console as JSON, then run `python eval/score.py yourfile.json`.
