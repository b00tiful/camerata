# Camerata changelog

[Русская версия](CHANGELOG.ru.md)

## 1.0.0

- A new name: Camerata. Before 1.0.0 the project was called Hearth. The Linux window and the browser keep their settings and the agent archive. The plugin has a new id, so Orca stores its data separately from the old one.
- Vesper, a new place between the guild and the dungeon: a gothic city in black and grey. A cathedral with a rose window, spires and a huge moon stand on the horizon, gravestones and iron railings between the bare trees, and fog drifts over everything.
- An archive of the agents of every project, behind the round stained-glass window with a planet in the library. It shows portraits, names, models, effort, projects and dates, with search and filters. Agents of closed branches are kept too. A name, a craft and a look stay with their agent, and records are never deleted.
- All 56 earlier animals are redrawn with new anatomy, more detail, true sizes and a proper gait. They walk on open grass only and never step on umbrellas, stalls or roofs.
- 16 new animals, and every place has its own. Churchyard grims, bone stags, plague rats, gargoyles, lost souls and pale lampreys live in Vesper. Lynxes, leaflings and cranes live in the guild. Crystalbacks, cave spiders, drifting jellies and anglerfish live in the dungeon. Robodogs, holocats and clockwork hummingbirds live in the lab. You meet them several times more often at home than elsewhere.
- Heroes, townsfolk and robots in Vesper are muted to match its light.
- The willow is redrawn, with gaps in its crown and a visible trunk.
- Boats and sailing ships cross all the maps. Sails catch the wind and shift over on a turn, boats rock at the docks, and a sailing ship steers around the moored ones.
- Two robot waiters serve drinks at an easy pace, use up their charge and return to a station by the wall. Heroes and townsfolk take a drink or decline. A third robot stands by the command table, opens its lid and catches crumpled paper in the air. Paper stays on the floor only while it is charging.
- Faint strings join the stars of finished tasks. They breathe slowly, and now and then a glint runs along them.
- The moon gate answers a click differently in each place: leaves, a stained-glass window with ravens, glowing moths, or a portal with carp. A pixel frame replaces the circle around things you can click.
- Workplaces now differ: desks, workbenches, stands and instruments instead of identical signs.
- Objects on every map are spread out. Trees, bushes and stones no longer stand inside stalls, tents and fences.
- A web mode with local Orca data and a separate window based on Chromium. Terminal access stays in the plugin and the GTK window.
- The river has a visible current. Clock hands and a pendulum move in the hall, and flames flicker in the hearths and the campfire.
- Robot arms bend and close their grips, drones scan the floor, and a rover runs along its rail. Screens, server racks and tanks came to life.
- The cushions in the archive moved to the wall. Readers pick a book from a shelf and sit down at a table.
- The window remembers a project by its repository. Settings survive when another branch becomes the main one.
- Fixed saving in Orca. It could stop until the panel was restarted if nobody had handed over a task. Settings of each project are now stored separately and no longer hit the size limit.
- New tests for motion, seating and access to local data, automatic checks for three operating systems, and archives built with checksums.

## 0.9.0

