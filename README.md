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
5. Return the gear, compare photos and settle the deposit.

You can also list your own gear, message a lender, filter by surface, or switch between light and dark mode. Select **Reset demo** in the footer to start over.

## Product decisions

| Decision | Why |
|---|---|
| Every card shows the next seven days | Renters shouldn't have to message an owner to learn whether something is free |
| The deposit is 20% of the gear's value, held but not charged | A deposit tied to the rental fee is too small to cover a repair |
| Unanswered requests expire after 3 hours | Renters aren't left waiting |
| The photo check suggests, a person decides | The lender confirms any claim and the renter can ask for a review |

![Browse page in dark mode](docs/browse-dark.png)

## What's simulated

Everything runs in the browser. There is no sign-in, payment, server or real image analysis. At return, you choose the damage level and the demo shows what the check would report.

## Run locally

Open `index.html` in any modern browser. There's nothing to install or build.

## Project structure

```
index.html        Page shell
css/style.css     Styles for both themes
js/theme.js       Light and dark mode
js/art.js         Original gear illustrations (SVG)
js/data.js        Sample listings, people and product rules
js/app.js         Pages, rental flow and interactions
assets/           Logo files
docs/             Screenshots
```

## Background

GearLend began as a four-person product management course project in Spring 2025. This demo builds on that project's market and product requirements documents.
