# GAROA

**A city to undo.** SimCity in reverse: the city comes finished, hot and flooding, and you win by taking things away.

**[Play](https://saulofilho.github.io/GAROA/?lang=en)** · in the browser, nothing to install · [README em português](README.md)

*Garoa* is the soft drizzle São Paulo used to be known for. At the start of the game it only storms.

| Year 1 | Year 17 |
| --- | --- |
| ![The city at the start: almost all gray, green in one corner only, and a straight brown river](img/antes.webp) | ![The same city later: three open rivers, gardens, red bus lanes and converted buildings in yellow](img/depois.webp) |

The city is invented, inspired by São Paulo, and built entirely from Portuguese paving stone seen from above. It has nine regions and 1,753 families.

## How to play

![The game screen: the map fills everything, with the works on the left, the four numbers on top and the City window open](img/tela.jpg)

The map fills the whole screen. **City**, **Animals**, **Bonus** and **Menu**, at the top right, open windows you can drag. The screen is dark; light mode is in the Menu.

A game lasts 20 years. In the dry season you have works to spend. Then you make it rain and just watch: water runs down the terrain, backs up in the pipe, takes the street, and people climb onto their roofs.

![Rain: the brown flood runs along the avenue, on top of the buried stream](img/chuva.webp)

| work | what it does |
| --- | --- |
| Break up | removes asphalt; rain soaks into the ground again |
| Open river | takes a piece of the stream out of its pipe |
| Plant | a sapling; full shade takes 8 years |
| Demolish | warehouses, garages, empty buildings and the Viaduct. Never a home with people in it |
| Convert | an empty building becomes rent-protected housing |
| Haul rubble | what you demolish clogs the pipe until someone takes it away |
| Bus lane and Tram | get people out of cars before you take the road away |

**The garoa comes** when, in the same year, at most 5 homes flood, at most 53 families are gone, the daily trip is shorter than 2h48 and no region is above 43.5°C. A better neighborhood costs more, so you can end the floods and drive everyone out. That is one of the eight endings.

Along the way there is an election every 4 years, eight proposals from people who want a new lane or a new tower, and seven animals that only come back when the map allows it.

| Hold **space**: the buried rivers | Hold **Q**: the heat |
| --- | --- |
| ![Three piped streams and the big river's old, winding bed](img/chao.webp) | ![Heat map: blue in the rich districts and the lake, orange and red elsewhere](img/calor.webp) |

## Bonuses

Under the **Bonus** button, at the top right. One disaster a year, if you want it: alien invasion, hurricane, earthquake, hailstorm, rat infestation and cockroach attack. Nobody loses their home. They cost support and show up in the final tally.

![A purple flying saucer takes an empty building with a beam of light](img/alien.webp)

## Keys

| key | does |
| --- | --- |
| click or drag | applies the work |
| 1 to 8 | picks the work |
| C / Z | makes it rain / undoes |
| M | whole city or close up |
| F | full screen |
| hold space, A, T, Q | ground, rent, traffic, heat |
| scroll, arrows, right button | moves around the map |
| H | the hand, to drag the map; on a phone, use two fingers |
| Esc | closes the window |

The tutorial has eight steps and takes place in the real city. The game is in Portuguese and English. Your game is saved in your browser only.

## Inside

Plain JavaScript, no dependencies and no build step. The rules live in `docs/js/sim`, apart from the screen, and the tests play whole games with them. All sound is synthesized live: the music is dark ambient and brightens as the city gets better.

```bash
python3 -m http.server 9643 --directory docs
```

```bash
node tools/teste.mjs
```

```bash
node tools/teste-idioma.mjs
```

The first command serves the game at `localhost:9643`. The second has 15 bots play up to 20 years, and checks that three different strategies win and that a single idea is never enough. The third checks that every sentence has an English version.

The rain, heat and rent numbers were tuned for the game. They are not measurements of São Paulo.

## Font

IBM Plex Sans, by IBM, under the [SIL Open Font License 1.1](docs/moodboard/fonts/OFL.txt).
