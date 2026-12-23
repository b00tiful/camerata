# <img src="docs/logo.svg" width="34" alt=""> Camerata 1.0.0

**English** · [Русский](README.ru.md) · [Français](README.fr.md)

A pixel-art map of your AI agent team in Orca. While agents work, the forge burns, the cook makes dinner and the librarian sorts books. If an agent needs an answer, click the bell and the camera takes you there.

[Demo without installing](camerata.html) · [Inside Orca](#inside-orca) · [Web and separate window](#web-and-separate-window) · [Changelog](CHANGELOG.md) · [Author @b00tiful](https://github.com/b00tiful)

![A swinging pendulum, a fire in the hearth and the command table](docs/hall.gif)

## How to open it

| Where | First step | What you get |
| --- | --- | --- |
| A browser without Orca | Download and open [camerata.html](camerata.html) | Ready-made teams and your own demo projects, offline |
| The Orca side panel | `orca plugin install b00tiful/camerata-orca`, then pick the star ([details](#inside-orca)) | Agents of the active project and all its branches |
| An Orca tab | Open [room.camerata](room.camerata) after installing | A large map next to your code |
| A browser with Orca | `python3 launch.py --web` | Statuses and tasks from local Orca |
| A window on a second monitor | `python3 launch.py --window` | A separate Chromium, Chrome or Edge window |
| [GTK on Linux](#linux-window) | `./launch.py` | Live team, speech, terminal view, narrow mode |

The interface speaks English, Russian and French. On GitHub, get the HTML file with **Download raw file**. To start it with Python, unpack the whole project.

![The great hall and the list of agents](preview.png)

## A world in motion

| Lab | Riverbank |
| --- | --- |
| ![Robot arms assemble parts, a rover runs along a rail, a drone scans the floor](docs/lab.gif) | ![Current in the river, lights and birds on the water](docs/river.gif) |

| Vesper | Forest edge |
| --- | --- |
| ![A gothic city, a rose window and lanterns](docs/vesper.gif) | ![Lynxes in a forest clearing](docs/animals.gif) |

Waiters drive up to heroes and townsfolk, offer tea or coffee, and return to their station when the charge runs low.

![Waiters at the charging station and a bin robot by the command table](docs/robots.gif)

In the library a hero lingers by a shelf, picks a book and sits down at a table. The recording shows a single visitor so you can follow the whole way.

![A reader, from choosing a book to turning pages](docs/books.gif)

[The whole map](world.png) · [A walk through all four places, 51 seconds, no sound](camerata.mp4)

## Try it

Open `camerata.html` in a browser. If you have the source archive, open `plugin/panel/index.html` after unpacking. All resources are local and no network is needed. To build the standalone file, run `node scripts/pack.cjs`.

The “?” button next to the zoom shows and hides hints under the map. They are hidden on the first start. Page arrows for a large team are right on the map.

1. Pick “Caravel”, “Meridian”, “Archive” or your own project with “＋ New project”. “Caravel” and “Meridian” have 10 agents each, “Archive” has 20. Demo teams saved earlier under these names get the missing Orchestrator, Advisor, cook and librarian. Your changes stay.
2. Drag the map with the left mouse button or a finger. The wheel zooms around the pointer. A click on the percentage at the bottom shows the whole map. The crosshair returns to the centre of the hall. When the map has focus, the arrow keys, plus, minus and Home work.
3. Go to the forge, library, observatory or garden with the list at the top left. It also has the kitchen, the star archive, the forest edge, the east meadow and the riverbank. You can click or drag the minimap too. The guild, Vesper, the dungeon and the lab are available in any project.
4. Click “Need input” and pick a task row. The camera finds the agent, even on another page. Click again to clear the filter. To give the map more room, hide the dashboard with the button in the top right corner of the map.
5. Click a hero or the pencil next to a task. In the demo you can change the status, task text, role, model, craft, name, clothes and familiar. “Random” puts together a new look. Press “Save”.
6. Set two characters to a finished turn and wait a few seconds. They go for a rest and exchange a letter. It is a decorative scene and sends no messages to Orca.

### Language

The EN / RU / FR switch in the top bar changes the language at once, without a reload or a network request. The choice is saved. The interface, the characters and the demo examples are translated. Workspace names, tasks and messages from Orca, and the names and texts you typed stay as they are. English is the default. The main font, [Alegreya Sans](plugin/panel/Alegreya-LICENSE.txt), is built in.

### Frame rate

The top bar offers 48, 24, 12 and 6 frames per second and “Still”. The default is 24. At 48 the motion is smoother but the processor works harder. If your system asks for reduced motion, the first start uses “Still”: characters move to new places at once, with no speech or scenes. A lower rate means less load. Animation stops when the tab is hidden or the window is minimised.

### Load

Version 1.0.0 measured in WebKitGTK with a 1440 × 960 window and software rendering. The table shows the load of the whole process tree of the test window, where 100% is one logical core. Memory is PSS, including a share of common libraries. The built-in panel and hardware acceleration give other results.

| View | Target, fps | Measured, fps | CPU | Memory, MiB |
| --- | ---: | ---: | ---: | ---: |
| Hall, 10 heroes | 12 | 11.9 | 57.6% | 355 |
| Hall, 10 heroes | 24 | 23.5 | 67.7% | 409 |
| Hall, 10 heroes | 48 | 45.7 | 95.3% | 432 |
| Whole map, 20 heroes | 24 | 23.5 | 65.8% | 441 |
| Whole map, 20 heroes | 6 | 6.0 | 16.2% | 431 |
| Whole map, 20 heroes | Still | 0 | 0.8% | 412 |

Each mode was measured for 3.5 seconds after a short warm-up, the whole map 5 seconds after zooming out. While the panorama opens, the first seconds cost more. Other programs were running during the measurement, so an idle computer shows lower numbers. Repeat it with `/usr/bin/python3 -B scripts/benchmark.py`. During heavy renders the easiest relief is 6 frames or “Still”.

### Beyond the hall

Click the zoom percentage to see the whole panorama. As you zoom out, the fog opens another 400 pixels above and below. Drag the map past its edge or pick one of the last two places in the list. The guild has mountains and river islands, the dungeon has crystal vaults and a lake, and the lab has upper stations and distant platforms. The zoom range depends on the window size. The landscape continues sideways too, so a wide or tall window has no empty margins. The crosshair button returns the camera to the hall.

An automatic lighthouse stands on the southern island. Clockwork turns the lamp in the guild, a floating crystal with three coloured beams lights the dungeon, and the lab has a mast with a narrow searchlight. At night and in rain the beams are brighter. When somebody is waiting for your answer, the lighthouse turns faster and one beam becomes amber.

[Whole view](panorama.png) · [Mountains](north.png) · [Islands](south.png) · [Vaults](cave.png) · [Platforms](lab.png)

### Weather and light

The list with a sun, a cloud and a moon at the top left changes the light of the whole map.

| Mode | What changes |
| --- | --- |
| Dawn | Sky and water brighten, night lights go out |
| Clear day | Bright light and cool shadows |
| Golden Hour | Warm rays through the moon gate and soft shadows, sunset in the guild |
| Rain by the Fire | Rain outside and behind the windows, wet paths, bright hearths indoors |
| Lantern Night | Dark sky, lanterns, fireflies and lights on the river |

In “Auto” a day takes 30 minutes of animation. The cycle starts with the golden hour, then come night, dawn and a clear day. Light changes gradually over two minutes. Sometimes it rains during the day, with a one-minute transition. Pick any mode to keep its light. “Still” and hiding the window stop the clock. The setting is saved for each project.

### Sound

The speaker button on the map turns on the sounds of the world: wind, rain, crackling fire and quiet notes. Sound is generated on your computer, without audio files or a network. It is off by default and has to be turned on again after each start. It pauses when the tab is hidden or the window is minimised. If the window does not support sound, a hint says so.

## Life on the map

### The leading pair

Two seats at the central table are meant for agents of your team. In the demo they are Astrid and Elio. In live mode connected agents sit there.

- The **Orchestrator** hands out assignments.
- The **Advisor** compares options.

When an agent starts working or gets a new task, a courier flies to it from the table. After the turn ends, the courier returns with a report and a seal lights up on the edge of the platform. This shows status changes of the visible agents. In the demo couriers fly on a schedule. With a single agent in the team, the second seat stays empty. See below for how to set roles by hand.

From time to time one of them gets up and walks to the board, sometimes both. One writes, the other listens, then they return to work or spin the globe. The table differs in each place: wooden with a scroll in the guild, with crystals in the dungeon, with instruments in the lab. When somebody is waiting for your answer, a bell glows on the table.

In live mode Camerata picks the leading pair itself. Roles from Orca and tags come first, then links between agents, then the order of terminals. The choice is remembered for each project and survives switching. If the Orchestrator is closed, another agent stands in. A reviewer is the last to take a seat. When the Orchestrator comes back, it gets its seat again.

A map of the five zones lies on the table. The colour of a zone shows whether agents there are waiting, working or resting. Point at it to read the number, or click to go there. A click on the bell leads to an agent that is waiting for you, the next click to the next one.

### Who is waiting beyond the edge

If a waiting agent is off the screen, a marker with its portrait and an arrow appears on the edge of the map. For an agent on another page the marker stands at the bottom and shows the page number. Markers close to each other merge, and the shared one shows how many more there are. The camera moves only after a click.

### Branch colours

With more than one branch in a room, each gets a pennant: 15 combinations of colour and shape, and `main`, `master` and `trunk` are always gold. The pennant shows behind the hero's shoulder and next to the branch name in the list. A colour stays with its branch, and the settings keep only a hash of the branch name. The label button on the map hides pennants too.

### Task trail

“Task trail” in the dashboard leads the camera along linked assignments. The route starts at the Orchestrator, or at the selected agent if it has links, visits the workers and returns. The tour stops at an agent that is waiting for you. “Next” goes on and the cross ends the walk. Without links it says that there are no linked tasks.

### Quiet room

“Quiet room” keeps one zone bright, dims the rest and lowers the sound. Agents that need your answer stay visible outside it. Press it again for the normal view.

### Team board

The board to the left of the command table shows only real data of the open room. Each time a leader walks up to it, a new page appears.

- **Assignments.** Threads from the Orchestrator and the Advisor to those they gave work to. Sparks run along the threads to working agents.
- **Time.** How long each agent has been in its current status, the longest first.
- **Constellation.** A star for each agent. Those waiting for you twinkle.

Click the board to open it large. Cards are sorted into three columns: “Working”, “Need input” and “Resting”. Point at a card to follow its threads. A click closes the board and shows the agent on the map. The bottom tells who has been working and waiting longest, which models and branches are in use, and what happened last. If Orca reported no links, there are no threads.

Select an agent's row in the task list. Golden arcs join it with the agent that gave it the task and with those it gave work to. Their rows are marked with a stripe. Links come from Orca data. Without them there are no arcs.

### Trophy shelf

Click the shelf to the right of the command table or the cup in the team header. It opens the history of the last seven days. Click a name to find the agent on the map. The demos have ready examples. A live room counts only completions it has seen.

Camerata creates an object after a move from work to a finished turn without a sign of an error. Waiting does not count as working time. Further turns on the same task upgrade the trophy from bronze to silver and gold. Without a task id, a hash of the title within the session is used, so different assignments with the same title may merge. A closed panel does not see what happened in between.

Project settings keep hashes of the task and the hero, the craft, time, duration, number of turns and trophy level. Task and conversation texts are not stored. The shelf shows up to 20 objects, the history up to 160. If a hero is no longer in the list, its craft is shown instead of a name.

[Trophy history](trophies.png)

### Constellation and settlement

The constellation of the project is at the top of the trophy history. Each star is a finished task, and faint strings join the work of one hero and linked assignments. Click a star to open its card: whose trophy it is, when it was earned and which work is linked to it. A click on a step of the chain opens the next star, and a button leads to the hero. The trophy is marked in the list at the same time. At night the same constellation is in the sky above the northern mountains.

The settlement around the hall grows with the project. Lanterns light up in a clearing after the first finished task, pennants rise after the fifth, and a monument appears after the twelfth. The counter never goes down, even when old records leave the history. “Show on map” leads to the clearing.

### Kitchen and star archive

The kitchen is in the lower half of the forge, the star archive in the upper half of the library. Every place has them, each with its own look.

- The cook chops, fries over a flame and stirs soup.
- The librarian walks between the shelves, and books fly to the readers.
- Working heroes from the hall sometimes drop in to read or to taste a dish. Others go to the reading table, drink coffee on a sofa or write notes there. Their status and task do not change.
- The library below the archive is a maze of low shelves with dead ends, piles of books and reading tables. The archivist pushes a trolley and stays inside.

Each page of the map has at most one cook at the stove and one librarian in the archive. Other heroes with these crafts work elsewhere on the map.

### Agent archive

Click the round stained-glass window with a planet in the library, or the planet button above the team list. It opens an archive of every agent Camerata has seen in your projects.

- A card shows the portrait, name, project and branch, program, model, effort, and first and last appearance
- Search covers name, project, branch, model and effort, with filters by project and presence
- A name, craft and look stay with the agent, even when the team changes or the project is opened for the first time
- If a project did not answer, its agents show “No data”: they may still be working

Records are never deleted. Model and effort appear if the agent reported them or its session log is on this computer. The window and the web mode find them for agents with an open terminal, and the archive remembers them afterwards. History starts with the first run of this version, so earlier agents are not in it. While Camerata is closed, it does not see new agents. The Orca panel, the GTK window and the browser keep separate archives. Tasks, speech and session ids are not stored in the archive.

[Agent archive](directory.png)

### Townsfolk

Four inhabitants have nothing to do with agents. They are not in the task list or the counters, and each has its own business and its own look in every place.

| Inhabitant | What they do |
| --- | --- |
| Gardener | Waters beds and flowers, trims bushes, feeds animals, gathers the harvest and carries a basket to the kitchen |
| Lamplighter | Walks round and lights the lanterns, warms up by the fire |
| Fisher | Fishes, throws a fish to the otter, sits by the water |
| Keeper of the library | An elder with glasses on a chain. Writes at a desk, sorts books, hands them to readers, strokes the cat |

The keeper moves books on a trolley in the guild, leads them through the air with a staff in the dungeon, and uses a floating pallet in the lab. When the townsfolk meet, they stop for a chat. The order of their chores and pauses is different every time.

### Things in hand

Agents and townsfolk touch what stands near them. The set depends on the place, and every thing is really on the map.

- They hold a flask up to the light, try a sword, take a book from a shelf, turn an hourglass
- They spin the globe and the planet model, look through a telescope, draw on boards and easels
- They polish armour and statues, look into chests, touch runes and crystals, turn on holograms
- They throw a coin into the water, warm their hands by a fire, look after plants
- They call a bird from its house, stroke the cat and grazing animals

Paths go between objects, and nobody walks through walls or furniture. Animals walk on open grass only, so they never end up on umbrellas, stalls or roofs. Each time the way is a little different: a detour, a slower stretch, a stop and a look around. Those who meet step aside and sometimes wave.

### Forest and river

One wind blows through the whole world. Most of the time it is nearly still, then a gust crosses the map from left to right. Crowns lean while trunks stay in place, and grass, reeds and lanterns sway after them. Now and then leaves come off the branches you see. They spin, sometimes hang in the air, and land on the ground or the water. Every fifteen seconds larger leaves fall from the leafy crowns in the colour of their tree. They land at its foot, cast a shadow and hide behind everything that stands closer. In the golden hour rays and spots of sun come through the leaves.

At dusk and at night fireflies light up in turn over the river and the clearings. A single spark sometimes rises from the books in the archive and from dim crystals. In the view of the whole map crowns, grass and small leaves do not move, and in “Still” nothing does.

Swans and other water birds go around docks and boats, stop near them and keep a distance from each other. They swim under the middle bridge. Bookshelves in the archive reach the ceiling in two tiers, with reading tables below.

At night animals darken with the forest, and near lanterns and the campfire warm light falls on them. Boats travel along the river and the far water, sails fill with wind and shift over on a turn, and moored boats rock on the waves. A small signal fire burns on the southern island and grows warmer when somebody is waiting for your answer.

72 kinds of animals and fairy-tale creatures live in the clearings, the sky and the river. Families come out of the forest, play tag, feed and leave. Every place has its own: lynxes, cranes and leaflings in the guild, churchyard grims, bone stags, plague rats and gargoyles in Vesper, crystalbacks, spiders and drifting jellies in the dungeon, robodogs, holocats and clockwork hummingbirds in the lab. You meet them several times more often at home, and elsewhere they are rare guests. The weather changes the cast too.

### Field guide

Click the open book in the top right corner of the map. The guide has three parts: “Woods” with 33 kinds, “Sky” with 21 and “River” with 18. A hint under each name tells where or when to meet the creature. Pick a card, and the camera shows the guest with stars around it. It stays for 14 seconds, even in a place where it is not usually seen. In “Still” the guest stays until the next call, a switch to another project or the return of animation.

While the guide is open, the map animation pauses. Only the eight portraits of the open page are updated, four in a narrow panel, at most eight times a second. Status changes from Orca keep working.

[Team board](board.png) · [Forest in the golden hour](forest.png) · [Field guide](guide.png) · [Kitchen](kitchen.png) · [Star archive](library.png) · [Lantern night](night.png) · [Vesper](vesper.png)

### Scenes

- Heroes work in place for a long time. Usually they step away for a moment to a thing in their zone, and only rarely go to another room for a break. While a hero is out, its craft keeps moving at the workplace.
- Walking speed depends on reasoning effort. At `high`, `xhigh` and above a hero walks faster, and from `xhigh` it also looks around its zone more often. At `low` and `minimal` it takes its time. Those who rest or wait are the slowest.
- Every craft has its own place, with a floor and furniture in the style of the map.
- Two robot waiters share a shift. They drive up to heroes and townsfolk and offer a drink, which is taken or declined. Click a waiter to order tea for the selected hero.
- A third robot serves as a paper bin. It stands by the command table, opens its lid and catches crumpled sheets in the air. While it is charging, paper falls on the floor, and later it picks the paper up.
- The charge of the robots is real and runs down on the road. The station in the great hall charges them and makes drinks. If both waiters are flat, drinks have to wait. Robots never leave the buildings.
- The wrench button in the demo plays a failure. A hero spills a potion and the cleaning robot wipes the puddle. In the demo the scene sometimes repeats by itself. In live mode it starts only on a clear sign of an error in Orca data.
- The speech bubble button in the top bar shows and hides speech.

Eleven spots on the map react to a click. A pixel frame in the style of the place appears around them under the pointer.

| Spot | Where | What happens |
| --- | --- | --- |
| Trophy shelf | To the right of the command table | The history of tasks finished in a week |
| Zone map | Great hall, on the command table | The camera goes to the chosen zone |
| Bell | Great hall, on the command table | The camera finds who is waiting for you |
| Team board | Great hall, to the left of the command table | It opens large, and a leader walks up to it on the map |
| Moon gate | Great hall, behind the table of the leading pair | Each place has its own effect: wind brings in leaves in the guild, the stained glass lights up and ravens take off in Vesper, glowing moths scatter in the dungeon, carp of light swim out of a portal in the lab |
| Planet model | Observatory | The planets make a quick turn |
| Bellows | Forge. In the dungeon and the lab click the hearth itself | The fire flares up |
| Window with a planet | Library, above the stairs | The archive of all agents opens |
| Cat | Library, on a shelf | It stretches, and hearts appear above it |
| West clearing | Forest edge | Berries appear in the grass and animals come to eat |
| East clearing | The forest to the right of the observatory | Berries appear and the game of tag pauses for a while |

Rooms in the dungeon and the lab have other names but the same layout. In the view of the whole map these spots cannot be clicked, so zoom in on a room first. In “Still” a hint suggests turning animation on. The board opens in “Still” too. The other scenes are decorative, and none of them affects agents.

### Scenery

The world is drawn on Canvas, on a grid of 96 × 72 tiles of 16 pixels. All graphics are created by the project's code, without third-party images. The layout is shared, while walls, furniture, plants and surroundings differ in each place.

| Place | Different objects | Found only here | Placed on the map |
| --- | --- | --- | --- |
| Guild | 190 | 97 | 366 |
| Vesper | 188 | 98 | 353 |
| Dungeon | 159 | 133 | 359 |
| Lab | 172 | 146 | 360 |

The four places have 570 variants of objects in total, and some appear in several. “Found only here” means that no other place has this drawing. A variant is counted once and only if its drawing differs, so the dark colours of Vesper alone do not count. Walls, floors and string lights are not counted. Neither are animals, heroes and the lanterns that sway in the wind. You can check the first and last columns from the project folder.

```bash
node -e "eval(require('fs').readFileSync('plugin/panel/world.js','utf8'));for(const r of ['guild','vesper','cave','lab']){const i=HubWorld.inventory(r);console.log(r,i.count,i.placed)}"
```

The background is built once when the place changes. A change of weather only recalculates its light. In WebKit without video acceleration that took 72 to 94 ms, and building the background 0.3 to 0.6 s. The numbers depend on the computer. In “Auto” the light of the next phase is prepared ahead in small portions. During animation, characters, the crowns in view, animals, weather, effects and the minimap are updated.

Books, plans, letters and maps on the tables are symbolic. Data is shown by the team board and the trophy shelf. They never show the contents of project documents.

The picture is built in physical screen pixels, so heroes and animals stay sharp at any zoom and on high-density monitors.

## What the dashboard shows

Search covers name, task, craft, agent, branch and model. Click the counters to filter by status. The list can be sorted by priority, time of status change, duration or name. Filters for models and branches appear when there is a choice. “Clear filter” brings back the whole list.

The arrow in a row opens details, recent events and links. Click the name of a linked agent or an event in the log to find the hero on the map. Pointing at a row highlights the hero if it is in view.

The counters and the task list cover the whole project team. The map shows up to 18 heroes at once, plus the Orchestrator and the Advisor. The arrows at the bottom lead to the rest. “Need input” covers both waiting for an answer and being blocked, “Resting” means a finished turn. An unknown status is visible in the common list. Point at a row to read a long task title in full.

A task row also shows the model, reasoning effort and current tool when this data exists. A dash means that the source did not report it. Camerata never guesses the model or the effort.

Duration counts from the start of a status if Orca reported the time. The mark for observed time means the time since Camerata first saw this status. The log shows the first statuses it saw and the changes after them. Memory keeps up to 50 events per project for the last 36 rooms you opened. Closing the page clears the log.

### Shift chronicle

The clock button in the event header opens the chronicle of the last day. Each hero has a strip: green for working, yellow for waiting for you, blue for resting. Stars mark finished turns. Totals are at the top: how much was finished, how long work and waiting lasted, who worked longest. A short replay plays the day on the map in 16 seconds, and the slider leads to any hour.

The chronicle is stored on this computer for each project: time, a hash of the hero and a status, up to 480 records. It contains no tasks or texts. While Camerata is closed it sees nothing, so the strip has a gap. The demo shows an example and records nothing.

[Shift chronicle](shift.png)

### Narrow mode

The button in the top bar leaves a small live map, counters and one line per agent, with those waiting on top. The Linux window narrows itself to 380 pixels and returns to its former size afterwards. In the Orca panel and in a window with `--demo` you set the width yourself, and the button appears when there is less than 620 pixels.

### One room per repository

All branches and worktrees of one repository share a room. The `⑂` mark in a row shows the agent's branch. Repositories on different hosts stay apart, and a folder without Git gets its own room. Projects where somebody is waiting for you come first in the list. Names, looks and roles, and the place and weather chosen earlier for separate branches, are moved to the shared room once.

### Terminal screen

Click the terminal icon in an agent's row. A right click on the row or on the hero works too. A window opens with the last lines of its terminal, no more than 60. While it is open, the text is updated about every one and a half seconds.

- The window only shows text. It has no input field, and nothing can be sent to the agent.
- The text is not saved anywhere and does not get into the event log. After closing, reading stops and the contents are erased.
- If the terminal is closed, the agent has moved to another project or the screen is unavailable, the window says so.
- A terminal screen may contain passwords, keys and personal data. Camerata does not recognise or hide them. Do not open this window while sharing your screen.

There is no icon if there is nothing to read. The demo has no terminals, and the Linux window cannot reach terminals on other hosts.

### Workplace

With automatic seating Camerata spreads the team over five zones and gives the central hall a small priority. The Orchestrator and the Advisor count as seats in the centre. When possible, the cook gets the kitchen and the librarian the archive. A manual choice always wins.

Click a hero to open its card and press “Assign a workplace”. The whole hub opens with 18 places. The place under the pointer lights up, and a label names the zone and who is there now. A click assigns the agent, and it walks there at once. Cancel with the button or Escape.

- The craft does not change, the animation adapts to the place. Upstairs a hero looks through the telescope more often, in the garden it warms up by the fire.
- The agent still goes to the library, for coffee and to work on a sofa.
- If the place belonged to another agent, that one returns to the automatic choice. “Auto” in the card removes the assignment.
- The Orchestrator and the Advisor work at the command table. To give them another place, change the role to a regular one.

### Role, model and effort by hand

Open a hero's card with the pencil.

- “Hall role” can be automatic, Orchestrator, Advisor or a regular worker. A manual choice wins over the automatic one. Each room has one Orchestrator and one Advisor, so the previous holder becomes a regular worker.
- “Model” and “Reasoning” fill gaps in live mode. If Orca reports a value, that one is shown. The demo keeps the text you typed.

Usually you do not need to fill in the model and effort, because Camerata finds them in the session logs on this computer. These fields change only labels and seats at the table. The settings of the agents in Orca stay as they were.

## Web and separate window

You need Python 3.10 or newer. Open a terminal in the unpacked project. On Windows you can use `py -3` instead of `python3`.

```bash
python3 launch.py --window --demo
python3 launch.py --web
python3 launch.py --window --interval 15
```

The first command opens the standalone file. The second shows your Orca team in a browser. The third opens a separate window that updates every 15 seconds. If no suitable browser is found for a separate window, a normal tab opens. For a compact view, narrow the window to 620 pixels or less.

For a live team, start Orca. The default command is `orca-ide` on Linux and `orca` elsewhere. If the CLI is installed separately, put the path to it into `ORCA_CLI_COMMAND`. Without parameters the launcher picks GTK on Linux and the window mode on other systems.

**Local access.** Keep the terminal open while using Orca data, and press Ctrl+C to stop. The server accepts connections on `127.0.0.1` only. Each start creates a new link with an access key. Do not forward it or show it on a stream. Task titles and project names may contain private information. The web mode has no terminal screen and no quotes from sessions. It takes only the model name and effort from session logs, and this needs Linux. Data is updated while the tab is visible and live mode is selected. Settings belong to the browser profile and port 47653. If the port is busy, the page gets another address and separate settings.

The web mode was tested in WebKitGTK on Linux. Windows and macOS start through the Python standard library. The separate window and the connection to Orca still have to be tested on these systems.

## Linux window

Run `./launch.py` from the project folder. It needs the system Python 3, PyGObject, GTK 3, WebKitGTK 4.0 or 4.1, and access to a graphical session.

| Option | Purpose |
| --- | --- |
| `--demo` | Demo without contacting Orca |
| `--interval 30` | Update interval in seconds, 10 by default, 5 at least |
| `--terminal-signals` | Also read model tags and exit codes from terminal screens |

The path to the CLI can be set in `ORCA_CLI_COMMAND`. Branches of one repository share a room. Regular calls pause when the window is minimised or in the demo. After a connection error you can switch to the demo by hand.

### Where live data comes from

| Data | Source |
| --- | --- |
| Workspaces, tasks, statuses, tool | `orca-ide worktree ps --limit 500 --json` on each update |
| Orchestrator, Advisor and links | The link between parent and child panes from the same answer |
| Model and effort | Agent data, a local Claude Code, Codex or Antigravity CLI session, then worker details from Orca |
| Terminal screen | On request in the view window, also for speech and optional signals |
| Short speech | Status, the assistant's last message or a marked progress line on the screen of a local terminal |
| Failure | A failed turn or a non-zero exit code |

The data has limits.

- The window updates at an interval, so quick status changes between requests may be missed.
- Without an exact session match Camerata does not guess the model and effort. Local logs are not used for remote hosts.
- Without child agents, Camerata seats two agents at the command table itself and remembers their places. You can change them in the card. Without link data there may be no arcs or couriers between heroes.
- The status `done` does not mean that tests passed. It only means the end of a turn.

### Privacy

The GTK window uses no HTTP service and no external API, writes no snapshots to disk and sends no commands to agents.

The CLI may include pieces of a conversation in its answer. By default the adapter drops prompts and replies. The window receives titles, ids, statuses, metadata and progress messages. A task title may contain part of your prompt.

**Session logs.** Files in `~/.claude/projects` and `~/.codex/sessions` are used for Claude Code and Codex. For Antigravity CLI only the end of the last `gen_metadata` record in `~/.gemini/antigravity-cli/conversations/<id>.db` is read, in read-only mode. If the agent did not pass a session id, the Linux window can also recognise the only database opened by the agent's process. With an unknown format or without SQLite support a dash stays.

**Speech.** On by default. The speech bubble button at the top turns off both the display and the background requests. While you are watching, the plugin takes the assistant's last message, no older than 10 minutes, from local Codex and Claude Code logs, and considers the Orca status. Short phrases between commands do not always reach the log, so it also reads the screens of working local agents in turn, one screen every few seconds, up to 60 lines. The newer text is shown. After a new assignment starts, words from the past one are no longer shown. The Linux window gets its data through the Orca CLI and checks up to 60 lines of one local terminal per update. Only selected progress lines or agent messages are shown. They stay in the memory of the open window and are not saved in settings or the event log. Turn speech off before sharing your screen.

Up to three bubbles can appear over heroes at once, also in the view of the whole map. A click opens an excerpt of up to 900 characters. A bubble normally stays for 12 seconds. A new message from the same agent does not cut it off before 10 seconds, and if several arrived meanwhile, the last one appears. If an agent keeps working, a phrase may repeat. You can lower the frequency in the team panel. There is no speech without a suitable text, in “Still” or outside the visible map.

The adapter hides speech and quotes that contain a link, a long key-like string or words such as “password” and `token`. Headers of private keys and Telegram and GitLab tokens are hidden too. This is a simple check by signs and does not guarantee that no secrets get through.

**Terminal view.** A separate window with 60 lines opens on a click. The command accepts only terminals that Orca listed in the open room. An unsent draft in the input line is not requested separately, but typed text may be visible on the screen itself.

**`--terminal-signals`.** A separate mode, independent of speech. On each update it reads the screen of one terminal of the selected project, up to the last 60 lines. The adapter looks for `model` and `effort` tags and a clear non-zero exit code. The rest is dropped and never reaches the window. A red colour or the word “error” does not count as a failure. An exit code may remain on the screen from an earlier command.

## Inside Orca

Tested in Orca 1.4.320. You need a version with Host API 1.10. The plugin has a repository of its own, so one command installs it.

```bash
orca plugin install b00tiful/camerata-orca
```

On Linux the command is `orca-ide`. The first call may return `approval_required`. Check the requested rights and run the approval command that Orca prints for this version of the files. On a later install with the same rights Orca keeps the approval, new rights need a new one. If necessary, turn plugins on in the Orca settings.

You can also install from the project folder.

```bash
orca-ide plugin inspect ./plugin --json
orca-ide plugin install ./plugin --json
```

`orca-ide plugin uninstall local.camerata` removes a plugin installed from the folder. A copy from GitHub has another id, and its settings and archive are stored separately.

Pick the Camerata star in the right panel. For a large tab open `room.camerata` in the Orca editor. In other projects you can create your own empty file with the `.camerata` extension. The plugin never changes its contents.

Both views inside the IDE follow the active workspace. Switching projects in Orca switches the room. The panel shows the team of the whole repository and subscribes to `agent.status.changed` and `workspace.changed`. A hidden side panel is closed through `whenHidden: close`. The plugin asks for four permissions.

- `agent:read` for statuses and the agent list
- `workspace:read` for the list of branches, the context and workspace changes
- `terminal:read` for the terminal view and short speech
- `storage:own` for looks and settings

The profile is `trusted-worker`. Gathering branches and reading a terminal is possible only through a worker, a separate Node.js process with the rights of your user account. The permissions above limit only calls to Orca, so read [plugin/worker.ts](plugin/worker.ts), [plugin/sessions.ts](plugin/sessions.ts) and [plugin/progress.ts](plugin/progress.ts) before installing. The worker does not write to terminals, does not start commands or agents, and does not use the network. Local data is used for the model, effort and speech. Only error codes reach the log. Before each read the worker checks again that the agent belongs to the open repository.

If the worker did not answer, the panel shows the agents of the open branch and names the reason. If some branches did not answer, a notice says so.

If Orca reported no links between agents, the leading pair is chosen by the order of terminals. This is a guess and easy to correct. Role, model and effort can be set in a hero's card or with tags in the task title.

In live mode Orca sets the statuses. In the demo statuses, models, task titles and documents are invented. A hero's craft sets the work animation and does not describe a particular command. A question mark and an exclamation mark stand for `waiting` and `blocked`. A cup means the end of a turn.

## Orchestrator tags

If you can change the title of a task or a terminal, you can put tags into it. They work if Orca passes them in `title` or `task.title`. There is no need to add them to a user prompt. Tags are hidden in the task list.

| Tag | Purpose |
| --- | --- |
| `[look:111120]` | A hero's look |
| `[role:lead]`, `[role:aide]` | Orchestrator or Advisor |
| `[model:name]`, `[effort:high]` | Model and effort, if Orca did not report them |
| `[say:Running tests]` | A short phrase over the hero |
| `[exit:1]` | A clear sign of a failure with a non-zero code |

The first valid look code is kept for the session. A manual choice has priority. Without a tag the look is computed locally from the ids of the room and the session. If there is no session id, the id of the terminal or the pane is used. When they change, the look may change.

Six positions of the code pick variants, counted from zero.

| Position | Setting | Variants |
| --- | --- | --- |
| 1 | Hair | 0 tousled, 1 braids, 2 ponytail, 3 bob, 4 spikes, 5 curls |
| 2 | Colour | 0 copper, 1 frost, 2 raven, 3 lilac, 4 mint, 5 wheat |
| 3 | Clothes | 0 armour, 1 robe, 2 jacket, 3 cloak |
| 4 | Palette | 0 garnet, 1 violet, 2 lagoon, 3 pine, 4 amber, 5 sapphire |
| 5 | Accessory | 0 none, 1 glasses, 2 pointed hat, 3 headphones, 4 crown, 5 ears, 6 horns, 7 chef's hat, 8 beret with a feather, 9 winged diadem |
| 6 | Skin tone | 0 peach, 1 honey, 2 bronze, 3 cocoa |

The familiar is not part of the look code. Each hero gets one at random, but always the same. You can change or remove it in the card. There are nine, for example a fire spirit, a flying book and a small dragon.

The dashboard itself does not call any models. An orchestrator can choose a short tag as part of a task that is already running. Nothing is assigned automatically.

## Where settings are stored

The Orca panel and tab use the plugin's storage. The GTK window and the browser demo use local storage of their own. Changes are not synchronised between them. To move a look, type the same code by hand. Some browsers limit saving for local files.

## Visual references

The shared wind direction for plants and cloth, the different speeds of near and far layers and the festival with lights are inspired by the [windy day](https://terraria.wiki.gg/wiki/Windy_Day), [parallax](https://terraria.wiki.gg/wiki/Parallax) and [lantern night](https://terraria.wiki.gg/wiki/Lantern_Night) in Terraria. The mood of Vesper owes a lot to gothic games such as Bloodborne. All graphics in the project are original.

## Building and testing

All commands work offline. Run them from the project folder. After changes in `plugin/panel` build `camerata.html` first, otherwise `tests/app.cjs` reports that the file is out of date.

```bash
node scripts/pack.cjs
node tests/app.cjs
node tests/motion.cjs
node tests/scenery.cjs
node tests/service.cjs
node tests/world.cjs
node tests/light.cjs
python3 -B -m unittest discover -s tests -v
orca-ide plugin validate ./plugin --json
orca-ide plugin check ./plugin --json
orca-ide plugin test ./plugin --json
gjs scripts/preview.js
```

`tests/world.cjs` plays 20 minutes in each of the four places. It checks how much time heroes spend at the workplace, in their zone and outside it. At most 0.12% of steps may cross furniture and 3% may cross other heroes. It also checks that objects can be reached, how birds move and that miniature work animations appear.

`tests/scenery.cjs` makes sure that boats keep to open water, objects do not stand inside each other and animals do not step on umbrellas, stalls and roofs. `tests/service.cjs` checks the shifts, charge and routes of the robots. `tests/motion.cjs` checks animation, animal portraits and that native animals keep to their own maps.

`tests/light.cjs` goes through a full cycle of light in each place. It checks smooth transitions, the panorama beyond the map, how long speech is shown, the trophy shelf and the dark mood of Vesper.

The last command uses GJS with Cairo and saves the whole map to `world.png`. You can name a place and a path, for example `gjs scripts/preview.js cave archive.png`.

For local packages run `python3 scripts/bundle.py`. The folder `work/release-1.0.0/` gets the standalone demo, the plugin archive with a sample room, the source archive and SHA-256 checksums. The script collects files from a list, publishes nothing and does not change the Git index.

GitHub Actions run the build, interface, animation, movement and Python checks on Linux, Windows and macOS. Checks through the Orca CLI are run separately on a computer with Orca.

There are two extra tools.

- `python3 scripts/benchmark.py` measures frame rate, CPU and memory in WebKitGTK without a window. It needs the `psutil` package. The result depends on the computer and its load.
- `python3 scripts/letters.py` rebuilds the heading font in `letters.css`. It needs `fontTools` and `brotli`. A normal build does not need it.

The interface and CLI answers were tested on sample data. After installing in Orca the panel showed the real agents of the open folder. The following was not part of that check.

- Reading a terminal screen with `--terminal-signals`
- A click on the terminal icon inside Orca. The handler itself is tested in the Orca test kit, and the whole way from the click to the text in the Linux window
- A shared room of several branches in the Orca panel. It is tested on sample data, and in the Linux window on a real repository with agents in five branches
- Sound in the Linux window and inside Orca
- Smoothness with hardware acceleration

## Licence

Code and artwork are released under the [MIT License](LICENSE). The bundled Alegreya Sans font is licensed under the [SIL Open Font License 1.1](plugin/panel/Alegreya-LICENSE.txt). To report a vulnerability, see [SECURITY.md](SECURITY.md).
