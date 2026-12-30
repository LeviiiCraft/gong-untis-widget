# Gong-Beta testen

Danke fürs Testen! Neu ist die Anmeldung bei **WebUntis** ohne Passwort und bei **Schulmanager** mit IServ oder Schul-Login. Außerdem kannst du zwischen mehreren Kindern in einem Elternkonto wechseln. Das ist noch nicht mit echten Konten erprobt, es kann also haken. Und Gong zeigt alle anstehenden **Prüfungen** und den **Schuljahreskalender** aus WebUntis. Alles andere hier gibt es auch im normalen Gong. Du brauchst ein iPhone oder iPad, es dauert etwa fünf Minuten.

## Installieren

1. Installiere [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) aus dem App Store.
2. Kopier den Code unten (Symbol rechts oben im Kasten).
3. Öffne Scriptable, tippe oben rechts auf **+**, füge den Code ein und tippe unten rechts auf **▶︎**. Gong wird geladen und öffnet sich. Das übrig gebliebene „Untitled Script“ kannst du danach löschen.

```js
// Gong-Beta installieren: in Scriptable einfügen und einmal starten
const url = "https://raw.githubusercontent.com/LeviiiCraft/gong-untis-widget/beta/Gong.js";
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
ok.title = `Gong ${(code.match(/^const VERSION = "(.+)";$/m) || [])[1]} Beta ist installiert`;
ok.addAction("Gong öffnen");
await ok.present();
Safari.open("scriptable:///run/Gong");
```

Hast du Gong schon, wird es durch die Beta ersetzt. Deine Einstellungen bleiben. Ab Version 1.9.4 bietet dir Gong Updates selbst an: Nutzt du etwas, das es nur in der Beta gibt (WebUntis ohne Passwort, Schulmanager mit IServ oder Schul-Login oder mehrere Kinder in einem Elternkonto), bekommst du die nächste Beta. Sonst bekommst du neue Betas, bis das normale Gong dieselben Neuerungen hat, und kommst dann von selbst dorthin zurück. Unter **Mehr** steht hinter der Version „Beta“, solange du sie hast. Hast du eine ältere Beta, installiere sie einmal mit dem Code oben neu und nicht über das Update in der App.

