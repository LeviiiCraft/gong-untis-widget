<div align="center">

# 🔔 Gong

**Dein WebUntis-Stundenplan als Widget auf dem iPhone.**
Mit Ausfällen, Klausuren und Countdown bis Schluss.

[![Tests](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml/badge.svg)](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml)
[![Version](https://img.shields.io/github/package-json/v/LeviiiCraft/gong-untis-widget?label=Version&color=FFC93C)](CHANGELOG.md)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue)](LICENSE)
![Scriptable](https://img.shields.io/badge/f%C3%BCr-Scriptable-2B1D00)

![Verschiedene Gong-Widgets](docs/widgets.png)

<a href="https://github.com/LeviiiCraft/gong-untis-widget/releases/latest/download/Gong.js"><img src="docs/download.svg" alt="Gong herunterladen" width="344"></a>

<sub>Auf dem iPhone in Safari tippen. [So geht es weiter](#installieren)</sub>

[Ansichten](#ansichten-und-designs) · [Mitteilungen](#mitteilungen) · [Siri](#siri) · [Datenschutz](#datenschutz) · [Mitmachen](#mitmachen) · [English](#english)

</div>

## Was Gong kann

- **Sechs Ansichten** in Klein, Mittel und Groß: Jetzt, Tag, Woche, Countdown, Ausfälle und Klausuren. Dazu Widgets für den Sperrbildschirm.
- **Zehn Designs**, von hell und dunkel bis Abendrot, dazu **Glas** für Liquid Glass und **Eigenes** mit deinen Farben. „Automatisch“ folgt dem Dunkelmodus deines iPhones.
- **Mehr aus Untis**: Hausaufgaben zum Abhaken, Nachrichten des Tages, dein Posteingang und deine Abwesenheiten mit Statistik.
- **Siri und Kurzbefehle**: „Hey Siri, was ist meine nächste Stunde?“ und sechs weitere Fragen, auch auf der Apple Watch und im Auto.
- **Deutsch und Englisch**, automatisch nach der Sprache deines iPhones.
- **Ausfälle erkennen**, auch wenn deine Schule entfallene Stunden einfach aus dem Plan löscht. Gong vergleicht dafür mit den Wochen davor und danach.
- **Mitteilungen** bei Änderungen, am Vorabend, morgens als Übersicht, vor Klausuren und bei neuen Hausaufgaben oder Nachrichten. Mit Ruhezeit, eigenem Ton und Gong-Ansicht beim Gedrückthalten.
- **Anpassen**: Name, Farbe und Symbol jedes Fachs, Namen für Lehrkräfte-Kürzel, ob Raum, Lehrkraft und vergangene Stunden erscheinen, Samstag in der Woche und die Farbe der App.
- **Updates in der App**: Gibt es eine neue Version, sagt Gong Bescheid und installiert sie auf Knopfdruck.
- **Beispieldaten**, falls du Gong erst ohne Konto ansehen willst.

![Einrichtung und App](docs/app.png)

## Installieren

<a href="https://github.com/LeviiiCraft/gong-untis-widget/releases/latest/download/Gong.js"><img src="docs/download.svg" alt="Gong herunterladen" width="344"></a>

1. Installiere [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) aus dem App Store.
2. Tippe auf dem iPhone in Safari auf den Knopf oben. Safari lädt `Gong.js` herunter.
3. Öffne den Download (Pfeil oben in Safari oder die Dateien-App → Downloads), tippe auf **Teilen** und wähle **Scriptable**.
4. Tippe unten auf **Add to My Scripts** (Zu meinen Scripts hinzufügen).
5. Öffne Gong in Scriptable. Der Assistent führt dich durch Schule, Login, Fächer, Mitteilungen und Siri.

### Widget auf den Home-Bildschirm

1. Halte den Home-Bildschirm gedrückt, tippe oben auf **Bearbeiten** und dann auf **Widget hinzufügen**.
2. Such nach **Scriptable**, wähle eine Größe und tippe auf **Widget hinzufügen**.
3. Halte das neue Widget gedrückt, tippe auf **Widget bearbeiten** und wähle bei Script **Gong**.

Für mehrere Widgets wiederholst du das. Jede Größe kann eine andere Ansicht zeigen, siehe [Ansichten](#ansichten-und-designs).

### Ohne Download

Lässt sich die Datei nicht teilen, geht es auch so: Tippe in Scriptable oben rechts auf **+**, füge diesen Code ein und tippe auf **▶︎**. Er lädt Gong, löscht sich danach selbst und öffnet Gong.

```js
// Gong installieren: in Scriptable einfügen und einmal starten
const url = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js";
const code = await new Request(url).loadString();
if (!code.startsWith("// Variables used by Scriptable.") || !code.includes("Script.complete()")) throw new Error("Download unvollständig, bitte noch mal starten.");
const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
const gong = module.filename.replace(/[^/]+$/, "Gong.js");
fm.writeString(gong, code);
if (gong !== module.filename) fm.remove(module.filename);
Safari.open("scriptable:///run/Gong");
```

Oder öffne [`Gong.js`](https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js), kopier den ganzen Text in ein neues Script und nenn es „Gong“.

### Updates

Gibt es eine neue Version, zeigt Gong das in der App an. Installieren geht mit einem Tipp unter **Mehr → Updates**, deine Einstellungen und dein Login bleiben erhalten.

## Ansichten und Designs

Welche Ansicht pro Größe erscheint, wählst du in der App unter **Widgets**. Soll ein einzelnes Widget etwas anderes zeigen, trag bei „Widget bearbeiten“ im Feld **Parameter** Ansicht und Design ein:

| Parameter | Ergebnis |
| --- | --- |
| `countdown` | Countdown im Standard-Design |
| `woche ozean` | Woche im Design Ozean |
| `klausur schwarz` | Klausuren im Design Schwarz |

**Ansichten:** `jetzt`, `tag`, `woche`, `countdown`, `ausfall`, `klausur`
**Designs:** `auto`, `hell`, `dunkel`, `schwarz`, `mitternacht`, `ozean`, `wald`, `abendrot`, `glas`, `eigen`

Englische Namen gehen auch, etwa `week ocean` oder `now glass`.

**Glas** macht das Widget ab iOS 27.2 durchsichtig, iOS legt dann seinen eigenen Glas-Effekt darüber. Auf älteren Versionen siehst du einen dunklen Verlauf. **Eigenes** nutzt die zwei Farben, die du unter Widgets → Design auswählst.

### Pünktlich am Morgen

iOS entscheidet selbst, wann Widgets neu laden. Für eine feste Zeit legst du in der App Kurzbefehle eine Automation an: „Tageszeit“, „Sofort ausführen“, Aktion „Run Script“ von Scriptable mit Gong und dem Parameter `check`.

## Mitteilungen

Im Tab **Mitteilungen** stellst du ein, wann sich Gong meldet:

- Ausfälle und Änderungen, sobald Gong sie entdeckt
- Erinnerung am Vorabend, nur wenn am nächsten Schultag etwas anders ist oder Hausaufgaben fällig sind
- Übersicht am Morgen zu deiner Uhrzeit
- Klausur-Erinnerung 1, 2, 3 oder 7 Tage vorher
- neue Hausaufgaben, Nachrichten der Schule und Posteingang
- Ruhezeit (Mitteilungen kommen erst danach) und Ton

Links in der Mitteilung steht immer das Symbol von Scriptable. Das legt iOS fest, ein eigenes Logo ist für Scripts nicht möglich. Hältst du eine Mitteilung gedrückt, zeigt Gong sie mit Logo und dem passenden Tagesplan. Tippen öffnet direkt den richtigen Tag in der App.

## Siri

Siri-Fragen legst du direkt aus Gong an, ohne die Kurzbefehle-App:

1. Öffne Gong und geh auf **Mehr → Siri** (oder den Siri-Schritt im Assistenten).
2. Tippe bei einer Frage auf **Zu Siri hinzufügen**. Gong kopiert das Wort und öffnet seine Einstellungen in Scriptable.
3. Tippe dort auf **Add to Siri**, füge ein Argument mit dem Namen `frage` hinzu und füge als Wert das kopierte Wort ein.
4. Sprich die Frage ein, zum Beispiel „Was ist meine nächste Stunde?“. Ab jetzt reicht „Hey Siri, was ist meine nächste Stunde?“.

Alternativ geht es in der App **Kurzbefehle**: Aktion „Run Script“ von Scriptable, Script Gong, bei Parameter das Wort. So kannst du die Antwort auch in eigenen Kurzbefehlen weiterverwenden.

| Parameter | Frage an Siri | Beispiel-Antwort |
| --- | --- | --- |
| `naechste` | Was ist meine nächste Stunde? | Gerade hast du Englisch in 204 bis 11:20. Danach Musik um 14:00 in M1. |
| `heute` | Was ist mein Stundenplan heute? | Heute von 08:00 bis 15:30: Chemie, Englisch, Musik. Es entfällt Deutsch. |
| `morgen` | Was ist mein Stundenplan morgen? | Morgen von 08:00 bis 13:05: Geographie, Mathe, Ethik. |
| `schluss` | Wann ist heute Schule aus? | Noch 5 Std. 25 Min., dann hast du um 15:30 Schluss. |
| `ausfall` | Fällt Unterricht aus? | Es entfällt: Deutsch heute um 11:35, … |
| `klausur` | Wann ist die nächste Klausur? | Klausur Englisch am Di, 22. Dez um 08:00. Das ist in 5 Tagen. |
| `hausaufgaben` | Was sind meine Hausaufgaben? | Mathe bis morgen: Buch S. 84, Aufgaben 3 bis 6. |

Die gleiche Liste mit deinen echten Antworten steht in Gong unter **Mehr → Siri**. Englische Wörter gehen auch: `next`, `today`, `tomorrow`, `end`, `cancelled`, `exam`, `homework`.

## Datenschutz

- Gong hat keinen Server und keine Statistik.
- Dein Login liegt im Schlüsselbund deines iPhones, der Plan in einer Datei auf dem Gerät.
- Login und Plan gehen nur an WebUntis: an den Server deiner Schule und an die Schulsuche von Untis. Hausaufgaben, Nachrichten und Abwesenheiten holt Gong von denselben Schnittstellen, die auch die WebUntis-Webseite nutzt.
- Für Updates lädt die App höchstens zweimal am Tag [`version.json`](version.json) von GitHub, ohne Daten von dir mitzuschicken. Abschaltbar unter Mehr → Updates.
- Nach einem abgelehnten Login versucht Gong es nicht weiter, damit dein Konto nicht gesperrt wird.
- Laden mehrere Widgets kurz nacheinander, meldet sich nur eins bei WebUntis an.

## Grenzen

- Schulen, bei denen man sich nur über Microsoft, IServ oder einen anderen Dienst anmeldet, funktionieren noch nicht. Das Gleiche gilt für Konten mit Zwei-Faktor-Anmeldung.
- Die Ausfall-Erkennung braucht Wochen zum Vergleichen. Kurz nach Schuljahresbeginn oder einem neuen Plan fehlen Ausfälle eventuell.
- Gong nutzt Schnittstellen der WebUntis-Webseite. Ändert Untis sie, muss Gong angepasst werden.
- Hausaufgaben, Nachrichten und Abwesenheiten schaltet nicht jede Schule frei. Dann bleiben diese Bereiche leer, der Stundenplan läuft normal weiter.
- Gong läuft nur auf iPhone und iPad, weil Scriptable nur dort existiert. Auf Android hat die Untis-App eigene Widgets.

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
| `src/05-i18n.js` / `06-en.js` | Sprache wählen, englische Texte |
| `src/20-untis.js` | Login und Abruf bei WebUntis, Hausaufgaben, Nachrichten, Abwesenheiten, Beispieldaten |
| `src/30-plan.js` | Ausfall-Erkennung, Tagesplan, Zeitraster |
| `src/40-notify.js` / `45-siri.js` | Mitteilungen und Antworten für Siri |
| `src/50-draw.js` / `60-views.js` | Zeichnen der Widgets |
| `src/70-app.js` / `app.html` | App mit Einrichtung, Plan und Einstellungen |
| `install.js` | Installer aus dem README, ein Test prüft, dass beide gleich sind |
| `docs/kurzbefehle.md` | Anleitung, um die Siri-Kurzbefehle anzulegen und als iCloud-Link zu teilen |

Wird dein Fach nicht erkannt? Ergänze eine Zeile in `RULES` in `src/00-config.js` und einen Fall im Test „Fächer werden aus Kürzeln erkannt“.

Texte stehen auf Deutsch im Code, in `tr("…")` (Script) oder `t("…")` (App). Die Übersetzung kommt in `src/06-en.js`. Ein Test prüft, dass kein Text fehlt. Für eine weitere Sprache legst du eine Datei wie `06-en.js` an und trägst sie in `LANGS` in `src/05-i18n.js` ein.

Für eine neue Version: Versionsnummer in `src/00-config.js` und `package.json` erhöhen, oben in [`CHANGELOG.md`](CHANGELOG.md) eintragen, `npm test` ausführen, `Gong.js` und `version.json` mit committen und eine Release `vX.Y.Z` veröffentlichen. Der Workflow `release.yml` hängt `Gong.js` an, damit der Download-Knopf die neue Version liefert. Die Punkte aus dem Changelog erscheinen in der App beim Update.

## English

Gong is an unofficial [WebUntis](https://webuntis.com) timetable widget for iOS, built for the free app [Scriptable](https://scriptable.app). It shows your current lesson, your day and week, a countdown to the end of school, cancelled lessons and upcoming exams, in three sizes, on the lock screen and in ten themes, including Glass for iOS Liquid Glass and a custom one. It detects cancellations even when a school simply deletes lessons, shows homework, school messages, your inbox and absences, sends configurable notifications (changes, evening reminder, morning overview, exams, quiet hours) and answers Siri questions such as “next lesson” through Shortcuts (parameter `next`, `today`, `tomorrow`, `end`, `cancelled`, `exam` or `homework`). The app and widgets are in English when your iPhone is set to English. **Install:** get [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), open [this download link](https://github.com/LeviiiCraft/gong-untis-widget/releases/latest/download/Gong.js) in Safari on your iPhone, share the file to Scriptable, tap **Add to My Scripts**, run it and follow the setup. Then add a Scriptable widget to your Home Screen and choose Gong as its script.

---

Gong ist ein privates Projekt und nicht mit der Untis GmbH verbunden. WebUntis ist eine Marke der Untis GmbH. Lizenz: [MIT](LICENSE).
