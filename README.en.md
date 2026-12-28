# GAROA

**A city to undo.** SimCity in reverse: the city comes finished, hot and flooding, and you win by taking things away.

**[Play](https://saulofilho.github.io/GAROA/?lang=en)** · in the browser, nothing to install · [README em português](README.md)

*Garoa* is the soft drizzle São Paulo used to be known for. At the start of the game it only storms.

![The title screen in pixel art: a drizzly night, neon signs reflected on wet asphalt, a Beetle, the moon behind the buildings and the green sign with the menu beside an open stream](img/abertura.webp)

| Year 1 | Year 15 |
| --- | --- |
| ![The city at the start: almost all gray, green in one corner only, and a straight brown river](img/antes.webp) | ![The same city later: six open rivers, gardens, red bus lanes and converted buildings in yellow](img/depois.webp) |

The city is invented, inspired by São Paulo, and built from Portuguese paving stone seen from above, or in whichever map style you pick. It has twelve regions and 2,382 families, from the Airport to the Landfill.

## How to play

![The game screen: the map fills everything, with the works on the left, the four numbers on top and the Election window open](img/tela.jpg)

The map fills the whole screen. **City**, **Animals**, **Election**, **Trains**, **Bonus** and **Menu**, at the top right, open windows you can drag. The screen is dark; light mode is in the Menu.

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

**The garoa comes** when, in the same year, at most 5 homes flood, at most 71 families are gone, the daily trip is shorter than 2h57 and no region is above 43.5°C. A better neighborhood costs more, so you can end the floods and drive everyone out. That is one of the eight endings.

Along the way there are eight proposals from people who want a new lane or a new tower, and nine animals and insects that only come back when the map allows it.

## Election

You start by picking a party. **Free Ground**, led by Auntie Flood, plays by the usual rules. **Concrete Now**, led by Doctor Mixer, gives you 25 more works a year but charges a lot for refusing a proposal.

Every 4 years the campaign opens: three rallies, one promise on TV and the vote count, region by region. A campaign helps if you are close, and does not save a bad government. A broken promise costs support.

| Hold **space**: the buried rivers | Hold **Q**: the heat |
| --- | --- |
| ![Six piped streams and the big river's old, winding bed](img/chao.webp) | ![Heat map: blue in the rich districts and the lake, orange and red elsewhere](img/calor.webp) |

## Train and metro

The city already has a train line and a metro line, and nobody has overhauled either in years. The longer you wait, the worse the failure: first a breakdown, then a fire, then a derailment. Nobody gets hurt, but everyone's trip takes longer and you lose support until you repair it. An overhaul costs 5 works; a repair costs 6 to 22.

![Left, a burning carriage with two fire trucks; right, three carriages off the track and a crane](img/trens.webp)

## Bonuses

The **Bonus** button, at the top right, opens the Undesirables Agency: Mrs. Crusty (cockroaches), Tony Ratso (rats), Inspector Zorb (aliens), Joe Sparks (rail breakdowns), a hurricane, an earthquake and hail. Pick one a year, send it and click the map. The idea of hiring undesirables comes from the game *Constructor* (1997); the characters are our own. Nobody loses their home. They cost support and show up in the final tally.

![Pixel art portraits of six undesirables and the nine animals and insects](img/personagens.webp)

![Mrs. Crusty comes out of the piped stream, surrounded by cockroaches, in the middle of the avenue](img/barata.webp)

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

The first command serves the game at `localhost:9643`. The second has 18 bots play up to 20 years, and checks that three different strategies win and that a single idea is never enough. The third checks that every sentence has an English version.

The rain, heat and rent numbers were tuned for the game. They are not measurements of São Paulo.

## Map styles

![The sign with five maps to choose from: Pavement, Floppy, Chart, Oil lamp and Street atlas](img/mapas.webp)

Choose under **Map style**, on the title screen or in the **Menu** during a game. The game is the same; only the drawing changes.

| map | what it looks like |
| --- | --- |
| Pavement (Calçada) | Portuguese paving stone, seen from above |
| Floppy (Disquete) | 16 colours, in the spirit of the city games of 1989, with tiles drawn here |
| Chart (Carta) | an old paper map, with buildings in elevation |
| Oil lamp (Candeia) | night; the only lights are where people live |
| Street atlas (Guia de ruas) | the paper street guide that lived in the glove box |

The [map study](https://saulofilho.github.io/GAROA/estudo/) (in Portuguese) shows the same city, in year 1 and year 15, in all five looks, side by side. Carta and Candeia start from two works by MEK lab, [CarDOSgraphy](https://lab.mektxt.com/cardosgraphy/) and [Taperlight](https://lab.mektxt.com/taperlight/), with all artwork drawn here.

![The city in four of the looks: paving stone, paper map, night with lit windows and street guide](img/estudo.webp)

## Font

IBM Plex Sans, by IBM, under the [SIL Open Font License 1.1](docs/moodboard/fonts/OFL.txt).
