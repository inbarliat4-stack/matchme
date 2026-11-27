# Match | Me

Closet organizer, outfit planner and personal stylist. A working demo, following the hi-fi Figma flow (splash, sign in, welcome, quick tour, upload with demo camera, edit, customize, save, match, save outfit, browse) — of Liat Inbar's UX/UI case study ("Pinterest meets Tinder" for your own wardrobe).

**Try it:** https://inbarliat4-stack.github.io/matchme/

## What works

- **Upload** – take a photo or pick one from the gallery, rotate, crop, remove a plain backdrop, then tag the item (category, colour, season, occasion).
- **Closet** – wardrobe by category with filters by season, occasion and colour. Tap for details, double tap to start an outfit.
- **Match outfit** – pick pieces row by row (accessories, jackets, upper body, lower body, dresses, shoes) and save the look.
- **Match | Me stylist** – choose one item and get five complete outfits from your closet, plus pieces to add to a wish list.
- **Outfits** – pin board of saved looks, filter by occasion or planned.
- **Calendar** – plan outfits by day, see most-worn and forgotten items, and build trip packing lists.

The stylist is a rule-based stand-in for the AI model: it matches colour families, prints, season and occasion. Everything is stored in the browser (localStorage); nothing is sent anywhere.

## Run locally

```
node serve.mjs   # http://localhost:5191
```

Clothing photos are cut from the UI-kit board of the original design.