Willst du zurück zum normalen Gong, installiere es neu von [gong-widget.github.io](https://gong-widget.github.io). Deine Einstellungen bleiben auch dann.

## Anmelden

**Schulmanager:** Such deine Schule und nimm den Eintrag, unter dem „Schulmanager“ steht. Melde dich mit E-Mail oder Benutzername und Passwort von Schulmanager an. Bietet deine Schule dort Microsoft, IServ oder ein eigenes Schul-Login an, erscheint unter dem Passwort ein Knopf dafür. Melde dich im neuen Fenster wie gewohnt an und tippe auf **Close**, sobald dort „Geschafft“ steht. Neu ab 1.17.1: Kommt bei Microsoft der Fehler AADSTS54005, startet Gong die Anmeldung nach ein paar Sekunden einmal von selbst neu. Lass das Fenster so lange offen.

**Schulportal Hessen (Lanis):** Such deine Schule und nimm den Eintrag, unter dem „Schulportal Hessen“ steht. Melde dich mit deinem Login vom Schulportal an, der Benutzername ist meistens vorname.nachname. Gong fragt danach, was im Portal fehlt: welchen Plan du willst, wann die Stunden sind und welche Kurse du hast. Ausfälle kommen aus dem Vertretungsplan, Ferien aus dem hessischen Ferienkalender. Hausaufgaben und Nachrichten lädt Gong noch nicht. Stimmt etwas nicht, tippe unter **Mehr** auf **Schulportal-Diagnose kopieren** und schick uns den Text.

**IServ:** Tippe bei der Schulsuche auf **IServ, EduPage oder Adresse eingeben** und gib die Adresse ein, unter der du IServ im Browser öffnest, zum Beispiel schule.de. Deine IServ-Mailadresse geht auch. Melde dich dann mit deinem Login von IServ an. Gong liest beide Stundenplan-Module, das bunte und das schlichte. Im schlichten stehen keine Uhrzeiten, danach fragt Gong einmal. Laufen Kurse gleichzeitig, zum Beispiel Französisch und Latein, wählst du deine aus. Wechseln sich zwei Fächer jede Woche ab, wähle beide, dann fragt Gong, welches wann dran ist. Später änderst du das im Plan mit einem Tipp auf die Stunde. Steht dein Stundenplan nicht in IServ, sondern in WebUntis, nimm WebUntis. Aufgaben und Nachrichten lädt Gong aus IServ noch nicht. Stimmt etwas nicht, tippe unter **Mehr** auf **IServ-Diagnose kopieren** und schick uns den Text. Er enthält keine Namen und keine Fächer.

**EduPage:** Tippe bei der Schulsuche auf **IServ, EduPage oder Adresse eingeben** und gib die Adresse deiner Schule ein, zum Beispiel schule.edupage.org. Kennst du sie nicht, reicht das Wort edupage. Melde dich dann mit Benutzername und Passwort von EduPage an. Google, Microsoft und ein zweiter Faktor gehen noch nicht. Hausaufgaben und Nachrichten lädt Gong aus EduPage noch nicht. Stimmt etwas nicht, tippe unter **Mehr** auf **EduPage-Diagnose kopieren** und schick uns den Text. Er enthält keine Namen und keine Fächer.

**DieSchulApp:** Such bei der Schulsuche nicht nach deiner Schule, sondern nach **DieSchulApp**. Melde dich dann mit demselben Login an wie auf dieschulapp.de/app. Ein zweiter Faktor geht noch nicht. Klassenarbeiten, Termine und Nachrichten lädt Gong von dort noch nicht. Stimmt etwas nicht, tippe unter **Mehr** auf **DieSchulApp-Diagnose kopieren** und schick uns den Text. Er enthält keine Namen und keine Fächer.

**Sdui:** Such deine Schule und nimm den Eintrag, unter dem „Sdui“ steht. Melde dich mit deinem Login von Sdui an. Steht auf der Sdui-Seite deiner Schule „Einloggen mit Sdui“, klappt es wahrscheinlich noch nicht. Probier es trotzdem und schick uns die Fehlermeldung. Hausaufgaben und Nachrichten lädt Gong aus Sdui noch nicht.

**WebUntis mit Microsoft, IServ oder Zwei-Faktor:** Such deine Schule, tippe auf **Microsoft, IServ oder Zwei-Faktor?** und folge den drei Schritten auf dem Bildschirm.

**WebUntis ohne Konto:** Such deine Schule, tippe auf **Ohne Konto** und wähl deine Klasse. Das geht nur, wenn deine Schule es freigegeben hat, so wie „Anonym anmelden“ in der Untis-App. Hausaufgaben und Nachrichten gibt es dabei nicht.

**WebUntis mit einem gemeinsamen Login für die ganze Klasse:** Melde dich ganz normal an. Gong zeigt dann den Plan der Klasse, auch mit Kursen, die du nicht hast. Kommt eine Fehlermeldung, schick uns den Text in den Klammern mit.

**WebUntis mit gemeinsamem Benutzernamen und ohne Passwort:** Gib den Benutzernamen ein, lass das Passwort leer und tippe auf **Anmelden**, dann auf **Ohne Passwort anmelden**. Danach wählst du deine Klasse. Gong zeigt den Plan der ganzen Klasse, auch mit Kursen, die du nicht hast.

## Prüfungen und Kalender

Im Tab **Schule** gibt es zwei neue Bereiche:

- **Prüfungen** zeigt alles, was ansteht, die nächste Prüfung zuerst. Das geht mit WebUntis, Schulmanager und Sdui, wenn deine Schule die Prüfungen dort einträgt.
- **Kalender** zeigt Kalender, die deine Schule an WebUntis angeschlossen hat, zum Beispiel den Schuljahreskalender. Gong lädt die nächsten acht Wochen. Im Plan haben Tage mit einem Termin oben einen lila Punkt. Tippst du den Tag an, steht der Termin über den Stunden. Auch die Widgets zeigen Termine: der Tag in mittel und groß, die Woche in groß.

Fehlt etwas, das du in der Untis-App siehst, schreib uns, was unter **Kalender** steht. Kommt dort eine Meldung mit einem Text in Klammern, schick ihn mit.

## Noten

Im Tab **Schule** gibt es den Bereich **Noten**, für WebUntis und Schulmanager. Du siehst dort nur, was deine Schule dir auch auf der Webseite zeigt, sortiert nach Fach. Einen Schnitt rechnet Gong nicht aus, denn wie stark eine Note zählt, legt die Schule fest. In Widgets und Mitteilungen stehen keine Noten.

Kommt eine Note dazu, schickt Gong eine Mitteilung wie „Neue Note in Mathe“. Dafür brauchst du ein Gong-Widget auf dem Home- oder Sperrbildschirm, denn nur wenn iOS es neu lädt, kann Gong nachsehen, ungefähr einmal in der Stunde. In der Ruhezeit wartet die Mitteilung. Noten, die beim ersten Laden schon da sind, meldet Gong nicht. Abschalten kannst du das im Tab **Mitteilungen** unter **Neue Noten**.

Noten aus Schulmanager sind noch mit keinem echten Konto geprüft. Fehlt etwas, das du auf der Webseite siehst, schreib uns. Schick uns keine Screenshots von deinen Noten.

## Stundenplan selbst eintragen

Hat deine Schule keinen Online-Stundenplan, tippe bei der Schulsuche auf **Kein Online-Plan? Selbst eintragen**. Du legst einmal die Uhrzeiten fest und tippst dann für jeden Tag deine Fächer der Reihe nach an. Räume sind freiwillig, A- und B-Woche gehen auch. Widgets, Countdown und Siri funktionieren danach wie sonst.

**Ausfälle, Vertretungen und Raumwechsel kann Gong dabei nicht melden**, denn davon erfährt es nichts. Fällt etwas aus, tippe im Plan auf die Stunde. Ferien und freie Tage trägst du unter dem Plan ein, ändern kannst du alles über den Knopf oben rechts. Dein Plan bleibt auf deinem iPhone. Löschst du in Gong alles, ist auch er weg.

## Mehrere Kinder in einem Elternkonto

Melde dich mit deinem Elternkonto an und wähl ein Kind. Oben im Plan wechselst du zwischen den Kindern. Damit ein Widget ein bestimmtes Kind zeigt, schreib den Vornamen ins Feld **Parameter**, zum Beispiel `tag tom` oder `woche ozean lena`. Den fertigen Text gibt es unter **Widgets → Ein Widget für jedes Kind**. Bei EduPage und dem Schulportal Hessen gibt es das nicht, dort fügst du jedes Kind mit eigenem Login hinzu.

## Kinder an verschiedenen Schulen

Richte Gong zuerst für ein Kind ein. Tippe dann unter **Mehr** auf **Weiteres Kind hinzufügen**, trag die Vornamen ein, such die andere Schule und melde dich dort an. Das geht auch, wenn beide Kinder an derselben Schule sind, aber jedes ein eigenes Login hat. Oben im Plan wechselst du zwischen den Kindern. Damit ein Widget ein bestimmtes Kind zeigt, schreib den Vornamen ins Feld **Parameter**, zum Beispiel `tag tom`. Den fertigen Text gibt es im Tab **Widgets**. Unter **Mehr** kannst du ein hinzugefügtes Kind auch wieder entfernen.

## Bitte prüfen

1. Klappt die Anmeldung? Wenn nicht: Welche Meldung kommt?
2. Stimmen Fächer, Uhrzeiten und Räume mit deinem Portal überein?
3. Werden Ausfälle, Vertretungen und Klausuren richtig angezeigt? In den Ferien kannst du im Plan die Tage danach ansehen.
4. Zeigt Gong in den Ferien fälschlich Unterricht?
5. Funktioniert ein Widget auf dem Home-Bildschirm auch am nächsten Tag noch?

## Rückmeldung

Schreib auf TikTok an [@gong.widget](https://www.tiktok.com/@gong.widget) oder [auf GitHub](https://github.com/LeviiiCraft/gong-untis-widget/issues/new/choose).

**Schick niemandem dein Passwort, deinen Schlüssel oder den QR-Code**, auch uns nicht. Mach auf Screenshots Namen unkenntlich, auf GitHub kann sie jeder sehen.

Dein Login bleibt im Schlüsselbund deines iPhones und geht nur an das Portal deiner Schule. Gong ist inoffiziell und nicht mit Untis, Schulmanager, Sdui, IServ, EduPage oder dem Schulportal Hessen verbunden.
