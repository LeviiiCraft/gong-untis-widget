# Kurzbefehle für Gong anlegen und teilen

Fertige Kurzbefehle zum Herunterladen sind iCloud-Links. Solche Links kann nur ein iPhone, iPad oder Mac erzeugen. Deshalb legt sie einmal jemand an, teilt sie, und die Links kommen in `SHORTCUT_LINKS` in [`src/45-siri.js`](../src/45-siri.js). Danach zeigt Gong unter **Mehr → Siri** und im Assistenten den Knopf **Kurzbefehl laden**. Alle anderen tippen nur noch auf **Kurzbefehl hinzufügen**.

Gong muss auf dem iPhone als Script mit genau dem Namen **Gong** in Scriptable liegen.

## 1. „Frag Gong“ (ein Kurzbefehl für alle Fragen)

1. Kurzbefehle-App öffnen, oben rechts auf **+**.
2. Aktion **Nach Eingabe fragen** hinzufügen.
   - Eingabetyp: **Text**
   - Frage: `Was willst du wissen?`
3. Aktion **Run Script** von **Scriptable** hinzufügen.
   - Script: **Gong**
   - Parameter: die Variable **Gefragte Eingabe** (über der Tastatur antippen)
   - **Run In App** bleibt aus.
4. Aktion **Ergebnis anzeigen** hinzufügen, Inhalt: die Variable **Script-Ergebnis** (das Ergebnis von Run Script).
5. Oben auf den Namen tippen und `Frag Gong` eintragen. Symbol: Glocke, Farbe Gelb.
6. Ausprobieren: „Hey Siri, Frag Gong“, dann „Wann hab ich heute Schluss?“.

Gong versteht frei gesprochene Fragen zu nächster Stunde, heute, morgen, Schluss, Ausfällen, Klausuren und Hausaufgaben.

## 2. Einzelne Fragen (optional)

Wie oben, aber ohne „Nach Eingabe fragen“. Bei Run Script trägst du als Parameter fest das Wort ein. Der Name des Kurzbefehls ist das, was man zu Siri sagt.

| Name | Parameter |
| --- | --- |
| Nächste Stunde | `naechste` |
| Mein Tag | `heute` |
| Morgen in der Schule | `morgen` |
| Wann ist Schluss | `schluss` |
| Fällt was aus | `ausfall` |
| Nächste Klausur | `klausur` |
| Meine Hausaufgaben | `hausaufgaben` |

## 3. Teilen

1. In der Kurzbefehle-Übersicht den Kurzbefehl gedrückt halten.
2. **Teilen** → **iCloud-Link kopieren**.
3. Den Link (`https://www.icloud.com/shortcuts/…`) in `SHORTCUT_LINKS` eintragen: `frag` für „Frag Gong“, sonst das Wort aus der Tabelle.

Gong öffnet nur Links, die mit `https://www.icloud.com/shortcuts/` beginnen. Ändert man einen Kurzbefehl später, muss man ihn neu teilen: Der alte Link zeigt weiter auf die alte Fassung.
