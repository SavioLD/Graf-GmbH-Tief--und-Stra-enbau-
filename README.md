# Graf GmbH – Karriereseite LKW-Fahrer

Recruiting-Landingpage der **Graf GmbH Tief- und Straßenbau**, Dietingen.
Ausgeschriebene Stelle: **LKW-Fahrer (m/w/d) – Kipper im Baustellenverkehr**,
und ausschließlich diese. Keine weiteren Stellen, keine Initiativbewerbung,
keine Links auf andere Vakanzen.

Aufbau 1:1 nach der ALWA-Karriereseite (Topbar, Sticky-CTA mobil, Hero,
Vertrauensleiste, Stelle, Benefits, Ablauf, Zwischen-CTA, Bewerbung, FAQ,
Footer) – im CI von graf-bau.com.

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt)
- `bilder/` – Logo, Favicon, Hero-Foto; **hier das Bildmaterial für die Creatives ablegen**
- `.nojekyll` – GitHub Pages liefert die Dateien 1:1 aus

## Live schalten (GitHub Pages)

1. Repo-Settings → **Pages** → Source: **Deploy from a branch**, Branch: `main` / `/root`
2. Nach ein paar Minuten unter `https://saviold.github.io/Graf-GmbH-Tief--und-Stra-enbau-/` erreichbar

## CI

Farben und Schriften stehen ausschließlich im `:root`-Block oben in `index.html`.

| Variable | Wert | Herkunft |
|---|---|---|
| `--brand` | `#4b5f23` | Graf-Oliv – Buttons auf graf-bau.com, Logo-Balken |
| `--brand-900` | `#144632` | Graf-Dunkelgrün – Logo-Balken, Footer der Website |
| `--dark` | `#1b1f1d` | Anthrazit der Website-Kopfzeile |
| `--f-display` | Bebas Neue | Überschriften/Buttons auf graf-bau.com |
| `--f-body` | Red Hat Text | Fließtext auf graf-bau.com |

Logo: `bilder/graf-logo-weiss.webp` – Original von graf-bau.com, unverändert
(weißer Schriftzug, deshalb dunkle Topbar wie auf der Website).

## Vorfilterung (Screening)

Fünf Fragen, **eine pro Schritt**, danach die Kontaktdaten (6 Schritte).
Jede Auswahl springt automatisch weiter.

| # | Frage | Kategorie | Erfüllt bei |
|---|---|---|---|
| 1 | LKW-Führerschein | **Pflicht** | Klasse C oder CE |
| 2 | Erfahrung im Kipperbetrieb | **Pflicht** | bis zu 2 Jahre oder mehr (jede Kipper-Erfahrung) |
| 3 | Baustellenverkehr im Umkreis von ca. 50 km | **Pflicht** | „Ja, genau das suche ich“ |
| 4 | Schlüsselzahl 95 & Fahrerkarte | optional | beides vorhanden |
| 5 | Deutschkenntnisse | optional | sehr gut / gut |

Fragen 1–3 sind die vorgegebenen Anforderungen. Fragen 4 und 5 sind
stellentypisch ergänzt und nur optional.

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort. Freundlicher
  Hinweis, dass es aktuell nicht zum gesuchten Profil passt. Keine weiteren
  Schritte, keine anderen Stellen, **nichts geht an die Lead Table**.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter. Die
  Antwort wird mit dem Zusatz „(nicht erfüllt)“ übertragen, zusätzlich
  listet das Feld `nicht_erfuellt` die betroffenen Kriterien.

Konfiguration im `<script>` am Seitenende (`var QUESTIONS`). Eine Frage
umstellen: `pflicht:true/false`. Welche Antwort als erfüllt gilt, steht am
Radio-Input als `data-ok="1"`.

**Bewusst nicht enthalten:** Lebenslauf-Upload, Dateianhänge, Fragen zu
Alter, Herkunft, Gesundheit, Religion oder Familienstand (AGG).

## Mobile Laufruhe

Beim Schrittwechsel passiert ausschließlich ein Klassenwechsel – **kein**
`scrollTo`, **kein** `scrollIntoView`, **kein** `focus()`, kein Reload,
kein Hash-Sprung.

Alle Schritte, die Erfolgs- und die Abbruchansicht liegen per CSS-Grid in
**derselben Zelle**; inaktive sind nur unsichtbar. Die Karte ist dadurch von
Anfang an so hoch wie der höchste Schritt und ändert ihre Höhe nie –
Fortschrittsbalken und Weiter-Button stehen immer an derselben Stelle. Auch
die drei Abbruchtexte liegen schon beim Laden gestapelt vor, und die
Fehlermeldung (Netzwerkfehler) überlagert nur die Kopfzeile der Karte.

