# Koi Valley — Xavier Wong's portfolio

An explorable isometric island that holds my portfolio. A mountain with a waterfall, a koi pond, autumn trees, a small runway and a few wandering foxes float in the sky, and each landmark opens a part of the site. Five side pages hang off the island: The Pond, The Forest, The Swing, The Mind and The Waterfall.

**Live:** [xavierwongzh.vercel.app](https://xavierwongzh.vercel.app/) · **The Pond:** [/pond](https://xavierwongzh.vercel.app/pond) · **The Forest:** [/forest](https://xavierwongzh.vercel.app/forest) · **The Swing:** [/swing](https://xavierwongzh.vercel.app/swing) · **The Mind:** [/mind](https://xavierwongzh.vercel.app/mind) · **The Waterfall:** [/waterfall](https://xavierwongzh.vercel.app/waterfall) · **Classic site:** [/old](https://xavierwongzh.vercel.app/old)

![Koi Valley on an autumn afternoon](docs/koi-valley.jpg)

## What's on the island

| Landmark | Opens |
| --- | --- |
| The cabin | About |
| The pavilion | Experience |
| The torii on the mountain | Education |
| The lantern | Contact |
| The koi pond | Projects (every koi is a project) |
| The little pond down the slope from my desk | [The Pond](#the-pond), a side page |
| The thick grove in the wood on the right | [The Forest](#the-forest), a side page |
| The rope swing on the big maple by the pond | [The Swing](#the-swing), a side page |
| Me, at the desk behind the mountain | [The Mind](#the-mind), a side page |
| The waterfall on the mountain | [The Waterfall](#the-waterfall), a side page |

Tap a landmark or a koi and the island zooms in close on it (a little closer still on a phone) and opens its card. Each side page has a label over its spot on the island, and tapping the spot or the label takes you there. On a phone the card slides up from the bottom: swipe down to close it, and on a project page swipe right to go back to the list. Tap the mountain or empty ground to zoom back out.

Project pages have banners, features and outcomes, and some carry more: the DUBY capstone has a click-to-play video and its conference poster. The About and Contact cards link to my resume (PDF).

There are some small things to find as well. The plane on runway 03 takes off when you tap it, the foxes hop when you poke them, tapping the water feeds the koi, and I'm coding at a desk behind the mountain. After dark the animals curl up and sleep, and a tap wakes a fox.

## It follows the visitor's real world

- **Time of day:** the sky, sun, moon and lights follow the visitor's local clock. It's bright at midday, warm at golden hour and lit by lanterns and fireflies at night. The sky is a four-colour gradient that moves through the twilight colours too: deep indigo at astronomical dawn, the blue hour, a pink first light, a blue-violet top over a warm horizon at sunset and dusk violet before midnight blue. The Pond, The Forest and The Swing read the same sky, so all four places change colour together. The "Scrub the day" slider is endless: drag past either end and the day keeps rolling. About 50 seconds after you let go, it eases back to the live time.
- **Seasons:** the season comes from the visitor's month and hemisphere, so a visitor in Sydney in October sees spring while Singapore and London see autumn. The Season buttons switch it by hand, and `?season=winter` (or `spring`, `summer`, `autumn`) in the URL sets it directly.
- **Weather:** spring brings rain that rings the pond. In winter the pond freezes, snow falls in spells and settles on the ice for a while before it fades.
- **Light:** the trees are clouds of small leaves shaded by the sun's position. Around sunrise and dusk the snowy peak blushes pink with alpenglow.
- **Views:** there are three views, isometric, perspective and top-down. Drag to turn the island, and pinch or scroll to zoom. To pan, use two fingers on a phone, or middle-drag or Shift+drag with a mouse. After you let go, the island waits 5 seconds and then eases back to its home angle.

## The Pond

![The Pond on an autumn afternoon](docs/the-pond.jpg)

[The Pond](https://xavierwongzh.vercel.app/pond) is a fun side page: a pond seen from above, with every creature drawn in shaded ASCII characters. A whale shark, two hammerheads, a stingray, a manta, a sea turtle, a pod of dolphins, jellyfish that glow softly at night and schools of golden sardines swim between lotus pads. Tap the water to make a ripple, or tap a creature to see its name.

Plants grow in four layers with the creatures swimming in between: waterweed on the bottom, lily pads on the surface, ferns, irises and vines leaning in from the bank, and maple branches overhead. They sway, shade what lies under them, and swing when you tap them. They follow the seasons too, down to bare branches with snow on them in winter.

It shares Koi Valley's clock, sky and seasons. The "Scrub the day" slider works the same way and drifts back to the live time after you let go, and at dawn and dusk the water picks up the island's pink and orange. The title sits at the bottom left and the way back and the clock at the bottom right, in the same places on every side page; press the clock to open the scrubber and the season buttons. In winter the pond is iced over and a tap cracks it (the crack heals), autumn drops maple leaves and spring brings rain. Entering from the island carries over a hand-picked season or a scrubbed hour (`/pond?season=winter&hour=21`), so both places look the same; otherwise the URL is just `/pond`. `/aquarium` redirects here.

## The Forest

![The Forest on a summer morning](docs/the-forest.jpg)

[The Forest](https://xavierwongzh.vercel.app/forest) is a dark wood beside still water, seen from the side, five layers of trees deep. Stay a while and animals come out one by one and wander between the trunks, in and out of the picture: a stag, does and fawns, a tiger, a bear, a wolf, a boar, foxes, tanuki, cranes, squirrels, rabbits, and an owl up on a branch. In spring and summer they are made of flowers, in autumn of fallen leaves, and in winter of strokes of light. The water shows the whole wood upside down. Boughs, ferns and hanging vines close to the viewer slide past faster than the trees behind them, which gives the wood its depth.

Each animal changes the place as it walks. The stag brings a meadow up behind it, trees it brushes past break into blossom, and when it stops a wave runs along the bank and butterflies rise. The tiger's tread sends out rings of light and embers, the fox leaves foxfire, the wolf walks in mist, the bear shakes leaves down and leaves mushrooms in its prints, ferns uncurl behind the boar, the tanuki sets leaves whirling, and lotus opens beside the crane. In winter all of it turns to frost and light. Tap an animal and it scatters, shows its name, then gathers itself again. Tap the ground to grow flowers, or the water for a ring.

The wood is deep green in spring and summer, with pink blossom among the leaves in spring; red and gold over dry grass in autumn; and under snow in winter, with the water frozen. It has the same clock, scrubber and seasons as The Pond, and you get there from the thick grove on the right of the island.

## The Swing

![The Swing on an autumn afternoon](docs/the-swing.jpg)

[The Swing](https://xavierwongzh.vercel.app/swing) is a rope swing hanging from a big tree by a lake, with hills across the water. The whole scene is painted one pixel per cell and shown as a screen of small round coloured dots. Grab the seat and pull it, or tap beside it to push; quick pushes in the same direction add up until it loops right over the branch. Tap the water for a ring and a few sparkles.

The tree has long hanging strands that sway, and its shadows are worked out from the actual canopy, strands, trunk and swing, so they move with the tree and fade out near sunrise and sunset. The lake reflects the whole tree. Plants stand at three distances to give the view depth: vines hang from the branch and climb the trunk (pink blossom in spring, green ivy in summer, orange leaves in autumn, bare stems in winter), ferns and reeds grow along the bank, and big dark ferns and vines close to you frame the edges and shift slightly with the mouse. Every so often a gust of wind sways the strands and swing and lifts the leaves. Small visitors turn up too: a bird lands on the swing seat by day and rides it until something startles it, a duck and her ducklings paddle past on spring and summer days, a humpback whale now and then slaps its tail or breaches out on the lake, and after dark (except in winter) paper lanterns drift across the water; tap the water at night to set one afloat.

The seasons change the tree and the ground: pink blossom and fallen petals in spring, fireflies on summer nights, maple leaves falling and piling up on the grass in autumn. In winter the branches are bare, the lake freezes (a tap cracks the ice, and it heals), snow falls and footprints wander off from the swing. The clock, scrubber and seasons are the same as on the other side pages. On the island, tap the swing on the big maple at the front of the pond to come here; it carries over a hand-picked season or a scrubbed hour like The Pond does.

## The Mind

![The Mind at two in the afternoon](docs/the-mind.jpg)

[The Mind](https://xavierwongzh.vercel.app/mind), the Tree of Wonders, is what goes on in my head, shown like an art installation: a massive tree grown like a neuron, glowing in every colour on black, and a small figure of me looking up at it. It is made only of thin lines, all the same width, about 9,000 of them on a desktop and 4,600 on a phone. Each one runs unbroken from a root through the trunk to its own tip in the crown.

Slow lights travel along a few of the lines, and now and then one shoots past. Click or tap the tree to send fast ones racing to the tips. Every so often a light lets go of the crown and lands on the floor around me in a ring, and four glassy jellyfish drift up past the trunk. Far behind it all the Milky Way rises from the horizon beside me, with a shooting star once in a while.

The colours follow the visitor's clock: vivid at eight in the morning, paler by the hour until they are pastel at two, vivid again by five, warm around sunset, every colour in the evening, blue and violet in the small hours and soft at dawn. Press the clock at the bottom right to open "Scrub the day", which drifts back to the live time like the other pages. There are no seasons here. On the island, tap the label over my head at the desk behind the mountain to come here; a scrubbed hour comes along.

## The Waterfall

![The Waterfall on an autumn night](docs/the-waterfall.jpg)

[The Waterfall](https://xavierwongzh.vercel.app/waterfall) is a wide fall of light between two overgrown cliffs, made entirely of small glowing dots and streaks. Move the mouse over it, or hold a finger on it, and the water parts around your hand, right up through the top edge. Koi swim in the pool below, and now and then one tries to climb. Most tire and drop back, a few make it over the top, and a hand that brushes a climbing koi knocks it down.

The cliffs change with the season: pink blossom and wisteria in spring; deep green with blue and white hydrangeas in summer, and fireflies after dark; red, orange and gold in autumn, with maple leaves falling and floating on the pool.

In winter everything stops. The falls and the pool are ice, icicles hang from the cliffs and the koi are frozen in place. Tap the falls to break the ice: every hole comes out different, some go right through to a hollow behind, and the pieces pile up on the pool. Tap an icicle on the cliffs and it drops and cracks the ice below. The breaks stay for the day, even if you reload. Switch to another season and the ice splits into slabs that fall into the pool, with the water already running behind them; the next winter starts whole.

The colours follow the visitor's clock, from turquoise by day through gold and violet at sunset to blue at night. The clock, scrubber and season buttons are the same as on the other side pages. On the island, tap the waterfall or its label to come here; it carries over a hand-picked season or a scrubbed hour.

## Running it locally

You need Node.js 18.17 or newer.

```bash
git clone https://github.com/xavierwongzh/website.git
cd website
npm install
npm run dev        # http://localhost:3000
```

`npm run build` makes a production build, `npm start` serves it and `npm run lint` runs ESLint. Every push to a branch gets a Vercel preview, and merging to `main` deploys the live site.

## How it's built

The site is a Next.js 15 (App Router) app. Koi Valley, the five side pages and the classic site are kept apart with route groups, so each one has its own root layout and styles.

```
app/
├── (koi)/                 # "/" — Koi Valley
│   ├── layout.tsx         # fonts, metadata, Vercel Analytics
│   ├── page.tsx           # renders the shell, the hidden text version and JSON-LD, and loads the scene script
│   ├── markup.ts          # static HTML shell (name, time panel, drawer)
│   └── koi.css            # all Koi Valley styles
├── (aquarium)/            # "/pond" — The Pond
│   ├── layout.tsx         # fonts, metadata, Vercel Analytics
│   ├── pond/page.tsx      # canvas, title and the time and season panel
│   └── aquarium.css
├── (forest)/              # "/forest" — The Forest (layout, forest/page.tsx, forest.css)
├── (swing)/               # "/swing" — The Swing (layout, swing/page.tsx, swing.css)
├── (mind)/                # "/mind" — The Mind (layout, mind/page.tsx, mind.css)
├── (waterfall)/           # "/waterfall" — The Waterfall (layout, waterfall/page.tsx, waterfall.css)
├── (classic)/             # "/old" — the previous site, unchanged
│   ├── layout.tsx
│   ├── globals.css        # Tailwind
│   └── old/page.tsx
├── icon.svg, apple-icon.png   # koi tab icon
└── robots.ts, sitemap.ts
public/
├── koi-valley/
│   ├── koi.js             # the whole scene: terrain, sky, koi, foxes, plane, panels and their content
│   ├── banners/           # project banner images
│   ├── posters/           # the DUBY capstone poster and its thumbnail
│   └── Xavier-Wong-Resume.pdf
├── aquarium/aquarium.js   # the whole Pond: creatures, water, seasons and the day scrubber
├── forest/forest.js       # the whole Forest: layered wood, spirits, motes and flowers
├── swing/swing.js         # the whole Swing: tree, swing, lake, visitors, painted into dots
├── mind/mind.js           # the whole Mind: tree, figure, jellyfish and clock (still.jpg stands in without WebGL2)
├── waterfall/waterfall.js # the whole Waterfall: water, cliffs, koi, ice and clock (still.jpg stands in without WebGL2)
├── og.jpg                 # share image for link previews
└── pond-og.jpg, forest-og.jpg, swing-og.jpg, mind-og.jpg, waterfall-og.jpg  # share images for the side pages (keep each under 600 KB, or WhatsApp drops it)
lib/
├── koiContent.ts          # lifts the card text out of koi.js at build time
└── siteMetadata.ts        # site URL, title and description
components/SideFrame.tsx   # the title and clock of The Pond, The Forest and The Swing (+ side-frame.css)
components/, hooks/        # the rest: classic site only
next.config.ts             # /aquarium → /pond redirect
```

The island is drawn on a single WebGL2 `<canvas>` with plain JavaScript and no 3D library. Terrain, trees and buildings are meshes built once per season; leaves, grass and mist are instanced; shadows, contact shading and the pond's mirror image are kept until the light or the view changes. A slow graphics chip gets fewer pixels automatically. Browsers without WebGL2 get the older painter, which draws the same heightfield back to front on a 2D canvas (`?gl=0` shows it, `?fps=1` shows a frame meter). All the panel content (About, Experience, Education, Contact and the project detail pages) lives at the top of `public/koi-valley/koi.js`, so that's the place to edit text, add a project or swap a banner.

The cards only appear when someone taps a landmark, so at build time `lib/koiContent.ts` reads the same `PROJECTS` and `PLACES` out of `koi.js` and renders them as visually hidden HTML on the page, with JSON-LD for search engines. Screen readers and search engines get the full text without a second copy to keep in sync.

The side pages work the same way, each one a single plain-JavaScript program on one canvas:

- `public/aquarium/aquarium.js` samples each creature's shape and lighting per character cell and picks a glyph by brightness.
- `public/forest/forest.js` draws the wood as five masked layers recoloured for the hour, and builds each spirit from capsules along its limbs that its glowing motes are pinned to.
- `public/swing/swing.js` paints the scene into a small canvas with one pixel per cell, then shows each pixel as a round dot. Shadows are found by looking from each patch of grass back toward the sun to see whether the tree is in the way. The ferns, ivy and reeds are cut-outs drawn once per season (how much of each dot a leaf covers, and its colour), then laid over the scene every frame, some behind the swing and some in front.
- `public/mind/mind.js` grows the tree once: points scattered through the crown join whichever branch costs the least new fibre, the way nerve cells wire themselves, and every line follows those routes back to a root. The lines sit in one texture that the WebGL2 shaders read, so all the movement happens on the graphics card. The tree is grown for the shape of the window, so it differs a little from screen to screen.
- `public/waterfall/waterfall.js` works out every drop on the graphics card (WebGL2 transform feedback): each falls down its own strand and is pushed around whatever stands in its way, a hand or a climbing koi. The cliffs, plants and pool are points placed once per season, and the other seasons are prepared a few milliseconds a frame, so switching doesn't hitch. Broken ice is kept in the visitor's own browser (`localStorage`) as where each tap landed and a number that grows the same hole again.

The Pond, The Forest and The Swing keep a copy of the island's sky keyframes, so if the `SKY` table in `koi.js` changes, change theirs to match.

## Contact

[xavierwongzh@gmail.com](mailto:xavierwongzh@gmail.com) · [LinkedIn](https://www.linkedin.com/in/xavierwongzh) · [GitHub](https://github.com/xavierwongzh)

© Xavier Wong
