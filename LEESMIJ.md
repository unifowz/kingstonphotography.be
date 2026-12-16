# Kingston Photography beheren

## Lokaal bekijken

Open `index.html` voor de laatst opgeslagen versie. Met Python 3.9 of nieuwer kun je ook dubbelklikken op `START.bat` of `python update_albums.py --serve` uitvoeren. Vernieuw de pagina om de fotomappen opnieuw in te lezen. Stop de server met Ctrl+C.

De site ondersteunt computers, tablets en telefoons. Kies op de computer een omslagfoto met de pijltjes of de miniaturen. Klik op de albumnaam om de reeks te openen. Beweeg in Portfolio over een foto voor meer beelden of kies Index voor de lijst. Elk album heeft een eigen deelbare link.

In de fotoviewer blader je met de pijltjestoetsen of de miniaturen. Home en End gaan naar het eerste en laatste beeld. Klik om in te zoomen en beweeg de muis om de details te bekijken. Met F vult de foto het venster. Escape sluit eerst de zoom, dan de vergrote weergave en daarna de viewer.

Op de telefoon open je de navigatie met de menuknop. Veeg op de startpagina horizontaal over de omslagfoto om van album te wisselen. In Gallery kun je over een albumhoes vegen om meer beelden te zien of erop tikken om het album te openen. Veeg in de fotoviewer om te bladeren. Tik om in te zoomen, sleep om de details te bekijken en tik opnieuw om uit te zoomen.

## Albums publiceren

1. Maak voor elk album een map in `albums/`. Plaats daarin rechtstreeks JPG-, JPEG-, PNG-, WebP-, AVIF- of GIF-bestanden. Gebruik bij voorkeur JPG of PNG zodat het fotorooster de juiste afmetingen kent. Nummer de foto's voor een vaste volgorde. Als je een map hernoemt, verandert ook de link.
2. Installeer desgewenst eenmalig Pillow met `python -m pip install Pillow`. Voer `python make_previews.py` uit om kleine WebP-bestanden aan te maken. De originelen blijven behouden.
3. Dubbelklik op `UPDATE-ALBUMS.bat` of voer `python update_albums.py` uit. Het script maakt `albums.js` opnieuw aan. Zonder recente voorvertoning gebruikt de site de originele foto.
4. Upload `index.html`, `styles.css`, `script.js`, `albums.js` en de volledige mappen `assets/`, `albums/` en `previews/`. Haal verwijderde foto's en hun voorvertoningen ook van de server.

Behoud de afzonderlijk gehoste racegalerijen en de pagina's voor portretten, landschappen en straatfotografie. De paden staan in [README.md](README.md). Werk de verwijzingen in `index.html` bij als die pagina's verhuizen.

## Selectie en cijfers

Nieuwe mappen verschijnen automatisch. In `editions` bovenaan `script.js` kun je de volgorde, titel, omslagfoto, extra beelden en openingsfoto instellen. Gebruik bij `folder` de exacte mapnaam en bij `cover`, `sequence` en `feature` de bestandsnaam zonder extensie. De uitsneden van de openingsfoto's staan in `styles.css`. De drie maskers in `index.html` horen bij de originele uitsneden van `DSC00636`, `DSC06165` en `DSC00842`. Pas ook de sociale voorvertoning aan bij een nieuwe openingsfoto.

De teller telt de lokale foto's en albums. Elk album met een ingevuld veld `circuit` telt als één raceweekend. Gebruik voor hetzelfde circuit steeds dezelfde schrijfwijze. De zes lokale albums bevatten samen 554 foto's. Vijf raceweekenden vonden plaats op vier circuits. Gjerdrum telt alleen mee voor de foto's en albums.

De contactgegevens en publicaties staan in `index.html`. De boekingslink opent het e-mailprogramma van de bezoeker.