Getestet in Chromium mit Touch-Emulation und echten Finger-Taps auf
Koordinaten (ohne automatisches Scrollen des Testwerkzeugs), je Gerät:
qualifizierter Durchlauf bis zur Bestätigung, K.-o. bei Frage 1, K.-o. bei
Frage 3.

| Gerät / Viewport | Karte (oben–unten) | Scroll-Events Frage 1 → Bestätigung | Höhe konstant |
|---|---|---|---|
| iPhone SE 1. Gen 320 × 568 | 66–553 px | 0 | ja |
| iPhone SE 2/3 in Safari 375 × 553 (mit Leisten) | 66–540 px | 0 | ja |
| Android 360 × 640 | 66–540 px | 0 | ja |
| 375 × 667 | 66–540 px | 0 | ja |
| iPhone 13 390 × 844 | 66–522 px | 0 | ja |
| Pixel 7 412 × 915 | 66–523 px | 0 | ja |
| iPhone 11 414 × 896 | 66–523 px | 0 | ja |

Jeder Schritt passt auf allen getesteten Geräten vollständig ins Bild.

## Lead Table

Bewerbungen gehen an den **Ländle-Kompass-Eingang** der Kachel – die URL
steht in `index.html` an genau einer Stelle:

```js
var WEBHOOK_URL = "https://recruiting.laendle-digital.com/api/eingang/ek_…";
```

Der Endpunkt nimmt nur `POST` an und erlaubt Anfragen von jeder Domain
(CORS `*`, `Content-Type: application/json`) – die Seite sendet direkt von
GitHub Pages aus. Ist das Feld leer, wird **nichts** gesendet und der
Bewerber sieht einen Hinweis mit der Telefonnummer.

Gesendet wird **nur** bei vollständiger, qualifizierter Bewerbung
(`POST`, `Content-Type: application/json`). K.-o.-Abbrüche verlassen die
Seite nie.

Payload – **jedes Feld genau einmal**, Vor- und Nachname getrennt,
**kein** `name`/`fullname`/`vollstaendiger_name`:

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max.mustermann@beispiel.de",
  "stelle": "LKW-Fahrer (m/w/d)",
  "fuehrerschein": "Klasse CE",
  "kipper_erfahrung": "Mehr als 2 Jahre",
  "baustellenverkehr": "Ja, Baustellenverkehr im Umkreis von 50 km passt",
  "schluesselzahl_95_fahrerkarte": "Nein, beides nicht (nicht erfüllt)",
  "deutschkenntnisse": "Sehr gut / Muttersprache",
  "nicht_erfuellt": "Schlüsselzahl 95 & Fahrerkarte",
  "datum": "14.12.2026",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriere-Landingpage Graf",
  "seite": "https://…"
}
```

Die Feldnamen folgen der Konvention der bestehenden Lead-Table-Anbindungen
derselben Agentur (ALWA, Schanbacher): `vorname`, `nachname`, `telefon`,
`email` als Standardfelder, alles Weitere als Zusatzfelder.

**Live-Test (14.12.2026):** Ein Testeintrag wurde über die Seite selbst
abgeschickt (Herkunft `saviold.github.io`, Handy-Emulation): genau ein
`POST`, vom Kompass angenommen, Erfolgsansicht erschienen. Im gesendeten
Body stehen Vorname, Nachname, Telefon und E-Mail je **genau einmal** im
eigenen Feld, kein Sammelfeld. Erkennbar an „TEST Testeintrag bitte
loeschen“, Telefon `0000 000000`, `test@example.com` – bitte im Kompass
löschen.

Die Kompass-Oberfläche selbst ist login-geschützt; dass die Felder dort
korrekt einsortiert sind, lässt sich nur im Kompass bzw. in der Lead Table
sehen.

## Bildmaterial

| Datei | verwendet für |
|---|---|
| `graf-logo-weiss.webp` | Topbar, Hero, Footer (Original von graf-bau.com) |
| `graf-favicon.webp` | Favicon (Original von graf-bau.com) |
| `graf-lkw-kipper.jpg` | Hero-Hintergrund (Foto aus dem Briefing) |

Für die Creatives (Schritt 2) das Bildmaterial einfach zusätzlich in
`bilder/` hochladen.

## Noch zu prüfen

- Testeintrag im Kompass ansehen (Name/Telefon/E-Mail je einmal?) und löschen.
- **Vollzeit** ist angenommen (Tag, Structured Data) – bitte bestätigen.
- „Kein Fernverkehr“ ist aus der Vorgabe „Baustellenverkehr im Umkreis von
  50 km“ abgeleitet.
- Benefits stammen 1:1 von graf-bau.com/karriere.
- Impressum und Datenschutz verlinken auf graf-bau.com.
- Analytics-Snippet wie auf der ALWA-Seite (`analytics.laendle-digital.com`,
  `data-website-id="graf_gmbh"`) – ID bei Bedarf anpassen oder entfernen.
