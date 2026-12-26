<div align="center">

# 🔔 Gong

**Dein Stundenplan aus WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder dem Schulportal Hessen als Widget auf dem iPhone.**
Mit Ausfällen, Klausuren und Countdown bis Schluss.

[![Tests](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml/badge.svg)](https://github.com/LeviiiCraft/gong-untis-widget/actions/workflows/test.yml)
[![Version](https://img.shields.io/github/package-json/v/LeviiiCraft/gong-untis-widget?label=Version&color=FFC93C)](CHANGELOG.md)
[![Lizenz: Alle Rechte vorbehalten](https://img.shields.io/badge/Lizenz-Alle_Rechte_vorbehalten-blue)](LICENSE)
![Scriptable](https://img.shields.io/badge/f%C3%BCr-Scriptable-2B1D00)

![Verschiedene Gong-Widgets](docs/widgets.png)

<a href="https://github.com/LeviiiCraft/gong-untis-widget/releases/latest/download/Gong.js"><img src="docs/download.svg" alt="Gong herunterladen" width="344"></a>

<sub>Auf dem iPhone in Safari tippen. [So geht es weiter](#installieren)</sub>

<a href="https://gong-widget.github.io/#video"><img src="docs/demo-vorschau.webp" alt="Ausschnitt aus dem Demo-Video: Gong-Widgets auf dem Homescreen mit Countdown" width="600"></a>

<sub>▶ [Ganzes Demo-Video mit Ton ansehen (35 Sekunden)](https://gong-widget.github.io/#video)</sub>

[Webseite](https://gong-widget.github.io/) · [Demo-Video](https://gong-widget.github.io/#video) · [Ansichten](#ansichten-und-designs) · [Mitteilungen](#mitteilungen) · [Siri-Kurzbefehle](#siri) · [Datenschutz](#datenschutz) · [Mitmachen](#mitmachen) · [English](#english)

</div>

## Was Gong kann

- **Sechs Ansichten** in Klein, Mittel und Groß: Jetzt, Tag, Woche, Countdown, Ausfälle und Klausuren. Dazu Widgets für den Sperrbildschirm.
- **Zehn Designs**, von hell und dunkel bis Abendrot, dazu **Glas** für Liquid Glass und **Eigenes** mit deinen Farben. „Automatisch“ folgt dem Dunkelmodus deines iPhones.
- **Mehr aus Untis**: Hausaufgaben zum Abhaken, deine Noten je Fach, alle anstehenden Prüfungen, der Kalender deiner Schule, Nachrichten des Tages, dein Posteingang und deine Abwesenheiten mit Statistik.
- **Siri und Kurzbefehle**: „Hey Siri, was ist meine nächste Stunde?“ und sieben weitere Fragen, auch auf der Apple Watch und im Auto.
- **Deutsch und Englisch**, automatisch nach der Sprache deines iPhones.
- **Ausfälle erkennen**, auch wenn deine Schule entfallene Stunden einfach aus dem Plan löscht. Gong vergleicht dafür mit den Wochen davor und danach.
- **Mitteilungen** bei Änderungen, am Vorabend, morgens als Übersicht, vor Klausuren und bei neuen Hausaufgaben, Noten oder Nachrichten. Mit Ruhezeit, eigenem Ton und Gong-Ansicht beim Gedrückthalten.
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

Lässt sich die Datei nicht teilen, geht es auch so: Tippe in Scriptable oben rechts auf **+**, füge diesen Code ein und tippe auf **▶︎**. Er lädt Gong und öffnet es. Das übrig gebliebene „Untitled Script“ kannst du danach löschen.

```js
// Gong installieren: in Scriptable einfügen und einmal starten
const url = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js";
const code = await new Request(url + "?" + Date.now()).loadString();
if (!code.startsWith("// Variables used by Scriptable.") || !code.includes("Script.complete()")) throw new Error("Download unvollständig, bitte noch mal starten.");
const fm = module.filename.includes("/Mobile Documents/") ? FileManager.iCloud() : FileManager.local();
const dir = module.filename.replace(/[^/]+$/, "");
// Liegt Gong schon da, auch in einem Ordner, wird es dort ersetzt. Erst löschen, sonst startet Scriptable das alte
const old = [dir, ...fm.listContents(dir).filter(f => !f.startsWith(".")).map(f => dir + f + "/").filter(f => fm.isDirectory(f))].map(f => f + "Gong.js").filter(f => fm.fileExists(f));
for (const f of old.length ? old : [dir + "Gong.js"]) {
  if (f !== module.filename && fm.fileExists(f)) fm.remove(f);
  fm.writeString(f, code);
}
const ok = new Alert();
ok.title = `Gong ${(code.match(/^const VERSION = "(.+)";$/m) || [])[1]} ist installiert`;
ok.addAction("Gong öffnen");
await ok.present();
Safari.open("scriptable:///run/Gong");
```

Oder öffne [`Gong.js`](https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/main/Gong.js), kopier den ganzen Text in ein neues Script und nenn es „Gong“.

### Updates

Gibt es eine neue Version, zeigt Gong das in der App an. Installieren geht mit einem Tipp unter **Mehr → Updates**, deine Einstellungen und dein Login bleiben erhalten.

### Anmelden mit Microsoft, IServ oder Zwei-Faktor

Meldest du dich bei WebUntis sonst über Microsoft, IServ oder mit Zwei-Faktor an, nimmst du in Gong den Schlüssel für die Untis-App:

1. Öffne WebUntis im Browser und melde dich wie gewohnt an.
2. Tippe auf deinen Namen, dann auf **Freigaben** und bei **Zugriff über Untis Mobile** auf **Anzeigen**.
3. Such in Gong deine Schule, tippe auf **Microsoft, IServ oder Zwei-Faktor?** und trag Benutzername und Schlüssel ein.

Das ist neu in Gong und erst mit einem Microsoft-Konto erprobt, mit IServ und Zwei-Faktor noch nicht. Der Schlüssel ist so geheim wie ein Passwort, schick ihn niemandem.

### WebUntis ohne Konto

Such deine Schule, tippe auf **Ohne Konto** und wähl deine Klasse. Das geht nur, wenn deine Schule es freigegeben hat, so wie „Anonym anmelden“ in der Untis-App. Gong zeigt dann den Plan der ganzen Klasse, auch mit Kursen, die du nicht hast. Hausaufgaben und Nachrichten gibt es dabei nicht.

### Sdui

Such deine Schule wie gewohnt und nimm den Eintrag, unter dem „Sdui“ steht. Danach meldest du dich mit deinem Login von Sdui an. Sdui ist neu in Gong und noch mit wenigen Schulen erprobt. Dabei ist zu beachten:

- Hausaufgaben und Nachrichten lädt Gong aus Sdui noch nicht.
- Steht auf der Sdui-Seite deiner Schule „Einloggen mit Sdui“, klappt die Anmeldung wahrscheinlich noch nicht.
- Bleibt dein Plan leer, kopier unter **Mehr** die Sdui-Diagnose und schick sie uns.

### IServ

Steht dein Stundenplan direkt in IServ, tippe bei der Schulsuche auf **IServ, EduPage oder Adresse eingeben** und gib die Adresse ein, unter der du IServ im Browser öffnest, zum Beispiel schule.de. Deine IServ-Mailadresse geht auch. Melde dich dann mit deinem Login von IServ an. IServ ist neu in Gong und erst an einer Schule erprobt. Dabei ist zu beachten:

- Nutzt deine Schule IServ nur zum Anmelden und der Plan steht in WebUntis, nimm WebUntis.
- Im schlichten Stundenplan-Modul stehen keine Uhrzeiten, danach fragt Gong einmal. Laufen Kurse gleichzeitig, wählst du deine aus.
- Wechseln sich zwei Fächer jede Woche ab, wähle beide, dann fragt Gong, welches wann dran ist. Später änderst du das im Plan mit einem Tipp auf die Stunde.
- Ausfälle und Vertretungen sind noch nicht an einer echten Schule geprüft.
- Aufgaben und Nachrichten lädt Gong aus IServ noch nicht.
- Stimmt etwas nicht, kopier unter **Mehr** die IServ-Diagnose und schick sie uns.

### DieSchulApp

Such bei der Schulsuche nicht nach deiner Schule, sondern nach **DieSchulApp**, und melde dich mit demselben Login an wie auf dieschulapp.de/app. DieSchulApp ist neu in Gong und erst mit einem Konto erprobt. Dabei ist zu beachten:

- Ausfälle und Vertretungen sind noch nicht an einer echten Schule geprüft.
- Klassenarbeiten, Termine, Hausaufgaben und Nachrichten lädt Gong noch nicht.
- Verlangt dein Konto einen zweiten Faktor, klappt die Anmeldung noch nicht.

### EduPage

Tippe bei der Schulsuche auf **IServ, EduPage oder Adresse eingeben** und gib die Adresse deiner Schule ein, zum Beispiel schule.edupage.org. Kennst du sie nicht, reicht das Wort edupage. Melde dich dann mit Benutzername und Passwort von EduPage an. EduPage ist neu in Gong und erst mit einem Konto erprobt. Dabei ist zu beachten:

- Anmelden mit Google, Microsoft oder zweitem Faktor geht bei EduPage noch nicht.
- Hausaufgaben und Nachrichten lädt Gong aus EduPage noch nicht.
- Stimmt etwas nicht, kopier unter **Mehr** die EduPage-Diagnose und schick sie uns.

### Schulportal Hessen (Lanis)

Such deine Schule und nimm den Eintrag, unter dem „Schulportal Hessen“ steht. Melde dich mit deinem Login vom Schulportal an. Gong fragt danach, was im Portal fehlt: welchen Plan du willst, wann die Stunden sind und welche Kurse du hast. Das Schulportal ist neu in Gong und erst an einer Schule erprobt. Dabei ist zu beachten:

- Ausfälle kommen aus dem Vertretungsplan im Schulportal. Nutzt deine Schule den nicht, zeigt Gong keine.
- Ferien und Feiertage kommen aus dem hessischen Ferienkalender. Freie Tage, die nur deine Schule festlegt, kennt Gong nicht.
- Hausaufgaben und Nachrichten lädt Gong aus dem Schulportal noch nicht.
- Stimmt etwas nicht, kopier unter **Mehr** die Schulportal-Diagnose und schick sie uns.

### Schulmanager Online

Such deine Schule wie gewohnt, unter dem Namen steht das Portal. Danach meldest du dich mit den Daten von Schulmanager an. Dabei ist zu beachten:

- Noten aus Schulmanager hat noch niemand mit echtem Konto bestätigt.
- Schulmanager nennt nur, wann eine Hausaufgabe aufgegeben wurde. Gong nimmt als Termin die nächste Stunde des Fachs an.
- Lehrkräfte sehen ihren eigenen Plan mit der Klasse zu jeder Stunde. Klausuren und Hausaufgaben lädt Gong für sie noch nicht.
- Nachrichten, Elternbriefe, Abwesenheiten und Ferientermine liest Gong bei Schulmanager noch nicht.
- Bietet deine Schule dort Microsoft an, tippe unter dem Passwort auf **Mit Microsoft anmelden**. Melde dich im neuen Fenster an und tippe auf **Close**, sobald dort „Geschafft“ steht.
- Anmelden über IServ oder ein eigenes Schul-Login geht bei Schulmanager bisher nur in der [Beta](https://gong-widget.github.io/beta).

### Ohne Online-Stundenplan

Hat deine Schule keinen Online-Stundenplan oder steht dein Plan in einem Portal, das Gong nicht kennt, tippe bei der Schulsuche auf **Kein Online-Plan? Selbst eintragen**. Du legst einmal die Uhrzeiten fest und tippst dann pro Tag deine Fächer an. Räume sind freiwillig, A- und B-Woche gehen auch. Dabei ist zu beachten:

- Ausfälle, Vertretungen und Raumwechsel kann Gong nicht von selbst melden. Fällt etwas aus, tippe im Plan auf die Stunde.
- Ferien und freie Tage trägst du unter dem Plan ein.
- Klausuren und Hausaufgaben gibt es beim eigenen Plan noch nicht.
- Der Plan bleibt auf deinem iPhone. Löschst du in Gong alles, ist auch er weg.

## Ansichten und Designs

Welche Ansicht pro Größe erscheint, wählst du in der App unter **Widgets**. Soll ein einzelnes Widget etwas anderes zeigen, trag bei „Widget bearbeiten“ im Feld **Parameter** Ansicht und Design ein:

| Parameter | Ergebnis |
| --- | --- |
| `countdown` | Countdown im Standard-Design |
| `woche ozean` | Woche im Design Ozean |
| `klausur schwarz` | Klausuren im Design Schwarz |

**Ansichten:** `jetzt`, `tag`, `woche`, `countdown`, `ausfall`, `klausur`
**Designs:** `auto`, `hell`, `dunkel`, `schwarz`, `mitternacht`, `ozean`, `wald`, `abendrot`, `glas`, `eigen`

**Mehrere Kinder:** Hat jedes Kind ein eigenes Login, auch an verschiedenen Schulen, tippe auf **Mehr → Weiteres Kind hinzufügen**. Oben im Plan wechselst du zwischen den Kindern. Für ein eigenes Widget schreib den Vornamen dazu, zum Beispiel `tag tom`. Hängen mehrere Kinder an einem Elternkonto, geht das Wechseln bisher nur in der [Beta](https://gong-widget.github.io/beta).

Auf dem Sperrbildschirm gehen dieselben Ansichten: Sperrbildschirm gedrückt halten, **Anpassen**, das Widget antippen und bei **Parameter** zum Beispiel `ausfall` eintragen. Ohne Parameter steht dort die nächste Stunde. Designs gibt es dort nicht, die Farbe bestimmt iOS.

Englische Namen gehen auch, etwa `week ocean` oder `now glass`.

**Glas** macht das Widget ab iOS 27.2 durchsichtig, iOS legt dann seinen eigenen Glas-Effekt darüber. Auf älteren Versionen siehst du einen dunklen Verlauf. Steht dein Home-Bildschirm auf **Transparent** oder **Getönt**, nimm immer Glas: iOS färbt dort alles weiß, und nur Glas bleibt lesbar. **Eigenes** nutzt die zwei Farben, die du unter Widgets → Design auswählst.

### Pünktlich am Morgen

iOS entscheidet selbst, wann Widgets neu laden. Für eine feste Zeit legst du in der App Kurzbefehle eine Automation an: „Tageszeit“, „Sofort ausführen“, Aktion „Run Script“ von Scriptable mit Gong und dem Parameter `check`.

## Mitteilungen

Im Tab **Mitteilungen** stellst du ein, wann sich Gong meldet:

- Ausfälle und Änderungen, sobald Gong sie entdeckt
- Erinnerung am Vorabend, nur wenn am nächsten Schultag etwas anders ist oder Hausaufgaben fällig sind
- Übersicht am Morgen zu deiner Uhrzeit
- Klausur-Erinnerung 1, 2, 3 oder 7 Tage vorher
- neue Hausaufgaben, Nachrichten der Schule und Posteingang
- neue Noten aus WebUntis und Schulmanager. Es steht nur das Fach da, nie die Note. Gong sieht ungefähr einmal in der Stunde nach, wenn iOS ein Widget neu lädt. Das hat noch niemand mit einer echten neuen Note bestätigt
- Ruhezeit (Mitteilungen kommen erst danach) und Ton

Links in der Mitteilung steht immer das Symbol von Scriptable. Das legt iOS fest, ein eigenes Logo ist für Scripts nicht möglich. Hältst du eine Mitteilung gedrückt, zeigt Gong sie mit Logo und dem passenden Tagesplan. Tippen öffnet direkt den richtigen Tag in der App.

## Siri

Fertige Kurzbefehle: Auf dem iPhone antippen und in der Kurzbefehle-App **Kurzbefehl hinzufügen** wählen. Danach fragst du Siri einfach. In Gong geht das auch unter **Mehr → Siri**, dort auch mehrere auf einmal.

| Kurzbefehl | Frag Siri | Siri antwortet zum Beispiel |
| --- | --- | --- |
| [**Frag Gong**](https://www.icloud.com/shortcuts/a195f828e0d041aeafed2814a2e8b93a) | „Hey Siri, Frag Gong“, dann eine der Fragen unten | |
| [**Nächste Stunde**](https://www.icloud.com/shortcuts/3971bd9263204f058492c3ba0df2d8c5) | „Was ist meine nächste Stunde?“ | Gerade hast du Englisch in 204 bis 11:20. Danach Musik um 14:00 in M1. |
| [**Nächster Raum**](https://www.icloud.com/shortcuts/f147b44bba684a6ebae22879780e9a7d) | „In welchen Raum muss ich?“ | Raum M1: Musik heute um 14:00. |
| [**Stundenplan heute**](https://www.icloud.com/shortcuts/f8b1d85e63d94c91828bb0655d3db25a) | „Was ist mein Stundenplan heute?“ | Heute von 08:00 bis 15:30: Chemie, Englisch, Musik. Es entfällt Deutsch. |
| [**Stundenplan morgen**](https://www.icloud.com/shortcuts/753b749e34f64c72837d5c7d347a22b5) | „Was ist mein Stundenplan morgen?“ | Morgen von 08:00 bis 13:05: Geographie, Mathe, Ethik. |
| [**Schulschluss**](https://www.icloud.com/shortcuts/a4f23876b3a44c9a920d3f89e860dc46) | „Wann ist heute Schule aus?“ | Noch 5 Std. 25 Min., dann hast du um 15:30 Schluss. |
| [**Ausfälle**](https://www.icloud.com/shortcuts/4741cfac574740f6b2534605a70b4c42) | „Fällt Unterricht aus?“ | Es entfällt: Deutsch heute um 11:35, … |
| [**Nächste Klausur**](https://www.icloud.com/shortcuts/7f21294cba9949598bf3a2170ddf8432) | „Wann ist die nächste Klausur?“ | Klausur Englisch am Di, 22. Dez um 08:00. Das ist in 5 Tagen. |
| [**Hausaufgaben**](https://www.icloud.com/shortcuts/f995539a79f94d7089ba194754cea649) | „Was sind meine Hausaufgaben?“ | Mathe bis morgen: Buch S. 84, Aufgaben 3 bis 6. |

Die Kurzbefehle brauchen Gong in Scriptable unter dem Namen **Gong**. Beim ersten Mal fragt iOS, ob sie Scriptable verwenden dürfen. Siri bekommt immer den aktuellen Plan, ausgefallene Stunden zählen nicht mit. Antwortet WebUntis nicht innerhalb weniger Sekunden, nimmt Gong den letzten Stand und sagt dazu, von wann er ist, wenn er älter als drei Stunden ist.

Eigene Kurzbefehle: Aktion **Run Script** von Scriptable, Script Gong, als Parameter `naechste`, `raum`, `heute`, `morgen`, `schluss`, `ausfall`, `klausur` oder `hausaufgaben` (englisch: `next`, `room`, `today`, `tomorrow`, `end`, `cancelled`, `exam`, `homework`), danach **Text sprechen** oder **Ergebnis anzeigen**. Gong versteht auch frei formulierte Fragen als Parameter. Wie die fertigen Kurzbefehle gebaut sind, steht in [docs/kurzbefehle.md](docs/kurzbefehle.md).

## Datenschutz

- Gong hat keinen Server und keine Statistik.
- Dein Login liegt im Schlüsselbund deines iPhones, der Plan in einer Datei auf dem Gerät.
- Login und Plan gehen nur an das Portal deiner Schule, WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp oder das Schulportal Hessen. Was du in die Schulsuche tippst, geht an WebUntis, Schulmanager und Sdui. Die Schulliste vom Schulportal lädt Gong ganz, dein Suchwort geht nicht dorthin. Hausaufgaben, Noten, Nachrichten und Abwesenheiten holt Gong von denselben Schnittstellen, die auch die WebUntis-Webseite nutzt.
- Für Updates lädt die App höchstens zweimal am Tag [`version.json`](version.json) von GitHub, ohne Daten von dir mitzuschicken. Abschaltbar unter Mehr → Updates.
- Nach einem abgelehnten Login versucht Gong es nicht weiter, damit dein Konto nicht gesperrt wird.
- Laden mehrere Widgets kurz nacheinander, meldet sich nur eins bei WebUntis an.

## Grenzen

- Bei Schulmanager gehen Passwort, auf Wunsch mit Zwei-Faktor, und Microsoft, bei Sdui, EduPage, DieSchulApp und dem Schulportal Hessen nur das Passwort.
- Die Ausfall-Erkennung braucht Wochen zum Vergleichen. Kurz nach Schuljahresbeginn oder einem neuen Plan fehlen Ausfälle eventuell.
- Meldet sich eine ganze Klasse mit demselben Login an, zeigt Gong den Plan der Klasse, auch mit Kursen, die du nicht hast.
- Gong nutzt inoffizielle Schnittstellen von WebUntis, Schulmanager, Sdui, IServ, EduPage, DieSchulApp und dem Schulportal Hessen. Ändern sie sich, muss Gong angepasst werden.
- Hausaufgaben, Noten, Nachrichten und Abwesenheiten schaltet nicht jede Schule frei. Dann bleiben diese Bereiche leer, der Stundenplan läuft normal weiter.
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
| `src/35-noten.js` | Noten aus WebUntis und Schulmanager |
| `src/36-termine.js` | Liste der Prüfungen und Kalender aus WebUntis |
| `src/40-notify.js` / `45-siri.js` | Mitteilungen und Antworten für Siri |
| `src/50-draw.js` / `60-views.js` | Zeichnen der Widgets |
| `src/70-app.js` / `app.html` | App mit Einrichtung, Plan und Einstellungen |
| `install.js` | Installer aus dem README, ein Test prüft, dass beide gleich sind |
| `docs/kurzbefehle.md` | Anleitung, um die Siri-Kurzbefehle anzulegen und als iCloud-Link zu teilen |

Wird dein Fach nicht erkannt? Ergänze eine Zeile in `RULES` in `src/00-config.js` und einen Fall im Test „Fächer werden aus Kürzeln erkannt“.

Texte stehen auf Deutsch im Code, in `tr("…")` (Script) oder `t("…")` (App). Die Übersetzung kommt in `src/06-en.js`. Ein Test prüft, dass kein Text fehlt. Für eine weitere Sprache legst du eine Datei wie `06-en.js` an und trägst sie in `LANGS` in `src/05-i18n.js` ein.

Für eine neue Version: Versionsnummer in `src/00-config.js` und `package.json` erhöhen, oben in [`CHANGELOG.md`](CHANGELOG.md) eintragen, `npm test` ausführen, `Gong.js` und `version.json` mit committen und eine Release `vX.Y.Z` veröffentlichen. Der Workflow `release.yml` hängt `Gong.js` an, damit der Download-Knopf die neue Version liefert. Die Punkte aus dem Changelog erscheinen in der App beim Update.

## English

Gong is an unofficial [WebUntis](https://webuntis.com) timetable widget for iOS, built for the free app [Scriptable](https://scriptable.app). It shows your current lesson, your day and week, a countdown to the end of school, cancelled lessons and upcoming exams, in three sizes, on the lock screen and in ten themes, including Glass for iOS Liquid Glass and a custom one. It detects cancellations even when a school simply deletes lessons, shows homework, school messages, your inbox and absences, sends configurable notifications (changes, evening reminder, morning overview, exams, quiet hours) and answers Siri questions through ready-made shortcuts (see [Siri](#siri), the spoken phrases are German) or your own shortcuts with the parameter `next`, `today`, `tomorrow`, `end`, `cancelled`, `exam` or `homework`. The app and widgets are in English when your iPhone is set to English. **Install:** get [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), open [this download link](https://github.com/LeviiiCraft/gong-untis-widget/releases/latest/download/Gong.js) in Safari on your iPhone, share the file to Scriptable, tap **Add to My Scripts**, run it and follow the setup. Then add a Scriptable widget to your Home Screen and choose Gong as its script. A 35-second [demo video](https://gong-widget.github.io/#video) (in German) shows it in action.

---

Gong ist ein privates Projekt und nicht mit der Untis GmbH verbunden. WebUntis ist eine Marke der Untis GmbH. [Alle Rechte vorbehalten](LICENSE): Du darfst Gong kostenlos installieren und privat benutzen. Kopieren, Weitergeben und Verkaufen, auch in Teilen oder geändert, geht nur mit Erlaubnis. Versionen bis 1.9.0 behalten ihre alte Lizenz.
