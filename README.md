# Now Is Soft

A small harbour town where "now" is a soft sheet lying over everything, and you can press on it.

![Night rolling out over the town as a ring, in the middle of the day](images/ring-of-night.jpg)

Hold your finger on the sunny harbour and it gets later there. A pool of night opens, ringed by sunsets, with lit windows, street lamps and sometimes fireworks inside. Let go, and the night rolls out over the whole town.

## Try it

Download [`Now Is Soft.html`](Now%20Is%20Soft.html) (the download button is at the top right of that page) and open it in Chrome, Edge or Firefox. It is one file, works offline, loads nothing and sends nothing. It needs WebGL 2 and likes a real graphics card; on a slower one it lowers its own resolution.

- **Hold** anywhere: later there, up to twelve hours. Move while holding and the other hour follows you.
- **Let go**: the hour rolls out as a ring.
- **Shift and hold**: earlier instead. **Mouse wheel while holding**: how much.
- **The line at the bottom**: the time of day everywhere else.
- **Right-drag** to look around, **wheel** to come closer. On a phone, two fingers.
- **M** sound, **H** hide the text, **F** full screen, **Space** stop the day, **arrow keys** a quarter of an hour.

There is a story in it. Two people use the same harbour wall, twelve hours apart.

> **Flashing:** letting go again and again sends bands of light and dark over the picture, and there are fireworks. Take care if that affects you.

![The town at night, with fireworks and the lighthouse beam](images/night.jpg)

## How it works

- **Every pixel looks up its own hour** and is lit by the sun or moon of that hour, with shadows to match. The sunsets around the night are not painted on; they are the places where it is just then evening.
- **Everyone's day is written down as a line through time.** People, trams and boats are drawn wherever the sheet crosses their line. If it crosses more than once, they are there more than once. Nobody is copied on purpose.
- **A slope in time stretches whatever moves across it**, so walkers and trams shear near the edge.
- **The sheet itself** is a small simulated membrane, with the rings laid on top.
- The bells ring wherever the hour passes over them.

## The source

Plain JavaScript and WebGL 2, no libraries.

- `src/world.js`: the town and everybody's day
- `src/shaders.js`: light, water, sky
- `src/main.js`: the sheet, sound and controls
- `src/build.js`: `node src/build.js` joins them into the one page
- `src/film.js`: films the page frame by frame

By feverdreamy, made with Claude. [MIT licence](LICENSE).
