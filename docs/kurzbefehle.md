# Kurzbefehle für Gong anlegen und teilen

Die fertigen Kurzbefehle sind schon geteilt und stehen im [README](../README.md#siri). Diese Anleitung ist für neue oder geänderte Kurzbefehle.

Fertige Kurzbefehle zum Herunterladen sind iCloud-Links. Die kann nur ein iPhone, iPad oder Mac erzeugen. Deshalb legt sie einmal jemand an und teilt sie. Die Links kommen in `SHORTCUT_LINKS` in [`src/45-siri.js`](../src/45-siri.js). Danach zeigt Gong unter **Mehr → Siri** und im Assistenten **Kurzbefehl laden** und **Ausgewählte hinzufügen**. Wer Gong nutzt, tippt dann nur noch auf **Kurzbefehl hinzufügen**.

**Wichtig:** Der Name eines Kurzbefehls ist genau die Frage, die man Siri stellt. „Hey Siri, was ist meine nächste Stunde?“ startet den Kurzbefehl mit dem Namen **Was ist meine nächste Stunde**. Nimm deshalb genau die Namen aus der Tabelle unten, ohne Fragezeichen am Ende.

## Vorbereitung

- Gong liegt in Scriptable und heißt genau **Gong**.
- Gong ist eingerichtet. Mit Beispieldaten reicht das auch.
- Mach das am besten im Querformat oder auf dem iPad, dann siehst du mehr.

## 1. „Frag Gong“: ein Kurzbefehl für alle Fragen

So funktioniert er: „Hey Siri, Frag Gong“. Siri fragt „Was willst du wissen?“, du stellst eine der Fragen unten, zum Beispiel „Wann ist heute Schule aus?“, und Siri liest die Antwort vor. Er ist für alle, die nicht acht Kurzbefehle wollen.

1. Öffne die App **Kurzbefehle**, Tab **Kurzbefehle**, oben rechts **+**.
2. Tippe auf **Aktion hinzufügen**, such `Nach Eingabe fragen` und tippe darauf.
3. In der Aktion:
   - Tippe auf **Text**, falls dort etwas anderes steht, und wähle **Text**.
   - Tippe auf **Eingabeaufforderung** und schreib: `Was willst du wissen?`
4. Tippe unten in die Suchleiste, such `Run Script` und wähle die Aktion von **Scriptable** (gelbes Symbol).
5. In der Aktion **Run Script**:
   - Tippe auf **Script** und wähle **Gong**.
   - Tippe auf **Parameter**. Über der Tastatur erscheint die Variable **Gefragte Eingabe**. Tippe darauf, damit sie im Feld steht.
   - Tippe auf den kleinen Pfeil **›** in der Aktion und lass **Run In App** aus.
6. Such unten `Ergebnis anzeigen` und füge die Aktion hinzu. Sie muss die letzte sein. **Text sprechen** geht genauso, damit liest Siri die Antwort immer vor. Im Feld steht automatisch **Script Result** oder **Ergebnis**. Wenn nicht, tippe hinein und wähle die Variable von Run Script.
7. Tippe oben in der Mitte auf den Namen (**Nach Eingabe fragen** oder **Neuer Kurzbefehl**) → **Umbenennen** → `Frag Gong`.
8. Im selben Menü: **Symbol auswählen** → Glocke, Farbe Gelb.
9. Tippe auf **Fertig**.
10. Probier es aus: „Hey Siri, Frag Gong“, dann „Wann ist heute Schule aus?“. Beim ersten Mal fragt iOS, ob der Kurzbefehl Scriptable verwenden darf: **Erlauben**.

Fertig sieht er so aus:

```
Nach Eingabe fragen   Text   „Was willst du wissen?“
Run Script            Gong   Parameter: Gefragte Eingabe
Ergebnis anzeigen     Script Result
```

## 2. Einzelne Fragen

Jede Frage ist ein eigener, sehr kurzer Kurzbefehl mit nur zwei Aktionen. Damit fragt man Siri direkt, ohne „Frag Gong“ davor.

1. Kurzbefehle → **+** → **Aktion hinzufügen** → `Run Script` (Scriptable).
2. **Script**: Gong. **Parameter**: das Wort aus der Tabelle, klein und ohne Anführungszeichen, zum Beispiel `naechste`.
3. `Ergebnis anzeigen` dahinter, mit **Script Result**.
4. Oben auf den Namen → **Umbenennen** → Name aus der Tabelle, genau so geschrieben, ohne Fragezeichen.
5. Symbol: Glocke, Gelb. **Fertig**.

| Name (= Frage an Siri) | Parameter | Siri antwortet zum Beispiel |
| --- | --- | --- |
| `Was ist meine nächste Stunde` | `naechste` | Gerade hast du Englisch in 204 bis 11:20. Danach Musik um 14:00 in M1. |
| `In welchen Raum muss ich` | `raum` | Raum M1: Musik heute um 14:00. |
| `Was ist mein Stundenplan heute` | `heute` | Heute von 08:00 bis 15:30: Chemie, Englisch, Musik. Es entfällt Deutsch. |
| `Was ist mein Stundenplan morgen` | `morgen` | Morgen von 08:00 bis 13:05: Geographie, Mathe, Ethik. |
| `Wann ist heute Schule aus` | `schluss` | Noch 5 Std. 25 Min., dann hast du um 15:30 Schluss. |
| `Fällt Unterricht aus` | `ausfall` | Es entfällt: Deutsch heute um 11:35, … |
| `Wann ist die nächste Klausur` | `klausur` | Klausur Englisch am Di, 22. Dez um 08:00. Das ist in 5 Tagen. |
| `Was sind meine Hausaufgaben` | `hausaufgaben` | Mathe bis morgen: Buch S. 84, Aufgaben 3 bis 6. |

Tipp: Wenn der erste fertig ist, halte ihn in der Übersicht gedrückt → **Duplizieren**. Dann änderst du nur Parameter und Namen.

Testen: „Hey Siri, was ist mein Stundenplan morgen?“ Antwortet Siri stattdessen mit dem Kalender oder einer Websuche, sag den Namen noch mal genau so, wie er im Kurzbefehl steht.

## 3. Teilen und die Links schicken

Für jeden Kurzbefehl:

1. In der Übersicht den Kurzbefehl gedrückt halten → **Teilen**.
2. Im Teilen-Menü **iCloud-Link kopieren** wählen. Steht dort nur „Datei“, tippe oben auf **Optionen** und stell auf **iCloud-Link**.
3. Den Link (`https://www.icloud.com/shortcuts/…`) mit dem Namen dazu in eine Notiz einfügen.

Am Ende hast du bis zu neun Links:

```
Frag Gong:                        https://www.icloud.com/shortcuts/…
Was ist meine nächste Stunde:     https://www.icloud.com/shortcuts/…
In welchen Raum muss ich:         …
Was ist mein Stundenplan heute:   …
Was ist mein Stundenplan morgen:  …
Wann ist heute Schule aus:        …
Fällt Unterricht aus:             …
Wann ist die nächste Klausur:     …
Was sind meine Hausaufgaben:      …
```

Die kommen in `SHORTCUT_LINKS`: `frag` für „Frag Gong“, sonst das Wort aus der Spalte Parameter.

## Gut zu wissen

- Ändert man einen Kurzbefehl später, muss man ihn neu teilen. Ein alter Link zeigt weiter auf die alte Fassung.
- Gong öffnet nur Links, die mit `https://www.icloud.com/shortcuts/` beginnen.
- Ein Kurzbefehl kann keine anderen Kurzbefehle selbst hinzufügen, iOS lässt jeden einzeln bestätigen. Deshalb öffnet Gong bei **Ausgewählte hinzufügen** einen nach dem anderen, und man tippt jeweils auf **Kurzbefehl hinzufügen**.
- Englische Kurzbefehle („What's my next lesson“ …) kann man genauso anlegen. Die Parameter sind gleich, Gong antwortet in der Sprache des iPhones.
