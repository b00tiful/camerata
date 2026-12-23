# <img src="docs/logo.svg" width="34" alt=""> Camerata 1.0.0

[English](README.md) · [Русский](README.ru.md) · **Français**

Une carte en pixel art de ton équipe d’agents IA dans Orca. Pendant que les agents travaillent, la forge brûle, le cuisinier prépare le dîner et le bibliothécaire range les livres. Si un agent attend une réponse, clique sur la cloche et la caméra t’y conduit.

[Démo sans installation](camerata.html) · [Dans Orca](#dans-orca) · [Web et fenêtre séparée](#web-et-fenêtre-séparée) · [Historique des versions](CHANGELOG.md) · [Auteur @b00tiful](https://github.com/b00tiful)

![Un pendule qui oscille, le feu dans l’âtre et la table de commandement](docs/hall.gif)

## Comment l’ouvrir

| Où | Première étape | Ce que tu obtiens |
| --- | --- | --- |
| Un navigateur sans Orca | Télécharge et ouvre [camerata.html](camerata.html) | Des équipes prêtes et tes propres projets de démo, hors ligne |
| Le panneau latéral d’Orca | `orca plugin install b00tiful/camerata-orca`, puis choisis l’étoile ([détails](#dans-orca)) | Les agents du projet actif et de toutes ses branches |
| Un onglet d’Orca | Ouvre [room.camerata](room.camerata) après l’installation | Une grande carte à côté de ton code |
| Un navigateur avec Orca | `python3 launch.py --web` | Les statuts et les tâches de l’Orca local |
| Une fenêtre sur un second écran | `python3 launch.py --window` | Une fenêtre Chromium, Chrome ou Edge séparée |
| [GTK sous Linux](#fenêtre-linux) | `./launch.py` | L’équipe en direct, les répliques, l’écran des terminaux, le mode compact |

L’interface parle anglais, russe et français. Sur GitHub, récupère le fichier HTML avec **Download raw file**. Pour un lancement avec Python, décompresse tout le projet.

![La grande salle et la liste des agents](preview.png)

## Un monde en mouvement

| Labo | Rive |
| --- | --- |
| ![Des bras robotisés assemblent des pièces, un rover roule sur un rail, un drone balaie le sol](docs/lab.gif) | ![Le courant de la rivière, des lumières et des oiseaux sur l’eau](docs/river.gif) |

| Vesper | Orée du bois |
| --- | --- |
| ![Une ville gothique, une rosace et des lanternes](docs/vesper.gif) | ![Des lynx dans une clairière](docs/animals.gif) |

Les serveurs roulent jusqu’aux héros et aux habitants, proposent un thé ou un café, puis rejoignent leur station quand la batterie faiblit.

![Les serveurs à la station de charge et un robot corbeille près de la table de commandement](docs/robots.gif)

Dans la bibliothèque, un héros s’attarde devant une étagère, choisit un livre et s’assoit à une table. L’enregistrement ne montre qu’un visiteur, pour suivre tout le trajet.

![Un lecteur, du choix du livre aux pages tournées](docs/books.gif)

[Toute la carte](world.png) · [Une promenade dans les quatre lieux, 51 secondes, sans son](camerata.mp4)

## Essayer

Ouvre `camerata.html` dans un navigateur. Si tu as l’archive des sources, ouvre `plugin/panel/index.html` après l’avoir décompressée. Toutes les ressources sont locales, aucun réseau n’est nécessaire. Pour construire le fichier autonome, lance `node scripts/pack.cjs`.

Le bouton « ? » à côté du zoom affiche et masque les conseils sous la carte. Ils sont masqués au premier lancement. Les flèches de page d’une grande équipe sont directement sur la carte.

1. Choisis « Caravelle », « Méridien », « Archives » ou ton propre projet avec « ＋ Nouveau projet ». « Caravelle » et « Méridien » ont 10 agents chacun, « Archives » en a 20. Les équipes de démo enregistrées auparavant sous ces noms reçoivent l’Orchestrateur, le Conseiller, le cuisinier et le bibliothécaire qui leur manquent. Tes modifications restent.
2. Déplace la carte avec le bouton gauche de la souris ou un doigt. La molette zoome autour du pointeur. Un clic sur le pourcentage en bas montre toute la carte. Le viseur ramène au centre de la salle. Quand la carte a le focus, les flèches du clavier, plus, moins et Origine fonctionnent.
3. Va à la forge, à la bibliothèque, à l’observatoire ou au jardin avec la liste en haut à gauche. Elle contient aussi la cuisine, les archives stellaires, l’orée du bois, la prairie de l’est et la rive. Tu peux aussi cliquer sur la mini-carte ou la faire glisser. La guilde, Vesper, le donjon et le labo sont disponibles dans n’importe quel projet.
4. Clique sur « En attente » et choisis une tâche. La caméra trouve l’agent, même sur une autre page. Un nouveau clic retire le filtre. Pour donner plus de place à la carte, masque le tableau de bord avec le bouton en haut à droite de la carte.
5. Clique sur un héros ou sur le crayon à côté d’une tâche. Dans la démo, tu peux changer le statut, le texte de la tâche, le rôle, le modèle, le métier, le nom, les vêtements et le familier. « Au hasard » compose une nouvelle apparence. Appuie sur « Enregistrer ».
6. Mets deux personnages en tour terminé et attends quelques secondes. Ils vont se reposer et échangent une lettre. C’est une scène décorative, elle n’envoie aucun message à Orca.

### Langue

Le sélecteur EN / RU / FR de la barre supérieure change la langue aussitôt, sans rechargement ni requête réseau. Le choix est enregistré. L’interface, les personnages et les exemples de démo sont traduits. Les noms d’espaces de travail, les tâches et les messages d’Orca, ainsi que les noms et les textes que tu as saisis, restent tels quels. L’anglais est la langue par défaut. La police principale, [Alegreya Sans](plugin/panel/Alegreya-LICENSE.txt), est intégrée.

### Fréquence d’animation

La barre supérieure propose 48, 24, 12 et 6 images par seconde et « Image fixe ». La valeur par défaut est 24. À 48, le mouvement est plus fluide mais le processeur travaille davantage. Si ton système demande des animations réduites, le premier lancement utilise « Image fixe » : les personnages changent de place d’un coup, sans répliques ni scènes. Une fréquence plus basse demande moins de ressources. L’animation s’arrête quand l’onglet est caché ou la fenêtre réduite.

### Charge

Version 1.0.0 mesurée dans WebKitGTK avec une fenêtre de 1440 × 960 et un rendu logiciel. Le tableau montre la charge de tout l’arbre de processus de la fenêtre de test, où 100 % correspond à un cœur logique. La mémoire est en PSS, avec une part des bibliothèques communes. Le panneau intégré et l’accélération matérielle donnent d’autres résultats.

| Vue | Cible, i/s | Mesuré, i/s | Processeur | Mémoire, Mio |
| --- | ---: | ---: | ---: | ---: |
| Salle, 10 héros | 12 | 11,9 | 57,6 % | 355 |
| Salle, 10 héros | 24 | 23,5 | 67,7 % | 409 |
| Salle, 10 héros | 48 | 45,7 | 95,3 % | 432 |
| Toute la carte, 20 héros | 24 | 23,5 | 65,8 % | 441 |
| Toute la carte, 20 héros | 6 | 6,0 | 16,2 % | 431 |
| Toute la carte, 20 héros | Image fixe | 0 | 0,8 % | 412 |

Chaque mode a été mesuré pendant 3,5 secondes après un court échauffement, toute la carte 5 secondes après le dézoom. Pendant l’ouverture du panorama, les premières secondes coûtent plus cher. D’autres programmes tournaient pendant la mesure, un ordinateur au repos donne donc des valeurs plus basses. Tu peux la refaire avec `/usr/bin/python3 -B scripts/benchmark.py`. Pendant un rendu lourd, le plus simple est de passer à 6 images ou à « Image fixe ».

### Au-delà de la salle

Clique sur le pourcentage de zoom pour voir tout le panorama. Quand tu dézoomes, le brouillard découvre encore 400 pixels en haut et en bas. Fais glisser la carte au-delà de son bord ou choisis l’un des deux derniers lieux de la liste. La guilde a des montagnes et des îles fluviales, le donjon des voûtes de cristal et un lac, le labo des stations supérieures et des plateformes lointaines. L’étendue du zoom dépend de la taille de la fenêtre. Le paysage continue aussi sur les côtés, une fenêtre large ou haute n’a donc pas de marges vides. Le bouton viseur ramène la caméra dans la salle.

Un phare automatique se dresse sur l’île du sud. Un mécanisme d’horlogerie tourne la lampe dans la guilde, un cristal flottant à trois rayons colorés éclaire le donjon, et le labo a un mât avec un projecteur étroit. La nuit et sous la pluie, les rayons sont plus vifs. Quand quelqu’un attend ta réponse, le phare tourne plus vite et un rayon devient ambré.

[Vue d’ensemble](panorama.png) · [Montagnes](north.png) · [Îles](south.png) · [Voûtes](cave.png) · [Plateformes](lab.png)

### Météo et lumière

La liste avec un soleil, un nuage et une lune en haut à gauche change la lumière de toute la carte.

| Mode | Ce qui change |
| --- | --- |
| Aube | Le ciel et l’eau s’éclaircissent, les lumières de nuit s’éteignent |
| Grand soleil | Lumière vive et ombres fraîches |
| Heure dorée | Rayons chauds à travers la porte de lune et ombres douces, coucher de soleil dans la guilde |
| Pluie au coin du feu | Pluie dehors et derrière les fenêtres, chemins mouillés, foyers vifs à l’intérieur |
| Nuit des lanternes | Ciel sombre, lanternes, lucioles et lumières sur la rivière |

En « Auto », une journée dure 30 minutes d’animation. Le cycle commence par l’heure dorée, puis viennent la nuit, l’aube et le grand soleil. La lumière change progressivement en deux minutes. Parfois il pleut dans la journée, avec une transition d’une minute. Choisis un mode pour garder sa lumière. « Image fixe » et une fenêtre masquée arrêtent l’horloge. Le réglage est enregistré pour chaque projet.

### Son

Le bouton haut-parleur de la carte active les sons du monde : le vent, la pluie, le crépitement du feu et des notes discrètes. Le son est généré sur ton ordinateur, sans fichiers audio ni réseau. Il est coupé par défaut et doit être réactivé à chaque lancement. Il se met en pause quand l’onglet est caché ou la fenêtre réduite. Si la fenêtre ne prend pas le son en charge, un message l’indique.

## La vie sur la carte

### Le duo de tête

Deux places à la table centrale sont prévues pour des agents de ton équipe. Dans la démo, ce sont Astrid et Elio. En direct, des agents connectés s’y assoient.

- L’**Orchestrateur** distribue les missions.
- Le **Conseiller** compare les options.

Quand un agent se met au travail ou reçoit une nouvelle tâche, un messager vole vers lui depuis la table. À la fin du tour, le messager revient avec un rapport et un sceau s’allume au bord de l’estrade. On voit ainsi les changements de statut des agents visibles. Dans la démo, les messagers volent selon un horaire. Avec un seul agent dans l’équipe, la seconde place reste vide. La suite explique comment fixer les rôles à la main.

De temps en temps, l’un d’eux se lève et va au tableau, parfois les deux. L’un écrit, l’autre écoute, puis ils retournent au travail ou font tourner le globe. La table change selon le lieu : en bois avec un parchemin dans la guilde, avec des cristaux dans le donjon, avec des instruments dans le labo. Quand quelqu’un attend ta réponse, une cloche luit sur la table.

En direct, Camerata choisit elle-même le duo de tête. Les rôles venus d’Orca et les balises passent en premier, puis les liens entre agents, puis l’ordre des terminaux. Le choix est mémorisé pour chaque projet et survit aux changements de projet. Si l’Orchestrateur est fermé, un autre agent le remplace. Un relecteur est le dernier à prendre une place. Quand l’Orchestrateur revient, il retrouve la sienne.

Une carte des cinq zones est posée sur la table. La couleur d’une zone indique si des agents y attendent, y travaillent ou s’y reposent. Survole-la pour lire le nombre, ou clique pour y aller. Un clic sur la cloche mène à un agent qui t’attend, le clic suivant au prochain.

### Qui attend hors de l’écran

Si un agent en attente est hors de l’écran, un repère avec son portrait et une flèche apparaît au bord de la carte. Pour un agent d’une autre page, le repère est en bas et indique le numéro de la page. Les repères voisins se regroupent, et le repère commun indique combien il en reste. La caméra ne bouge qu’après un clic.

### Couleurs des branches

Quand une salle a plus d’une branche, chacune reçoit un fanion : 15 combinaisons de couleur et de forme, et `main`, `master` et `trunk` sont toujours dorées. Le fanion se voit derrière l’épaule du héros et à côté du nom de la branche dans la liste. Une couleur reste à sa branche, et les réglages ne gardent qu’une empreinte du nom de la branche. Le bouton des noms sur la carte masque aussi les fanions.

### Parcours des tâches

« Parcours des tâches » dans le tableau de bord guide la caméra le long des missions liées. Le trajet part de l’Orchestrateur, ou de l’agent sélectionné s’il a des liens, passe chez les exécutants et revient. La visite s’arrête chez un agent qui t’attend. « Suivant » continue et la croix termine la promenade. Sans liens, un message dit qu’il n’y a pas de tâches liées.

### Salle calme

« Salle calme » garde une zone lumineuse, assombrit le reste et baisse le son. Les agents qui ont besoin de ta réponse restent visibles en dehors. Appuie de nouveau pour revenir à la vue normale.

### Tableau de l’équipe

Le tableau à gauche de la table de commandement ne montre que les vraies données de la salle ouverte. Chaque fois qu’un des deux meneurs s’en approche, une nouvelle page apparaît.

- **Missions.** Des fils relient l’Orchestrateur et le Conseiller à ceux à qui ils ont confié du travail. Des étincelles courent le long des fils vers les agents au travail.
- **Temps.** Depuis combien de temps chaque agent est dans son statut actuel, du plus long au plus court.
- **Constellation.** Une étoile par agent. Celles de qui t’attend scintillent.

Clique sur le tableau pour l’ouvrir en grand. Les fiches sont rangées en trois colonnes : « Au travail », « En attente » et « Au repos ». Survole une fiche pour suivre ses fils. Un clic ferme le tableau et montre l’agent sur la carte. En bas, tu vois qui travaille et qui attend depuis le plus longtemps, quels modèles et quelles branches sont utilisés, et le dernier événement. Si Orca n’a pas transmis de liens, il n’y a pas de fils.

Sélectionne la ligne d’un agent dans la liste des tâches. Des arcs dorés le relient à l’agent qui lui a confié la tâche et à ceux à qui il a confié du travail. Leurs lignes portent une bande. Les liens viennent des données d’Orca. Sans elles, il n’y a pas d’arcs.

### Étagère à trophées

Clique sur l’étagère à droite de la table de commandement ou sur la coupe dans l’en-tête de l’équipe. L’historique des sept derniers jours s’ouvre. Clique sur un nom pour retrouver l’agent sur la carte. Les démos ont des exemples prêts. Une salle en direct ne compte que les fins de tour qu’elle a vues.

Camerata crée un objet quand un agent passe du travail à un tour terminé sans signe d’erreur. L’attente ne compte pas comme temps de travail. Les tours suivants sur la même tâche font passer le trophée du bronze à l’argent puis à l’or. Sans identifiant de tâche, une empreinte du titre au sein de la session est utilisée, des missions différentes au même titre peuvent donc se confondre. Un panneau fermé ne voit pas ce qui s’est passé entre-temps.

Les réglages du projet gardent les empreintes de la tâche et du héros, le métier, l’heure, la durée, le nombre de tours et le niveau du trophée. Les textes des tâches et des conversations ne sont pas enregistrés. L’étagère montre jusqu’à 20 objets, l’historique jusqu’à 160. Si un héros n’est plus dans la liste, son métier s’affiche à la place du nom.

[Historique des trophées](trophies.png)

### Constellation et village

La constellation du projet est en haut de l’historique des trophées. Chaque étoile est une tâche terminée, et des cordes ténues relient les travaux d’un même héros et les missions liées. Clique sur une étoile pour ouvrir sa fiche : à qui est le trophée, quand il a été gagné et quels travaux lui sont liés. Un clic sur une étape de la chaîne ouvre l’étoile suivante, et un bouton mène au héros. Le trophée est marqué en même temps dans la liste. La nuit, la même constellation brille dans le ciel au-dessus des montagnes du nord.

Le village autour de la salle grandit avec le projet. Des lanternes s’allument dans une clairière après la première tâche terminée, des fanions se lèvent après la cinquième, et un monument apparaît après la douzième. Le compteur ne baisse jamais, même quand d’anciens enregistrements quittent l’historique. « Voir sur la carte » mène à la clairière.

### Cuisine et archives stellaires

La cuisine est dans la moitié basse de la forge, les archives stellaires dans la moitié haute de la bibliothèque. Chaque lieu les possède, avec sa propre allure.

- Le cuisinier coupe, fait sauter au-dessus de la flamme et remue la soupe.
- Le bibliothécaire passe entre les étagères, et les livres volent vers les lecteurs.
- Des héros au travail passent parfois de la salle pour lire ou goûter un plat. D’autres vont à la table de lecture, boivent un café sur un canapé ou y prennent des notes. Leur statut et leur tâche ne changent pas.
- La bibliothèque sous les archives est un labyrinthe d’étagères basses avec des impasses, des piles de livres et des tables de lecture. L’archiviste pousse un chariot et reste à l’intérieur.

Chaque page de la carte a au plus un cuisinier au fourneau et un bibliothécaire aux archives. Les autres héros de ces métiers travaillent ailleurs sur la carte.

### Archives des agents

Clique sur le vitrail rond avec une planète dans la bibliothèque, ou sur le bouton planète au-dessus de la liste de l’équipe. Les archives de tous les agents que Camerata a vus dans tes projets s’ouvrent.

- Une fiche montre le portrait, le nom, le projet et la branche, le programme, le modèle, l’effort, et la première et la dernière apparition
- La recherche porte sur le nom, le projet, la branche, le modèle et l’effort, avec des filtres par projet et par présence
- Le nom, le métier et l’apparence restent à l’agent, même quand l’équipe change ou que le projet est ouvert pour la première fois
- Si un projet n’a pas répondu, ses agents affichent « Sans nouvelles » : ils travaillent peut-être encore

Les enregistrements ne sont jamais supprimés. Le modèle et l’effort apparaissent si l’agent les a transmis ou si le journal de sa session est sur cet ordinateur. La fenêtre et le mode web les trouvent pour les agents dont le terminal est ouvert, et les archives les retiennent ensuite. L’historique commence au premier lancement de cette version, les agents plus anciens n’y sont donc pas. Quand Camerata est fermée, elle ne voit pas les nouveaux agents. Le panneau d’Orca, la fenêtre GTK et le navigateur ont des archives séparées. Les tâches, les répliques et les identifiants de session ne sont pas conservés dans les archives.

[Archives des agents](directory.png)

### Habitants

Quatre habitants n’ont rien à voir avec les agents. Ils ne sont ni dans la liste des tâches ni dans les compteurs, et chacun a ses occupations et son allure propre dans chaque lieu.

| Habitant | Ce qu’il fait |
| --- | --- |
| Jardinier | Arrose les massifs et les fleurs, taille les buissons, nourrit les animaux, récolte et porte un panier à la cuisine |
| Allumeur de lanternes | Fait sa ronde et allume les lanternes, se réchauffe près du feu |
| Pêcheur | Pêche, lance un poisson à la loutre, s’assoit au bord de l’eau |
| Gardien de la bibliothèque | Une personne âgée avec des lunettes à chaînette. Écrit à un bureau, trie les livres, les donne aux lecteurs, caresse le chat |

Le gardien transporte les livres sur un chariot dans la guilde, les guide dans les airs avec un bâton dans le donjon et utilise une palette flottante dans le labo. Quand les habitants se croisent, ils s’arrêtent pour bavarder. L’ordre de leurs travaux et de leurs pauses est différent à chaque fois.

### Des choses en main

Les agents et les habitants touchent ce qui se trouve près d’eux. Le choix dépend du lieu, et chaque objet est vraiment sur la carte.

- Ils regardent une fiole à la lumière, essaient une épée, prennent un livre sur une étagère, retournent un sablier
- Ils font tourner le globe et la maquette des planètes, regardent dans un télescope, dessinent sur des tableaux et des chevalets
- Ils polissent des armures et des statues, regardent dans des coffres, touchent des runes et des cristaux, allument des hologrammes
- Ils jettent une pièce dans l’eau, se réchauffent les mains près d’un feu, soignent les plantes
- Ils appellent un oiseau hors de son nichoir, caressent le chat et les animaux qui paissent

Les trajets passent entre les objets, et personne ne traverse les murs ni les meubles. Les animaux ne marchent que sur l’herbe dégagée, ils ne se retrouvent donc jamais sur les parasols, les étals ou les toits. Le trajet change un peu à chaque fois : un détour, un passage plus lent, un arrêt et un regard autour de soi. Ceux qui se croisent s’écartent et se saluent parfois.

### Forêt et rivière

Un même vent souffle sur tout le monde. La plupart du temps il est presque nul, puis une rafale traverse la carte de gauche à droite. Les cimes se penchent tandis que les troncs restent en place, puis l’herbe, les roseaux et les lanternes se balancent à leur suite. De temps à autre, des feuilles se détachent des branches que tu vois. Elles tournoient, restent parfois suspendues dans l’air et se posent sur le sol ou sur l’eau. Toutes les quinze secondes, des feuilles plus grandes tombent des cimes feuillues, à la couleur de leur arbre. Elles se posent à son pied, projettent une ombre et passent derrière tout ce qui est plus proche. À l’heure dorée, des rayons et des taches de soleil percent le feuillage.

Au crépuscule et la nuit, des lucioles s’allument tour à tour au-dessus de la rivière et des clairières. Une étincelle isolée s’élève parfois des livres des archives et des cristaux ternes. Dans la vue de toute la carte, les cimes, l’herbe et les petites feuilles ne bougent pas, et en « Image fixe » rien ne bouge.

Les cygnes et les autres oiseaux d’eau contournent les pontons et les bateaux, s’arrêtent à côté et gardent leurs distances entre eux. Ils passent sous le pont du milieu. Dans les archives, les étagères montent jusqu’au plafond sur deux niveaux, avec des tables de lecture en dessous.

La nuit, les animaux s’assombrissent avec la forêt, et une lumière chaude tombe sur eux près des lanternes et du feu de camp. Des bateaux voyagent sur la rivière et sur l’eau lointaine, les voiles se gonflent et changent de bord dans les virages, et les bateaux amarrés se balancent sur les vagues. Un petit feu de signal brûle sur l’île du sud et devient plus chaud quand quelqu’un attend ta réponse.

72 espèces d’animaux et de créatures de conte vivent dans les clairières, le ciel et la rivière. Des familles sortent de la forêt, jouent à chat, se nourrissent et repartent. Chaque lieu a les siennes : lynx, grues et petits êtres de feuilles dans la guilde, chiens de cimetière, cerfs d’os, rats de la peste et gargouilles à Vesper, lézards de cristal, araignées et méduses flottantes dans le donjon, chiens robots, chats holographiques et colibris mécaniques dans le labo. Tu les croises plusieurs fois plus souvent chez elles, et ailleurs ce sont des invitées rares. La météo change aussi la distribution.

### Guide de terrain

Clique sur le livre ouvert en haut à droite de la carte. Le guide a trois parties : « Forêt » avec 33 espèces, « Ciel » avec 21 et « Rivière » avec 18. Sous chaque nom, un indice dit où et quand rencontrer la créature. Choisis une fiche, et la caméra montre l’invitée entourée d’étoiles. Elle reste 14 secondes, même dans un lieu où on ne la voit pas d’habitude. En « Image fixe », l’invitée reste jusqu’au prochain appel, à un changement de projet ou au retour de l’animation.

Pendant que le guide est ouvert, l’animation de la carte est en pause. Seuls les huit portraits de la page ouverte sont mis à jour, quatre dans un panneau étroit, au plus huit fois par seconde. Les changements de statut d’Orca continuent de fonctionner.

[Tableau de l’équipe](board.png) · [Forêt à l’heure dorée](forest.png) · [Guide de terrain](guide.png) · [Cuisine](kitchen.png) · [Archives stellaires](library.png) · [Nuit des lanternes](night.png) · [Vesper](vesper.png)

### Scènes

- Les héros travaillent longtemps à leur place. D’habitude ils s’éloignent un instant vers un objet de leur zone, et ne vont que rarement dans une autre pièce pour une pause. Quand un héros est sorti, son métier continue de s’animer à son poste.
- La vitesse de marche dépend de l’effort de raisonnement. En `high`, `xhigh` et au-dessus, un héros marche plus vite, et à partir de `xhigh` il inspecte aussi sa zone plus souvent. En `low` et `minimal`, il prend son temps. Ceux qui se reposent ou attendent sont les plus lents.
- Chaque métier a sa place, avec un sol et des meubles dans le style de la carte.
- Deux robots serveurs se partagent le service. Ils roulent jusqu’aux héros et aux habitants et proposent une boisson, acceptée ou refusée. Clique sur un serveur pour commander un thé au héros sélectionné.
- Un troisième robot sert de corbeille à papier. Il se tient près de la table de commandement, ouvre son couvercle et attrape les feuilles froissées en plein vol. Pendant qu’il se recharge, le papier tombe par terre, et il le ramasse ensuite.
- La batterie des robots est réelle et se vide en route. La station de la grande salle les recharge et prépare les boissons. Si les deux serveurs sont à plat, il faut attendre sa boisson. Les robots ne sortent jamais des bâtiments.
- Le bouton clé à molette de la démo joue une panne. Un héros renverse une potion et le robot de nettoyage essuie la flaque. Dans la démo, la scène se répète parfois d’elle-même. En direct, elle ne démarre que sur un signe clair d’erreur dans les données d’Orca.
- Le bouton bulle de la barre supérieure affiche et masque les répliques.

Onze endroits de la carte réagissent à un clic. Sous le pointeur, un cadre en pixels dans le style du lieu les entoure.

| Endroit | Où | Ce qui se passe |
| --- | --- | --- |
| Étagère à trophées | À droite de la table de commandement | L’historique des tâches terminées en une semaine |
| Carte des zones | Grande salle, sur la table de commandement | La caméra va dans la zone choisie |
| Cloche | Grande salle, sur la table de commandement | La caméra trouve qui t’attend |
| Tableau de l’équipe | Grande salle, à gauche de la table de commandement | Il s’ouvre en grand, et l’un des meneurs s’en approche sur la carte |
| Porte de lune | Grande salle, derrière la table du duo de tête | Chaque lieu a son effet : le vent apporte des feuilles dans la guilde, le vitrail s’allume et des corbeaux s’envolent à Vesper, des papillons lumineux se dispersent dans le donjon, des carpes de lumière sortent d’un portail dans le labo |
| Maquette des planètes | Observatoire | Les planètes font un tour rapide |
| Soufflet | Forge. Dans le donjon et le labo, clique sur le foyer lui-même | Le feu s’embrase |
| Vitrail avec une planète | Bibliothèque, au-dessus de l’escalier | Les archives de tous les agents s’ouvrent |
| Chat | Bibliothèque, sur une étagère | Il s’étire, et des cœurs apparaissent au-dessus de lui |
| Clairière ouest | Orée du bois | Des baies apparaissent dans l’herbe et des animaux viennent manger |
| Clairière est | La forêt à droite de l’observatoire | Des baies apparaissent et la partie de chat s’interrompt un moment |

Dans le donjon et le labo, les pièces ont d’autres noms mais la même disposition. Dans la vue de toute la carte, ces endroits ne sont pas cliquables, zoome donc d’abord sur une pièce. En « Image fixe », un message propose d’activer l’animation. Le tableau s’ouvre aussi en « Image fixe ». Les autres scènes sont décoratives, et aucune n’agit sur les agents.

### Décor

Le monde est dessiné sur Canvas, sur une grille de 96 × 72 tuiles de 16 pixels. Tous les graphismes sont créés par le code du projet, sans images tierces. La disposition est commune, tandis que les murs, les meubles, les plantes et les alentours diffèrent dans chaque lieu.

| Lieu | Objets différents | Uniquement ici | Placés sur la carte |
| --- | --- | --- | --- |
| Guilde | 190 | 97 | 366 |
| Vesper | 188 | 98 | 353 |
| Donjon | 159 | 133 | 359 |
| Labo | 172 | 146 | 360 |

Les quatre lieux ont 570 variantes d’objets au total, dont certaines apparaissent dans plusieurs. « Uniquement ici » signifie qu’aucun autre lieu n’a ce dessin. Une variante est comptée une fois, et seulement si son dessin diffère : les couleurs sombres de Vesper ne comptent donc pas à elles seules. Les murs, les sols et les guirlandes ne sont pas comptés. Les animaux, les héros et les lanternes qui se balancent au vent non plus. Tu peux vérifier la première et la dernière colonne depuis le dossier du projet.

```bash
node -e "eval(require('fs').readFileSync('plugin/panel/world.js','utf8'));for(const r of ['guild','vesper','cave','lab']){const i=HubWorld.inventory(r);console.log(r,i.count,i.placed)}"
```

Le fond est construit une fois au changement de lieu. Un changement de météo ne recalcule que sa lumière. Dans WebKit sans accélération vidéo, cela a pris de 72 à 94 ms, et la construction du fond de 0,3 à 0,6 s. Les chiffres dépendent de l’ordinateur. En « Auto », la lumière de la phase suivante est préparée à l’avance par petites portions. Pendant l’animation, les personnages, les cimes visibles, les animaux, la météo, les effets et la mini-carte sont mis à jour.

Les livres, les plans, les lettres et les cartes sur les tables sont symboliques. Les données se trouvent sur le tableau de l’équipe et l’étagère à trophées. Ils ne montrent jamais le contenu des documents du projet.

L’image est construite en pixels physiques de l’écran, les héros et les animaux restent donc nets à tout niveau de zoom et sur les écrans à haute densité.

## Ce que montre le tableau de bord

La recherche porte sur le nom, la tâche, le métier, l’agent, la branche et le modèle. Clique sur les compteurs pour filtrer par statut. La liste se trie par priorité, heure du changement de statut, durée ou nom. Les filtres de modèles et de branches apparaissent quand il y a le choix. « Réinitialiser » rend toute la liste.

La flèche d’une ligne ouvre les détails, les événements récents et les liens. Clique sur le nom d’un agent lié ou sur un événement du journal pour retrouver le héros sur la carte. Survoler une ligne met le héros en évidence s’il est visible.

Les compteurs et la liste des tâches couvrent toute l’équipe du projet. La carte montre jusqu’à 18 héros à la fois, plus l’Orchestrateur et le Conseiller. Les flèches du bas mènent aux autres. « En attente » couvre l’attente d’une réponse et le blocage, « Au repos » signifie un tour terminé. Un statut inconnu est visible dans la liste commune. Survole une ligne pour lire en entier un long titre de tâche.

La ligne d’une tâche montre aussi le modèle, l’effort de raisonnement et l’outil en cours quand ces données existent. Un tiret signifie que la source ne les a pas transmises. Camerata ne devine jamais le modèle ni l’effort.

La durée se compte depuis le début d’un statut si Orca en a transmis l’heure. La mention du temps observé indique le temps écoulé depuis que Camerata a vu ce statut pour la première fois. Le journal montre les premiers statuts vus et les changements suivants. La mémoire garde jusqu’à 50 événements par projet pour les 36 dernières salles ouvertes. Fermer la page efface le journal.

### Chronique du jour

Le bouton horloge dans l’en-tête des événements ouvre la chronique des dernières vingt-quatre heures. Chaque héros a une bande : verte pour le travail, jaune quand il t’attend, bleue pour le repos. Les étoiles marquent les tours terminés. Les totaux sont en haut : combien de tours sont terminés, combien de temps ont duré le travail et l’attente, qui a travaillé le plus longtemps. Une courte relecture rejoue la journée sur la carte en 16 secondes, et le curseur mène à n’importe quelle heure.

La chronique est stockée sur cet ordinateur pour chaque projet : l’heure, une empreinte du héros et un statut, jusqu’à 480 enregistrements. Elle ne contient ni tâches ni textes. Quand Camerata est fermée, elle ne voit rien, la bande a donc un trou. La démo montre un exemple et n’enregistre rien.

[Chronique du jour](shift.png)

### Mode compact

Le bouton de la barre supérieure ne laisse qu’une petite carte vivante, les compteurs et une ligne par agent, avec ceux qui attendent en haut. La fenêtre Linux se rétrécit d’elle-même à 380 pixels et reprend ensuite sa taille. Dans le panneau d’Orca et dans une fenêtre avec `--demo`, tu règles la largeur toi-même, et le bouton apparaît en dessous de 620 pixels.

### Une salle par dépôt

Toutes les branches et tous les worktrees d’un dépôt partagent une salle. La marque `⑂` d’une ligne indique la branche de l’agent. Les dépôts de machines différentes restent séparés, et un dossier sans Git a sa propre salle. Les projets où quelqu’un t’attend sont en tête de liste. Les noms, les apparences et les rôles, ainsi que le lieu et la météo choisis auparavant pour des branches séparées, sont transférés une fois dans la salle commune.

### Écran du terminal

Clique sur l’icône de terminal dans la ligne d’un agent. Un clic droit sur la ligne ou sur le héros fonctionne aussi. Une fenêtre s’ouvre avec les dernières lignes de son terminal, 60 au plus. Tant qu’elle est ouverte, le texte est mis à jour environ toutes les secondes et demie.

- La fenêtre ne fait qu’afficher du texte. Elle n’a pas de champ de saisie, et rien ne peut être envoyé à l’agent.
- Le texte n’est enregistré nulle part et n’entre pas dans le journal des événements. À la fermeture, la lecture s’arrête et le contenu est effacé.
- Si le terminal est fermé, si l’agent est passé dans un autre projet ou si l’écran est inaccessible, la fenêtre l’indique.
- L’écran d’un terminal peut contenir des mots de passe, des clés et des données personnelles. Camerata ne les reconnaît pas et ne les masque pas. N’ouvre pas cette fenêtre pendant un partage d’écran.

Il n’y a pas d’icône s’il n’y a rien à lire. La démo n’a pas de terminaux, et la fenêtre Linux n’atteint pas les terminaux d’autres machines.

### Poste de travail

Avec le placement automatique, Camerata répartit l’équipe dans cinq zones et donne une légère priorité à la salle centrale. L’Orchestrateur et le Conseiller comptent comme des places du centre. Si possible, le cuisinier reçoit la cuisine et le bibliothécaire les archives. Un choix manuel l’emporte toujours.

Clique sur un héros pour ouvrir sa fiche et appuie sur « Attribuer un poste ». Tout le hub s’ouvre avec 18 places. La place sous le pointeur s’éclaire, et une étiquette nomme la zone et la personne qui s’y trouve. Un clic affecte l’agent, qui s’y rend aussitôt. Annule avec le bouton ou Échap.

- Le métier ne change pas, l’animation s’adapte à la place. En haut, un héros regarde plus souvent dans le télescope, au jardin il se réchauffe près du feu.
- L’agent va toujours à la bibliothèque, prendre un café et travailler sur un canapé.
- Si la place appartenait à un autre agent, celui-ci repasse au choix automatique. « Auto » dans la fiche retire l’affectation.
- L’Orchestrateur et le Conseiller travaillent à la table de commandement. Pour leur donner une autre place, passe leur rôle à un rôle ordinaire.

### Rôle, modèle et effort à la main

Ouvre la fiche d’un héros avec le crayon.

- « Rôle dans la salle » peut être automatique, Orchestrateur, Conseiller ou simple exécutant. Un choix manuel l’emporte sur l’automatique. Chaque salle a un Orchestrateur et un Conseiller, l’ancien titulaire devient donc un simple exécutant.
- « Modèle » et « Raisonnement » comblent les lacunes en direct. Si Orca transmet une valeur, c’est elle qui s’affiche. La démo garde le texte que tu as saisi.

En général, tu n’as pas besoin de remplir le modèle et l’effort, car Camerata les trouve dans les journaux de session de cet ordinateur. Ces champs ne changent que les étiquettes et les places à la table. Les réglages des agents dans Orca restent les mêmes.

## Web et fenêtre séparée

Il te faut Python 3.10 ou plus récent. Ouvre un terminal dans le projet décompressé. Sous Windows, tu peux utiliser `py -3` à la place de `python3`.

```bash
python3 launch.py --window --demo
python3 launch.py --web
python3 launch.py --window --interval 15
```

La première commande ouvre le fichier autonome. La deuxième montre ton équipe Orca dans un navigateur. La troisième ouvre une fenêtre séparée mise à jour toutes les 15 secondes. Si aucun navigateur adapté à une fenêtre séparée n’est trouvé, un onglet ordinaire s’ouvre. Pour une vue compacte, rétrécis la fenêtre à 620 pixels ou moins.

Pour une équipe en direct, lance Orca. La commande par défaut est `orca-ide` sous Linux et `orca` ailleurs. Si la CLI est installée séparément, indique son chemin dans `ORCA_CLI_COMMAND`. Sans paramètres, le lanceur choisit GTK sous Linux et le mode fenêtre sur les autres systèmes.

**Accès local.** Garde le terminal ouvert tant que tu utilises les données d’Orca, et appuie sur Ctrl+C pour arrêter. Le serveur n’accepte de connexions que sur `127.0.0.1`. Chaque lancement crée un nouveau lien avec une clé d’accès. Ne le transmets pas et ne le montre pas en diffusion. Les titres de tâches et les noms de projets peuvent contenir des informations privées. Le mode web n’a ni écran de terminal ni citations des sessions. Il ne prend que le nom du modèle et l’effort dans les journaux de session, et cela demande Linux. Les données sont mises à jour tant que l’onglet est visible et que le mode en direct est choisi. Les réglages appartiennent au profil du navigateur et au port 47653. Si le port est occupé, la page reçoit une autre adresse et des réglages séparés.

Le mode web a été testé dans WebKitGTK sous Linux. Windows et macOS passent par la bibliothèque standard de Python. La fenêtre séparée et la connexion à Orca restent à tester sur ces systèmes.

## Fenêtre Linux

Lance `./launch.py` depuis le dossier du projet. Il faut le Python 3 du système, PyGObject, GTK 3, WebKitGTK 4.0 ou 4.1 et l’accès à une session graphique.

| Option | Rôle |
| --- | --- |
| `--demo` | Démo sans contacter Orca |
| `--interval 30` | Intervalle de mise à jour en secondes, 10 par défaut, 5 au minimum |
| `--terminal-signals` | Lire aussi les balises de modèle et les codes de sortie sur les écrans des terminaux |

Le chemin de la CLI peut être défini dans `ORCA_CLI_COMMAND`. Les branches d’un dépôt partagent une salle. Les appels réguliers s’arrêtent quand la fenêtre est réduite ou dans la démo. Après une erreur de connexion, tu peux passer à la démo à la main.

### D’où viennent les données en direct

| Données | Source |
| --- | --- |
| Espaces de travail, tâches, statuts, outil | `orca-ide worktree ps --limit 500 --json` à chaque mise à jour |
| Orchestrateur, Conseiller et liens | Le lien entre panneaux parent et enfant dans la même réponse |
| Modèle et effort | Les données de l’agent, une session locale de Claude Code, Codex ou Antigravity CLI, puis les détails du worker dans Orca |
| Écran du terminal | À la demande dans la fenêtre d’affichage, et aussi pour les répliques et les signaux facultatifs |
| Courtes répliques | Le statut, le dernier message de l’assistant ou une ligne de progression marquée sur l’écran d’un terminal local |
| Panne | Un tour en échec ou un code de sortie non nul |

Les données ont des limites.

- La fenêtre se met à jour par intervalles, des changements de statut rapides entre deux requêtes peuvent donc passer inaperçus.
- Sans correspondance exacte de session, Camerata ne devine ni le modèle ni l’effort. Les journaux locaux ne servent pas pour les machines distantes.
- Sans agents enfants, Camerata installe elle-même deux agents à la table de commandement et retient leurs places. Tu peux les changer dans la fiche. Sans données de liens, il peut n’y avoir ni arcs ni messagers entre les héros.
- Le statut `done` ne signifie pas que les tests ont réussi. Il indique seulement la fin d’un tour.

### Confidentialité

La fenêtre GTK n’utilise ni service HTTP ni API externe, n’écrit pas d’instantanés sur le disque et n’envoie aucune commande aux agents.

La CLI peut inclure des morceaux de conversation dans sa réponse. Par défaut, l’adaptateur écarte les prompts et les réponses. La fenêtre reçoit les titres, les identifiants, les statuts, les métadonnées et les messages de progression. Un titre de tâche peut contenir une partie de ton prompt.

**Journaux de session.** Les fichiers de `~/.claude/projects` et `~/.codex/sessions` servent pour Claude Code et Codex. Pour Antigravity CLI, seule la fin du dernier enregistrement `gen_metadata` de `~/.gemini/antigravity-cli/conversations/<id>.db` est lue, en lecture seule. Si l’agent n’a pas transmis d’identifiant de session, la fenêtre Linux peut aussi reconnaître l’unique base ouverte par le processus de l’agent. Avec un format inconnu ou sans prise en charge de SQLite, un tiret reste affiché.

**Répliques.** Activées par défaut. Le bouton bulle en haut coupe à la fois l’affichage et les requêtes en arrière-plan. Pendant que tu regardes, le plugin prend le dernier message de l’assistant, vieux de 10 minutes au plus, dans les journaux locaux de Codex et de Claude Code, et tient compte du statut d’Orca. Les courtes phrases entre deux commandes n’arrivent pas toujours dans le journal, il lit donc aussi à tour de rôle les écrans des agents locaux au travail, un écran toutes les quelques secondes, jusqu’à 60 lignes. Le texte le plus récent s’affiche. Dès qu’une nouvelle mission commence, les paroles de la précédente ne s’affichent plus. La fenêtre Linux obtient ses données par la CLI d’Orca et vérifie jusqu’à 60 lignes d’un terminal local par mise à jour. Seules des lignes de progression ou des messages d’agents sélectionnés sont montrés. Ils restent dans la mémoire de la fenêtre ouverte et ne sont enregistrés ni dans les réglages ni dans le journal des événements. Coupe les répliques avant de partager ton écran.

Jusqu’à trois bulles peuvent apparaître à la fois au-dessus des héros, y compris dans la vue de toute la carte. Un clic ouvre un extrait de 900 caractères au plus. Une bulle reste normalement 12 secondes. Un nouveau message du même agent ne l’interrompt pas avant 10 secondes, et si plusieurs sont arrivés entre-temps, le dernier apparaît. Si un agent continue de travailler, une phrase peut se répéter. Tu peux réduire la fréquence dans le panneau de l’équipe. Il n’y a pas de répliques sans texte adapté, en « Image fixe » ou hors de la carte visible.

L’adaptateur masque les répliques et les citations qui contiennent un lien, une longue chaîne ressemblant à une clé ou des mots comme « password » et `token`. Les en-têtes de clés privées et les jetons Telegram et GitLab sont masqués aussi. C’est une simple vérification par indices, elle ne garantit pas qu’aucun secret ne passe.

**Affichage du terminal.** Une fenêtre séparée de 60 lignes s’ouvre sur un clic. La commande n’accepte que les terminaux qu’Orca a listés dans la salle ouverte. Un brouillon non envoyé dans la ligne de saisie n’est pas demandé à part, mais le texte tapé peut être visible sur l’écran lui-même.

**`--terminal-signals`.** Un mode à part, indépendant des répliques. À chaque mise à jour, il lit l’écran d’un terminal du projet choisi, jusqu’aux 60 dernières lignes. L’adaptateur cherche les balises `model` et `effort` et un code de sortie clairement non nul. Le reste est écarté et n’arrive jamais dans la fenêtre. Une couleur rouge ou le mot « error » ne comptent pas comme une panne. Un code de sortie peut rester à l’écran après une commande précédente.

## Dans Orca

Testé dans Orca 1.4.320. Il faut une version avec Host API 1.10. Le plugin a son propre dépôt, une seule commande l’installe donc.

```bash
orca plugin install b00tiful/camerata-orca
```

Sous Linux, la commande est `orca-ide`. Le premier appel peut renvoyer `approval_required`. Vérifie les droits demandés et lance la commande d’approbation qu’Orca affiche pour cette version des fichiers. Lors d’une installation ultérieure avec les mêmes droits, Orca garde l’approbation, de nouveaux droits en demandent une nouvelle. Au besoin, active les plugins dans les réglages d’Orca.

Tu peux aussi installer depuis le dossier du projet.

```bash
orca-ide plugin inspect ./plugin --json
orca-ide plugin install ./plugin --json
```

`orca-ide plugin uninstall local.camerata` retire un plugin installé depuis le dossier. Une copie venue de GitHub a un autre identifiant, et ses réglages et ses archives sont stockés à part.

Choisis l’étoile Camerata dans le panneau de droite. Pour un grand onglet, ouvre `room.camerata` dans l’éditeur d’Orca. Dans d’autres projets, tu peux créer ton propre fichier vide avec l’extension `.camerata`. Le plugin ne modifie jamais son contenu.

Les deux vues dans l’IDE suivent l’espace de travail actif. Changer de projet dans Orca change de salle. Le panneau montre l’équipe de tout le dépôt et s’abonne à `agent.status.changed` et `workspace.changed`. Un panneau latéral masqué est fermé par `whenHidden: close`. Le plugin demande quatre autorisations.

- `agent:read` pour les statuts et la liste des agents
- `workspace:read` pour la liste des branches, le contexte et les changements d’espace de travail
- `terminal:read` pour l’affichage du terminal et les courtes répliques
- `storage:own` pour les apparences et les réglages

Le profil est `trusted-worker`. Rassembler les branches et lire un terminal n’est possible que par un worker, un processus Node.js séparé avec les droits de ton compte utilisateur. Les autorisations ci-dessus ne limitent que les appels à Orca, lis donc [plugin/worker.ts](plugin/worker.ts), [plugin/sessions.ts](plugin/sessions.ts) et [plugin/progress.ts](plugin/progress.ts) avant d’installer. Le worker n’écrit pas dans les terminaux, ne lance ni commandes ni agents et n’utilise pas le réseau. Les données locales servent pour le modèle, l’effort et les répliques. Seuls des codes d’erreur arrivent dans le journal. Avant chaque lecture, le worker vérifie de nouveau que l’agent appartient au dépôt ouvert.

Si le worker n’a pas répondu, le panneau montre les agents de la branche ouverte et en donne la raison. Si certaines branches n’ont pas répondu, un avis l’indique.

Si Orca n’a transmis aucun lien entre agents, le duo de tête est choisi selon l’ordre des terminaux. C’est une supposition, facile à corriger. Le rôle, le modèle et l’effort se règlent dans la fiche d’un héros ou avec des balises dans le titre de la tâche.

En direct, c’est Orca qui fixe les statuts. Dans la démo, les statuts, les modèles, les titres de tâches et les documents sont inventés. Le métier d’un héros définit l’animation de travail et ne décrit pas une commande précise. Un point d’interrogation et un point d’exclamation représentent `waiting` et `blocked`. Une tasse signifie la fin d’un tour.

## Balises de l’orchestrateur

Si tu peux modifier le titre d’une tâche ou d’un terminal, tu peux y mettre des balises. Elles fonctionnent si Orca les transmet dans `title` ou `task.title`. Inutile de les ajouter à un prompt utilisateur. Les balises sont masquées dans la liste des tâches.

| Balise | Rôle |
| --- | --- |
| `[look:111120]` | L’apparence d’un héros |
| `[role:lead]`, `[role:aide]` | Orchestrateur ou Conseiller |
| `[model:nom]`, `[effort:high]` | Le modèle et l’effort, si Orca ne les a pas transmis |
| `[say:Je lance les tests]` | Une courte phrase au-dessus du héros |
| `[exit:1]` | Un signe clair de panne avec un code non nul |

Le premier code d’apparence valide est gardé pour la session. Un choix manuel est prioritaire. Sans balise, l’apparence est calculée localement à partir des identifiants de la salle et de la session. S’il n’y a pas d’identifiant de session, celui du terminal ou du panneau est utilisé. Quand ils changent, l’apparence peut changer.

Les six positions du code choisissent des variantes, comptées à partir de zéro.

| Position | Réglage | Variantes |
| --- | --- | --- |
| 1 | Cheveux | 0 ébouriffés, 1 tresses, 2 queue-de-cheval, 3 carré, 4 pointes, 5 boucles |
| 2 | Couleur | 0 cuivre, 1 givre, 2 corbeau, 3 lilas, 4 menthe, 5 blé |
| 3 | Vêtements | 0 armure, 1 robe, 2 veste, 3 cape |
| 4 | Palette | 0 grenat, 1 violette, 2 lagon, 3 pin, 4 ambre, 5 saphir |
| 5 | Accessoire | 0 aucun, 1 lunettes, 2 chapeau pointu, 3 casque audio, 4 couronne, 5 oreilles, 6 cornes, 7 toque, 8 béret à plume, 9 diadème ailé |
| 6 | Teint | 0 pêche, 1 miel, 2 bronze, 3 cacao |

Le familier ne fait pas partie du code d’apparence. Chaque héros en reçoit un au hasard, mais toujours le même. Tu peux le changer ou le retirer dans la fiche. Il y en a neuf, par exemple un esprit du feu, un livre volant et un petit dragon.

Le tableau de bord lui-même n’appelle aucun modèle. Un orchestrateur peut choisir une courte balise au cours d’une tâche déjà lancée. Rien n’est attribué automatiquement.

## Où sont stockés les réglages

Le panneau et l’onglet d’Orca utilisent le stockage du plugin. La fenêtre GTK et la démo dans le navigateur utilisent leur propre stockage local. Les changements ne sont pas synchronisés entre eux. Pour transférer une apparence, saisis le même code à la main. Certains navigateurs limitent l’enregistrement pour les fichiers locaux.

## Références visuelles

La direction commune du vent pour les plantes et les étoffes, les vitesses différentes des plans proches et lointains et la fête des lumières s’inspirent du [jour venteux](https://terraria.wiki.gg/wiki/Windy_Day), de la [parallaxe](https://terraria.wiki.gg/wiki/Parallax) et de la [nuit des lanternes](https://terraria.wiki.gg/wiki/Lantern_Night) de Terraria. L’ambiance de Vesper doit beaucoup aux jeux gothiques comme Bloodborne. Tous les graphismes du projet sont originaux.

## Construction et tests

Toutes les commandes fonctionnent hors ligne. Lance-les depuis le dossier du projet. Après des changements dans `plugin/panel`, construis d’abord `camerata.html`, sinon `tests/app.cjs` signale que le fichier n’est pas à jour.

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

`tests/world.cjs` joue 20 minutes dans chacun des quatre lieux. Il vérifie combien de temps les héros passent à leur poste, dans leur zone et en dehors. Au plus 0,12 % des pas peuvent traverser des meubles et 3 % d’autres héros. Il vérifie aussi que les objets sont accessibles, comment les oiseaux se déplacent et que les animations miniatures de travail apparaissent.

`tests/scenery.cjs` s’assure que les bateaux restent en eau libre, que les objets ne sont pas imbriqués les uns dans les autres et que les animaux ne marchent pas sur les parasols, les étals et les toits. `tests/service.cjs` vérifie les services, la batterie et les trajets des robots. `tests/motion.cjs` vérifie l’animation, les portraits d’animaux et que les animaux de chaque lieu restent surtout sur leur carte.

`tests/light.cjs` parcourt un cycle complet de lumière dans chaque lieu. Il vérifie les transitions douces, le panorama au-delà de la carte, la durée d’affichage des répliques, l’étagère à trophées et l’ambiance sombre de Vesper.

La dernière commande utilise GJS avec Cairo et enregistre toute la carte dans `world.png`. Tu peux indiquer un lieu et un chemin, par exemple `gjs scripts/preview.js cave archive.png`.

Pour les paquets locaux, lance `python3 scripts/bundle.py`. Le dossier `work/release-1.0.0/` reçoit la démo autonome, l’archive du plugin avec une salle d’exemple, l’archive des sources et les sommes SHA-256. Le script rassemble les fichiers d’une liste, ne publie rien et ne modifie pas l’index Git.

GitHub Actions lance la construction et les vérifications de l’interface, de l’animation, des déplacements et de Python sous Linux, Windows et macOS. Les vérifications par la CLI d’Orca se lancent à part, sur un ordinateur avec Orca.

Il y a deux outils supplémentaires.

- `python3 scripts/benchmark.py` mesure la fréquence d’images, le processeur et la mémoire dans WebKitGTK sans fenêtre. Il lui faut le paquet `psutil`. Le résultat dépend de l’ordinateur et de sa charge.
- `python3 scripts/letters.py` reconstruit la police des titres dans `letters.css`. Il lui faut `fontTools` et `brotli`. Une construction normale n’en a pas besoin.

L’interface et les réponses de la CLI ont été testées sur des données d’exemple. Après l’installation dans Orca, le panneau a montré les vrais agents du dossier ouvert. Les points suivants n’ont pas fait partie de cette vérification.

- La lecture de l’écran d’un terminal avec `--terminal-signals`
- Un clic sur l’icône de terminal dans Orca. Le gestionnaire lui-même est testé dans le kit de test d’Orca, et le trajet complet du clic au texte dans la fenêtre Linux
- Une salle commune à plusieurs branches dans le panneau d’Orca. Elle est testée sur des données d’exemple, et dans la fenêtre Linux sur un vrai dépôt avec des agents dans cinq branches
- Le son dans la fenêtre Linux et dans Orca
- La fluidité avec l’accélération matérielle

## Licence

Le code et les graphismes sont publiés sous la [licence MIT](LICENSE). La police Alegreya Sans fournie est sous la [SIL Open Font License 1.1](plugin/panel/Alegreya-LICENSE.txt). Pour signaler une vulnérabilité, consulte [SECURITY.md](SECURITY.md).
