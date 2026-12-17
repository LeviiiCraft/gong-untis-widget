<div align="center">

# 🔔 Gong

**Dein WebUntis-Stundenplan als Widget auf dem iPhone.**
Mit Ausfällen, Klausuren und Countdown bis Schluss.

[![Tests](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml/badge.svg)](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml)
[![Version](https://img.shields.io/github/package-json/v/LeviiiCraft/gong-untis-widget?label=Version&color=FFC93C)](CHANGELOG.md)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue)](LICENSE)
![Scriptable](https://img.shields.io/badge/f%C3%BCr-Scriptable-2B1D00)

![Verschiedene Gong-Widgets](docs/widgets.png)

[Installieren](#installieren) · [Ansichten](#ansichten-und-designs) · [Datenschutz](#datenschutz) · [Mitmachen](#mitmachen) · [English](#english)

</div>

## Was Gong kann

- **Sechs Ansichten** in Klein, Mittel und Groß: Jetzt, Tag, Woche, Countdown, Ausfälle und Klausuren. Dazu Widgets für den Sperrbildschirm.
- **Acht Designs**, von hell und dunkel bis Abendrot. „Automatisch“ folgt dem Dunkelmodus deines iPhones.
- **Ausfälle erkennen**, auch wenn deine Schule entfallene Stunden einfach aus dem Plan löscht. Gong vergleicht dafür mit den Wochen davor und danach.
- **Mitteilungen** bei neuen Änderungen und am Vorabend, wenn am nächsten Schultag etwas anders ist.
- **Eigene Fächer**: Name, Farbe und Symbol änderst du in der App. Lehrkräfte-Kürzel bekommen auf Wunsch echte Namen.
- **Updates in der App**: Gibt es eine neue Version, sagt Gong Bescheid und installiert sie auf Knopfdruck.
- **Beispieldaten**, falls du Gong erst ohne Konto ansehen willst.

![Einrichtung und App](docs/app.png)

## Installieren

Du brauchst ein iPhone mit aktuellem iOS und die kostenlose App [Scriptable](https://apps.apple.com/app/scriptable/id1405459188).

1. Öffne [`Gong.js`](https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js) in Safari auf dem iPhone, tippe auf Teilen, dann auf „In Dateien sichern“ und lege die Datei in den Ordner **Scriptable** (in iCloud Drive oder unter „Auf meinem iPhone“).
   *Alternative:* Den ganzen Text kopieren, in Scriptable oben rechts auf **+** tippen, einfügen und das Script „Gong“ nennen.
2. Öffne Gong in Scriptable. Der Assistent führt dich durch Schule, Login, Fächer und Widgets.
3. Halte den Home-Bildschirm gedrückt, tippe auf „Bearbeiten“ und „Widget hinzufügen“, such nach **Scriptable** und wähle eine Größe.
4. Halte das neue Widget gedrückt, tippe auf „Widget bearbeiten“ und wähle bei Script **Gong**.

Updates bekommst du danach direkt in der App unter **Mehr → Updates**.

## Ansichten und Designs

Welche Ansicht pro Größe erscheint, wählst du in der App unter **Widgets**. Soll ein einzelnes Widget etwas anderes zeigen, trag bei „Widget bearbeiten“ im Feld **Parameter** Ansicht und Design ein:

| Parameter | Ergebnis |
| --- | --- |
| `countdown` | Countdown im Standard-Design |
| `woche ozean` | Woche im Design Ozean |
| `klausur schwarz` | Klausuren im Design Schwarz |

**Ansichten:** `jetzt`, `tag`, `woche`, `countdown`, `ausfall`, `klausur`
**Designs:** `auto`, `hell`, `dunkel`, `schwarz`, `mitternacht`, `ozean`, `wald`, `abendrot`

### Pünktlich am Morgen

iOS entscheidet selbst, wann Widgets neu laden. Für eine feste Zeit legst du in der App Kurzbefehle eine Automation an: „Tageszeit“, „Sofort ausführen“, Aktion „Run Script“ von Scriptable mit Gong und dem Parameter `check`.

## Datenschutz

- Gong hat keinen Server und keine Statistik.
- Dein Login liegt im Schlüsselbund deines iPhones, der Plan in einer Datei auf dem Gerät.
- Login und Plan gehen nur an WebUntis: an den Server deiner Schule und an die Schulsuche von Untis.
- Für Updates lädt die App höchstens zweimal am Tag [`version.json`](version.json) von GitHub, ohne Daten von dir mitzuschicken. Abschaltbar unter Mehr → Updates.
- Nach einem abgelehnten Login versucht Gong es nicht weiter, damit dein Konto nicht gesperrt wird.
- Laden mehrere Widgets kurz nacheinander, meldet sich nur eins bei WebUntis an.

## Grenzen

- Schulen, bei denen man sich nur über Microsoft, IServ oder einen anderen Dienst anmeldet, funktionieren noch nicht. Das Gleiche gilt für Konten mit Zwei-Faktor-Anmeldung.
- Die Ausfall-Erkennung braucht Wochen zum Vergleichen. Kurz nach Schuljahresbeginn oder einem neuen Plan fehlen Ausfälle eventuell.
- Gong nutzt Schnittstellen der WebUntis-Webseite. Ändert Untis sie, muss Gong angepasst werden.

## Mitmachen

Fehler, Ideen und nicht erkannte Fächer gerne als [Issue](https://github.com/LeviiiCraft/gong-untis-widget/issues/new/choose). **Teile dort bitte keine Logins und keine echten Stundenpläne.**

Der Code liegt in `src/`, die Dateien werden der Reihe nach zu `Gong.js` zusammengesetzt. Du brauchst nur Node.js 20 oder neuer, keine Pakete:

```sh
npm test          # baut Gong.js und testet, ohne iPhone und ohne Konto
npm run preview   # rendert alle Widgets und die App als HTML in preview/
```

`test/scriptable.mjs` bildet die Scriptable-APIs nach, damit alles in Node läuft. Mit `npm run preview` siehst du Änderungen an den Widgets sofort im Browser, mit Beispieldaten.

| Datei | Inhalt |
| --- | --- |
| `src/00-config.js` | Version, Farben, Symbole, Fächer-Erkennung (`RULES`), Designs |
| `src/20-untis.js` | Login und Abruf bei WebUntis, Beispieldaten |
| `src/30-plan.js` | Ausfall-Erkennung, Tagesplan, Zeitraster |
| `src/50-draw.js` / `60-views.js` | Zeichnen der Widgets |
| `src/70-app.js` / `app.html` | App mit Einrichtung, Plan und Einstellungen |

Wird dein Fach nicht erkannt? Ergänze eine Zeile in `RULES` in `src/00-config.js` und einen Fall im Test „Fächer werden aus Kürzeln erkannt“.

Für eine neue Version: Versionsnummer in `src/00-config.js` und `package.json` erhöhen, oben in [`CHANGELOG.md`](CHANGELOG.md) eintragen, `npm test` ausführen und `Gong.js` und `version.json` mit committen. Die Punkte aus dem Changelog erscheinen in der App beim Update.

## English

Gong is an unofficial [WebUntis](https://webuntis.com) timetable widget for iOS, built for the free app [Scriptable](https://scriptable.app). It shows your current lesson, your day and week, a countdown to the end of school, cancelled lessons and upcoming exams, in three sizes, on the lock screen and in eight themes. It detects cancellations even when a school simply deletes lessons, sends notifications about changes and updates itself from this repository on request. The interface is in German. Install it as described in [Installieren](#installieren): save `Gong.js` into the Scriptable folder, open it once and follow the setup.

---

Gong ist ein privates Projekt und nicht mit der Untis GmbH verbunden. WebUntis ist eine Marke der Untis GmbH. Lizenz: [MIT](LICENSE).
