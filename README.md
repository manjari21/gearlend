<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
  <img src="assets/logo.svg" alt="GearLend" width="260">
</picture>

A clickable product demo of a campus marketplace where students and staff rent sports gear from each other. It covers both sides of a rental, from finding gear to settling the deposit.

**[Open the live demo](https://manjari21.github.io/gearlend/)**

> Student product concept. Not affiliated with or endorsed by Northeastern University. All people, listings, reviews and payments are made-up samples.

![GearLend home page in light mode](docs/home-light.png)

## The problem

In a small class survey, lenders named trust and damage as the hardest parts of lending, and renters named quality. The sample is too small to prove demand, but it pointed at what to design first: proof of the gear's condition.

## Try it

The guided demo at the bottom of the page walks through one full rental in five steps:

1. Find skis for this weekend.
2. Pick dates and send a request.
3. Switch to the lender's side and approve it.
4. Log three condition photos at pickup.
5. Return the gear, run the AI photo check and settle the deposit.

You can also list your own gear, message a lender, filter by surface, or switch between light and dark mode. Select **Reset demo** in the footer to start over.

## Product decisions

| Decision | Why |
|---|---|
| Every card shows the next seven days | Renters shouldn't have to message an owner to learn whether something is free |
| The deposit is about 20% of the gear's value, held but not charged | A deposit tied to the rental fee is too small to cover a repair |
| Unanswered requests expire after 3 hours | Renters aren't left waiting |
| The AI points out changes, a person decides | The lender sets any claim and the renter can ask for a review |
| The AI doesn't name minor or moderate damage | Testing showed it can't tell them apart reliably, and guessing would overcharge renters |

![Browse page in dark mode](docs/browse-dark.png)

## AI photo check

A small open vision model ([DINOv2-small](https://huggingface.co/facebook/dinov2-small)) runs in the visitor's browser and marks what changed between the pickup and return photos. Photos are never uploaded, and no account or key is needed. The first check downloads about 24 MB.

![AI check marking a damaged snowboard](docs/ai-check.png)

On 64 test pairs of gear it wasn't tuned on, it gave the right answer 57 times, caught 47 of 48 damaged items and raised 3 false alarms on 16 undamaged ones. The test used this site's drawings, not real photos, so real results will differ. [Method, limits and full results](eval/README.md)

## What's simulated

There is no sign-in, payment or server, and messages are scripted. You choose how the gear comes back, and the AI reads the site's drawings as if they were photos. The AI check itself is real.

## Run locally

Open `index.html` in any modern browser. There's nothing to install or build.

The AI check needs a local server, for example `python -m http.server`, then open `http://localhost:8000`.

## Project structure

```
index.html        Page shell
css/style.css     Styles for both themes
js/theme.js       Light and dark mode
js/art.js         Original gear illustrations (SVG)
js/data.js        Sample listings, people and product rules
js/app.js         Pages, rental flow and interactions
js/vision.js      AI photo check (the model runs in js/vision-worker.js)
js/photos.js      Turns illustrations into test photos
eval/             How the AI check was tested
assets/           Logo files
docs/             Screenshots
```

## Background

GearLend began as a four-person product management course project in Spring 2025. This demo builds on that project's market and product requirements documents.