- A marker on the edge of the map shows where an agent is waiting for an answer when it is outside the window or on another page. A click leads to it.
- A live map of the five zones lies on the command table, coloured by status. A click opens a zone, and the bell leads to waiting agents one after another.
- A star in the constellation opens a card with the hero and the whole chain of work. The card leads to the hero.
- The shift chronicle keeps the last day of a team for each project: strips of work, waiting and rest, totals, and a short replay of the day on the map.
- Branches have colours. With several branches in a room, a pennant shows behind the hero's shoulder, and the same mark appears in the list.
- Narrow mode leaves a small map, counters and one line per agent. The Linux window narrows itself and returns to its former size.
- The lighthouse is back in a new form, without windows or a door. Clockwork turns it in the guild, a floating crystal with three coloured beams lights the dungeon, and the lab has a mast with a searchlight. When somebody is waiting for you, it turns faster and one beam becomes amber.
- Work animations, tools, familiars, letters, shadows and rings are drawn on the same pixel grid as the map. Smooth lines and rotated pictures are gone. Heroes and townsfolk lean by whole rows of pixels as they walk.
- Large leaves fall from the crowns instead of across the whole map. They take the colour of their tree, land at its foot and never cover heroes and objects that stand closer.
- The cat in the archive is smaller and drawn on the same pixel grid as the books around it.
- Buildings have real walls: the edge of the removed roof along the sides, corner posts and a solid stone base with small windows. The strip of grass below the doorstep is gone.
- Library shelves stand along the walls and no longer hide the columns by the exit. The archivist no longer carries books into the garden.
- A bright tower city replaces the castle on the guild's far mountain. It grows out of the rock, while its crown, terraces and broken bridges float over the rift. The cliff under the abbey no longer overhangs the slope.
- The floating parts of the city move. Islands, the crown and pieces of bridges rise and sink slowly, each in its own rhythm, water pours from a terrace, and sparks rise from the rift.
- The willow is redrawn. Long branches spread from the top, fall almost to the ground and sway at their tips.
- The planet in the observatory has real moons. One has a ring, one smoulders and drops sparks, one trails a tail of ice, and all of them pass behind the planet. In the dungeon they are cut stones, and in the lab one of them became a probe with panels.

## 0.8.0

- The map fills wide and tall windows. The landscape continues to the left and right, and sky, water and distant islands open above and below.
- The task trail shows linked assignments and the way back. The quiet room dims the surroundings and lowers the sound.
- Finished tasks form a constellation of the project. Lanterns, pennants and a monument unlock for the settlement.
- Walking speed and how often agents look around depend on status and effort. Work zones and the command table have a version in the style of each place. Fixed arms overlapping during work at a desk.
- Names without serial numbers, separate Gemini models in the demo, and new status counters. The Orchestrator and the Advisor are chosen on load and keep their seats in each project. If the Orchestrator is closed, the Advisor stands in, and a reviewer is the last to take a seat at the table.
- Changed the night light on animals, the visibility of boats behind trees and the signal fire on the shore. The bell stands on top of the command table.
- The garden behind the moon gate is rebuilt. Water rises from a spring under the terrace, fills a bowl and runs between boulders into a pond. The spring is a sun mask in the guild, a crevice with crystals in the dungeon and a sluice in the lab.
- A project remembers the name and craft of each agent, so they stay the same when Orca sends the team in another order.
- A `.hearth` file in the Orca editor opens straight on the project team, without an empty room.
- After a change of place, the part of the landscape inside the window is drawn first. Until it is ready there is haze in the colours of the map instead of a black strip.
- The button for the labels under heroes remembers its state again. A new team starts with different crafts. A single empty answer from Orca during a project switch no longer resets the room.
- The speech filter hides private keys, Telegram and GitLab tokens, and terminal lines inside multi-line text.
- The bin by the command table no longer hides the bell. The seal is stamped by whoever sent the assignment.

## 0.7.0

- Panoramas with mountains and islands, a wider zoom range, smooth light changes and rain.
- English for new users, Russian and French, and the bundled Alegreya Sans font. Map hints stay hidden until you press “?”.
- Task cards with search, sorting, filters and jumps to the hero. A weekly trophy shelf.
- Assistant speech from local sessions and terminals with a frequency setting. Sources of model and effort are more precise, card fields are fixed, and false task change events are gone.
- Agents spread over five zones, work cycles last longer, and crafts keep going while a hero is out for a walk.

## 0.6.0

- A snapshot taken before the 0.7 update. It already has the command table, the task board, the kitchen and the archive, the townsfolk and the field guide.
- You can assign workplaces, change roles and looks, and view events and the screen of a chosen local terminal.

## 0.5.0

- Redrawn buildings and scenery of three worlds, with new plants and animals. The map and the portraits are sharper.
- Branches of one repository share a room.
