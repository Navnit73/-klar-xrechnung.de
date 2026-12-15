import type { ToolDefinition } from "../tool-types";
import { SOURCES } from "../sources";

export const ZUGFERD_TOOLS: ToolDefinition[] = [
  {
    slug: "zugferd-validator",
    updated: "2026-12-15",
    sources: [SOURCES.ferdZugferd, SOURCES.ustg14],
    name: "ZUGFeRD Validator",
    category: "zugferd",
    icon: "BadgeCheck",
    title: "ZUGFeRD Validator – PDF & XML online prüfen",
    description:
      "ZUGFeRD-PDF oder CII-XML prüfen: eingebettete Rechnung extrahieren und Pflichtfelder, Steuern und Summen kontrollieren. Kostenlos im Browser.",
    h1: "ZUGFeRD Validator – PDF und XML prüfen",
    lead:
      "Eine ZUGFeRD-Rechnung besteht aus einem lesbaren PDF und einer eingebetteten CII-XML. Der Validator liest die XML aus dem PDF oder aus einer separaten CII-Datei und prüft, ob die Rechnung formal und rechnerisch plausibel ist.",
    featureList: [
      "ZUGFeRD-PDF und CII-XML werden unterstützt",
      "Eingebettete XML wird erkannt und ausgelesen",
      "Prüfung von Pflichtfeldern, Steuern und Summen",
      "Lokale Verarbeitung ohne Upload",
    ],
    sections: [
      {
        title: "Ein PDF, zwei Ebenen",
        paragraphs: [
          "Bei ZUGFeRD (international Factur-X) enthält das PDF die sichtbare Rechnung und zusätzlich eine XML-Datei mit denselben Daten. Der Dateiname ist in der Regel factur-x.xml. Rechnungsprogramme lesen die XML, während Menschen das PDF sehen.",
          "Unser Validator sucht im PDF nach einer eingebetteten XML, extrahiert sie und prüft ihren Inhalt. Alternativ können Sie eine reine CII-XML hochladen. Die sichtbare PDF-Ebene wird auf Inhalt und Vollständigkeit nicht geprüft.",
        ],
      },
      {
        title: "Was der Validator prüft – und was nicht",
        paragraphs: [
          "Geprüft werden unter anderem die Profilkennung, Pflichtfelder von Verkäufer und Käufer, Positionen, Mengen, Steuersätze, Steuergruppen sowie die Summenbildung. Fehler werden mit Regelcode und Klartext erklärt. Bei XRechnung-Dateien weisen wir darauf hin, dass es sich nicht um das ZUGFeRD-Profil handelt.",
          "Nicht geprüft werden die PDF/A-3-Konformität des PDF-Containers, die XMP-Metadaten und die Übereinstimmung zwischen sichtbarem PDF und XML. Für diese Punkte sollten Sie ein spezialisiertes PDF/A- oder E-Rechnungs-Prüfsystem einsetzen.",
        ],
      },
      {
        title: "ZUGFeRD 2.6 und die Profile",
        paragraphs: [
          "Am 8. Dezember 2026 wurden Factur-X 1.10 und ZUGFeRD 2.6 veröffentlicht; die Anwendung ist für den 4. Januar 2027 vorgesehen. Für den Großteil der Rechnungen ist das Profil EN 16931 der Standard. Einfache Profile wie BASIC oder BASIC WL enthalten weniger Felder und sind für viele B2B-Prozesse nicht ausreichend.",
        ],
      },
    ],
    steps: [
      "ZUGFeRD-PDF oder CII-XML auswählen.",
      "Bei einem PDF wird die eingebettete XML automatisch gesucht und gelesen.",
      "Prüfbericht durchgehen und die Datei bei Bedarf anpassen.",
    ],
    faqs: [
      {
        question: "Wird die PDF/A-3-Konformität geprüft?",
        answer:
          "Nein. Der Validator prüft die Rechnungsdaten in der XML. Ob das PDF die Anforderungen an PDF/A-3 erfüllt und ob die XMP-Angaben stimmen, muss mit einem PDF/A-Validator geprüft werden.",
      },
      {
        question: "Kann ich auch eine reine XML-Datei hochladen?",
        answer: "Ja. Akzeptiert werden CII-XML-Dateien mit einem ZUGFeRD-/Factur-X-Profil. Reine XRechnung-XML wird als falsches Format markiert.",
      },
      {
        question: "Warum enthält mein ZUGFeRD-PDF keine Positionen?",
        answer:
          "Möglicherweise wurde ein einfaches Profil wie BASIC WL verwendet, das keine vollständigen Positionsdaten vorsieht. Für B2B-Rechnungen ist in der Regel das Profil EN 16931 passend.",
      },
      {
        question: "Werden die Rechnungsdaten auf einem Server gespeichert?",
        answer: "Nein. Das PDF wird im Browser geöffnet, die XML extrahiert und geprüft. Es findet keine Übertragung an KlarRechnung statt.",
      },
    ],
    related: ["zugferd-viewer", "zugferd-pdf-erstellen", "xrechnung-validator"],
    featured: true,
    badge: "Beliebt",
  },
  {
    slug: "zugferd-viewer",
    updated: "2026-12-15",
    sources: [SOURCES.ferdZugferd, SOURCES.ustg14b],
    name: "ZUGFeRD Viewer",
    category: "zugferd",
    icon: "FileSearch",
    title: "ZUGFeRD Viewer – Rechnung online anzeigen",
    description:
      "ZUGFeRD-PDF hochladen und die eingebettete XML-Rechnung lesen. Rechnungsdaten, Positionen und Summen übersichtlich im Browser anzeigen.",
    h1: "ZUGFeRD Viewer – PDF und XML anzeigen",
    lead:
      "Laden Sie ein ZUGFeRD-PDF oder eine CII-XML hoch und lesen Sie die Rechnung in einer verständlichen Ansicht. KlarRechnung extrahiert die eingebettete XML aus dem PDF und zeigt Absender, Empfänger, Positionen, Steuern und Zahlungsdaten direkt im Browser.",
    featureList: [
      "ZUGFeRD-PDF und CII-XML lesbar anzeigen",
      "Automatische Extraktion der factur-x.xml",
      "PDF- und JSON-Export",
      "Keine Installation, kein Upload",
    ],
    sections: [
      {
        title: "ZUGFeRD lesen, ohne Spezialsoftware",
        paragraphs: [
          "Ein ZUGFeRD-PDF sieht zunächst aus wie eine normale Rechnung. Die strukturierten Daten stecken in der eingebetteten XML. Der Viewer holt diese Daten heraus und stellt sie zusätzlich zur PDF-Optik dar. So erkennen Sie die Rechnungspositionen, Steuergruppen und Pflichtangaben, ohne die XML von Hand zu öffnen.",
          "Falls das PDF keine eingebettete XML enthält, zeigt der Viewer einen Hinweis. Reine Bild-PDFs oder gescannte Rechnungen werden nicht unterstützt.",
        ],
      },
      {
        title: "PDF-Ebene und XML-Ebene",
        paragraphs: [
          "KlarRechnung zeigt die XML systematisch als Rechnung. Die sichtbare PDF-Ebene kann inhaltlich abweichen, etwa wenn das PDF manuell verändert wurde. Für die automatische Weiterverarbeitung ist die XML maßgeblich; bei Unstimmigkeiten prüfen Sie das sichtbare PDF und die XML getrennt.",
          "Für die reine Anzeige ist das ausreichend. Eine PDF/A-3- oder Schematron-Validierung ist mit dem Viewer nicht verbunden.",
        ],
      },
      {
        title: "Datenschutz und Weiterverarbeitung",
        paragraphs: [
          "Die Datei wird vollständig im Browser verarbeitet. Sie können die Rechnung als PDF oder die Rechnungsdaten als JSON herunterladen. Achten Sie darauf, ZUGFeRD-Dateien nur an berechtigte Personen weiterzugeben – sie enthalten vollständige Rechnungsdaten.",
        ],
      },
    ],
    steps: [
      "ZUGFeRD-PDF oder CII-XML in den Viewer laden.",
      "Eingebettete XML wird automatisch erkannt und ausgelesen.",
      "Rechnung, Felder und XML prüfen und bei Bedarf exportieren.",
    ],
    faqs: [
      {
        question: "Wie finde ich die XML in einem ZUGFeRD-PDF?",
        answer:
          "Sie müssen die XML nicht selbst suchen. Der Viewer prüft das PDF auf eingebettete Dateien wie factur-x.xml und liest diese automatisch aus.",
      },
      {
        question: "Kann ich die sichtbare PDF-Seite sehen?",
        answer:
          "Der Viewer zeigt die Daten aus der XML in einer eigenen Rechnungsansicht. Das Original-PDF bleibt auf Ihrem Gerät und kann weiterhin mit jedem PDF-Betrachter geöffnet werden.",
      },
      {
        question: "Wird mein Dokument hochgeladen?",
        answer:
          "Nein. Die Extraktion und Anzeige erfolgen lokal im Browser. Die Datei verlässt Ihr Gerät nicht.",
      },
    ],
    related: ["zugferd-validator", "zugferd-pdf-erstellen", "pdf-in-xrechnung-umwandeln"],
  },
  {
    slug: "zugferd-pdf-erstellen",
    updated: "2026-12-15",
    sources: [SOURCES.ferdZugferd, SOURCES.ustg14],
    name: "ZUGFeRD PDF erstellen",
    category: "zugferd",
    icon: "FilePlus2",
    title: "ZUGFeRD PDF erstellen – mit XML & PDF/A-3",
    description:
      "ZUGFeRD-PDF mit sichtbarer Rechnung und eingebetteter CII-XML erzeugen. Mit Pflichtfeldprüfung, XML-Download und lokaler Verarbeitung.",
    h1: "ZUGFeRD PDF erstellen",
    lead:
      "Erzeugen Sie eine hybride E-Rechnung: ein lesbares PDF/A-3 mit einer eingebetteten CII-XML im Profil EN 16931. Die sichtbare Rechnung ist für Menschen gedacht, die XML für die automatische Verarbeitung – beides entsteht in einem Schritt.",
    featureList: [
      "PDF/A-3B mit eingebetteter factur-x.xml",
      "Profil EN 16931 (CII) für B2B",
      "PDF- und XML-Download",
      "Keine Anmeldung, keine Speicherung",
    ],
    sections: [
      {
        title: "PDF/A-3 und XML in einem Dokument",
        paragraphs: [
          "ZUGFeRD und Factur-X sind hybride Formate: Das PDF enthält die menschenlesbare Rechnung, die XML die strukturierten Daten. Der Empfänger kann beides nutzen – je nachdem, wie weit sein Rechnungsprozess automatisiert ist.",
          "KlarRechnung erzeugt das PDF mit eingebetteten Schriften und einer eingebetteten factur-x.xml. Die XML wird vor der Ausgabe auf Pflichtfelder und Summen geprüft. Das Ergebnis eignet sich für den Versand an B2B-Empfänger, die ZUGFeRD oder Factur-X akzeptieren.",
        ],
      },
      {
        title: "Profil EN 16931 und aktuelle Versionen",
        paragraphs: [
          "Die erzeugte XML nutzt das Profil EN 16931. ZUGFeRD 2.6 und Factur-X 1.10 wurden am 8. Dezember 2026 veröffentlicht und sind für den 4. Januar 2027 vorgesehen. Die EN-16931-Profile bleiben für den B2B-Austausch der zentrale Einstieg. Wenn Ihr Empfänger eine bestimmte ZUGFeRD-Version verlangt, prüfen Sie dies vor dem ersten Versand.",
          "Andere Profile wie MINIMUM, BASIC oder BASIC WL sind für viele Rechnungsprozesse nicht ausreichend und werden von diesem Tool nicht erzeugt. Für Rechnungen an öffentliche Auftraggeber ist in der Regel die reine XRechnung erforderlich.",
        ],
      },
      {
        title: "Was der Empfänger braucht",
        paragraphs: [
          "Der Empfänger benötigt ein Programm, das ZUGFeRD/Factur-X lesen kann, oder er nutzt die sichtbare PDF-Rechnung. Für die Archivierung sollten Sie das erzeugte Dokument unverändert speichern. Änderungen an PDF oder XML können die Nachvollziehbarkeit beeinträchtigen.",
        ],
      },
    ],
    steps: [
      "Rechnungsdaten und Positionen eingeben.",
      "XRechnung-Pflichtangaben wie elektronische Adressen und Ansprechpartner prüfen – sie erleichtern die Verarbeitung auch bei ZUGFeRD.",
      "ZUGFeRD-PDF erstellen und optional die separat herunterladbare CII-XML ablegen.",
    ],
    faqs: [
      {
        question: "Ist das erzeugte PDF wirklich ZUGFeRD?",
        answer:
          "Das PDF enthält eine CII-XML nach EN 16931 und ist als PDF/A-3B mit den Factur-X-Metadaten aufgebaut. Die erzeugten Beispieldokumente wurden mit PDF/A-Validierung und einem ZUGFeRD-Validator geprüft. Für den produktiven Einsatz sollten Sie den Empfänger und Ihre Ablagevorgaben berücksichtigen.",
      },
      {
        question: "Kann ich die XML separat herunterladen?",
        answer:
          "Ja. Neben dem hybriden PDF können Sie die reine XML-Datei herunterladen, etwa für die Ablage oder für ein anderes Zielsytem.",
      },
      {
        question: "Werden Rechnungsdaten gespeichert?",
        answer:
          "Nein. Die Rechnung wird vollständig im Browser erzeugt. Es werden keine Daten an KlarRechnung übertragen.",
      },
      {
        question: "Funktioniert das auch für Behörden?",
        answer:
          "Für öffentliche Auftraggeber ist die XRechnung der maßgebliche Standard. Verwenden Sie dafür den XRechnung Generator. Ein ZUGFeRD-PDF ist kein Ersatz für die geforderte XRechnung.",
      },
    ],
    related: ["zugferd-validator", "zugferd-viewer", "rechnung-erstellen"],
    featured: true,
    badge: "Beliebt",
  },
  {
    slug: "pdf-in-xrechnung-umwandeln",
    updated: "2026-12-15",
    sources: [SOURCES.kositXrechnung, SOURCES.ferdZugferd, SOURCES.ustg14],
    name: "PDF in XRechnung umwandeln",
    category: "zugferd",
    icon: "FileUp",
    title: "PDF in XRechnung umwandeln – kostenlos",
    description:
      "PDF-Rechnung hochladen, Daten auslesen und als XRechnung 3.0.2 XML exportieren. Mit Review, automatischer Prüfung und lokaler Verarbeitung.",
    h1: "PDF in XRechnung umwandeln",
    lead:
      "Sie haben Ihre Rechnung nur als PDF? KlarRechnung liest den Rechnungstext aus, erkennt zentrale Felder und bereitet sie für die XRechnung vor. Vor dem Export prüfen und ergänzen Sie die Daten – erst dann wird die XML erzeugt.",
    featureList: [
      "PDF auslesen – ohne Scan-OCR",
      "Erkennung von Rechnungsnummer, Datum, Beträgen und USt-Ids",
      "Eingebettete ZUGFeRD-/XRechnung-XML wird bevorzugt verwendet",
      "Manuelle Kontrolle vor jedem Export",
    ],
    sections: [
      {
        title: "Was technisch möglich ist – und wo die Grenzen liegen",
        paragraphs: [
          "Aus digital erstellten PDFs lassen sich Texte und damit häufig auch Rechnungsnummer, Datum, Beträge, USt-IdNr. oder IBAN auslesen. Namen und Anschriften sind dagegen stark vom Layout abhängig. KlarRechnung trifft deshalb keine stillen Annahmen: Sie erhalten einen Vorschlag, den Sie vor dem Export prüfen und ergänzen.",
          "Gescannte oder abfotografierte Rechnungen enthalten keinen maschinenlesbaren Text. Eine Texterkennung (OCR) ist in diesem Tool nicht enthalten. Solche PDFs werden mit einem klaren Hinweis abgelehnt.",
        ],
      },
      {
        title: "Wenn die PDF bereits eine E-Rechnung ist",
        paragraphs: [
          "Manche PDFs enthalten bereits eine ZUGFeRD-/Factur-X- oder XRechnung-XML. In diesem Fall liest KlarRechnung bevorzugt die strukturierte XML und nicht den PDF-Text. Das ist deutlich zuverlässiger.",
          "Bei einer ZUGFeRD-XML kann es sich um andere Rechnungsdaten handeln als im PDF-Text. Prüfen Sie vor dem Export, ob alle XRechnung-Pflichtfelder vorhanden sind – insbesondere Buyer Reference, Verkäuferkontakt und elektronische Adressen.",
        ],
      },
      {
        title: "Pflichtfelder und Prüfung vor dem Export",
        paragraphs: [
          "Die XRechnung verlangt zusätzliche Angaben, die in einem einfachen PDF fehlen können. Das Tool zeigt fehlende Pflichtfelder vor dem Export an. Erst wenn die XML die Prüfung besteht, erhalten Sie die finale Datei.",
          "Die Daten bleiben dabei vollständig in Ihrem Browser. Es findet keine automatische Übermittlung an Dritte statt.",
        ],
      },
    ],
    steps: [
      "PDF-Rechnung ablegen. Zuerst wird geprüft, ob eine eingebettete XML vorhanden ist.",
      "Andernfalls wird der Text ausgelesen und als Vorschlag übernommen.",
      "Fehlende Angaben ergänzen, Pflichtfelder prüfen und die XRechnung XML herunterladen.",
    ],
    faqs: [
      {
        question: "Werden auch gescannte Rechnungen erkannt?",
        answer:
          "Nein. Das Tool unterstützt nur PDFs mit maschinenlesbarem Text oder eingebetteter XML. Gescannte Rechnungen benötigen eine OCR-Vorverarbeitung.",
      },
      {
        question: "Sind die ausgelesenen Daten korrekt?",
        answer:
          "Nicht garantiert. Die Erkennung ist ein Vorschlag. Prüfen Sie Rechnungsnummer, Datum, Beträge, Steuersätze, Anschriften und Steuerkennungen immer selbst, bevor Sie die XRechnung versenden.",
      },
      {
        question: "Kann ich ein ZUGFeRD-PDF direkt in XRechnung umwandeln?",
        answer:
          "Ja, wenn die XML vollständig ist und die XRechnung-Pflichtfelder ergänzt werden können. Nutzen Sie dafür zusätzlich den speziellen Konverter „ZUGFeRD in XRechnung umwandeln“.",
      },
      {
        question: "Bleibt die Rechnung auf meinem Computer?",
        answer:
          "Ja. Die PDF- und XML-Verarbeitung erfolgt vollständig lokal im Browser. Es werden keine Dateien hochgeladen.",
      },
    ],
    related: ["xrechnung-generator", "xrechnung-validator", "zugferd-in-xrechnung-umwandeln"],
    featured: true,
    badge: "PDF",
  },
  {
    slug: "zugferd-in-xrechnung-umwandeln",
    updated: "2026-12-15",
    sources: [SOURCES.ferdZugferd, SOURCES.kositXrechnung],
    name: "ZUGFeRD in XRechnung umwandeln",
    category: "zugferd",
    icon: "Repeat2",
    title: "ZUGFeRD in XRechnung umwandeln – kostenlos",
    description:
      "ZUGFeRD-PDF oder CII-XML als XRechnung 3.0.2 UBL-XML exportieren. Daten prüfen, fehlende Pflichtfelder ergänzen und lokal herunterladen.",
    h1: "ZUGFeRD in XRechnung umwandeln",
    lead:
      "Wechseln Sie von der hybriden ZUGFeRD-Rechnung zur reinen XRechnung. KlarRechnung liest die CII-Daten, prüft sie und führt Sie durch die XRechnung-Pflichtfelder, die in der Ausgangsrechnung fehlen können.",
    featureList: [
      "ZUGFeRD-PDF oder CII-XML als Quelle",
      "Export als XRechnung 3.0.2 (UBL)",
      "Review der Pflichtfelder vor dem Export",
      "Verarbeitung vollständig im Browser",
    ],
    sections: [
      {
        title: "Formatwechsel mit Datenprüfung",
        paragraphs: [
          "ZUGFeRD nutzt CII, XRechnung unterstützt UBL und CII. Beide basieren auf EN 16931. Beim Wechsel werden die Rechnungsdaten in das UBL-Format der XRechnung übertragen und auf die XRechnung-Pflichtfelder geprüft.",
          "Die XRechnung verlangt unter anderem eine Buyer Reference, einen Verkäufer-Ansprechpartner mit Telefon und E-Mail sowie elektronische Adressen. Diese Angaben fehlen in einer ZUGFeRD-Rechnung häufig. Sie werden vor dem Export ergänzt.",
        ],
      },
      {
        title: "Was nicht automatisch übernommen wird",
        paragraphs: [
          "Zu- und Abschläge, Gutschriften und komplexe Sonderfälle werden nicht in jedem Fall vollständig übertragen. Bei solchen Rechnungen bricht der Konverter mit einem Hinweis ab oder verlangt eine manuelle Prüfung. Für Rechnungen mit Gutschrift (TypeCode 381) ist der Export als XRechnung derzeit nicht vorgesehen.",
          "Auch Rechnungen in Fremdwährung oder mit Steuerkategorien außerhalb der unterstützten Konstellationen benötigen eine fachliche Prüfung.",
        ],
      },
      {
        title: "Für B2G und B2B",
        paragraphs: [
          "Öffentliche Auftraggeber verlangen in der Regel die XRechnung. Im B2B ist die XRechnung ebenfalls ein zulässiges Format. Der Wechsel kann sinnvoll sein, wenn ein Empfänger kein ZUGFeRD verarbeiten kann. Klären Sie vorab, welches Format Ihr Kunde erwartet.",
        ],
      },
    ],
    steps: [
      "ZUGFeRD-PDF oder CII-XML laden. Die XML wird ausgelesen.",
      "Rechnungsdaten und fehlende XRechnung-Pflichtfelder prüfen und ergänzen.",
      "XRechnung erstellen, validieren und als UBL-XML herunterladen.",
    ],
    faqs: [
      {
        question: "Ist die XRechnung danach dieselbe Rechnung?",
        answer:
          "Die inhaltlichen Daten werden übertragen. UBL und CII sind unterschiedliche XML-Syntaxen. Prüfen Sie den Export vor dem Versand, insbesondere bei abweichenden Steuerfällen.",
      },
      {
        question: "Kann ich eine ZUGFeRD-PDF direkt hochladen?",
        answer: "Ja. Die eingebettete XML wird automatisch extrahiert und als Quelle verwendet.",
      },
      {
        question: "Was ist mit Zu- und Abschlägen?",
        answer:
          "Diese werden derzeit nicht vollständig übertragen. Der Konverter weist darauf hin, wenn die Rechnung solche Bestandteile enthält.",
      },
      {
        question: "Warum verlangt der Konverter zusätzliche Angaben?",
        answer:
          "XRechnung stellt strengere Anforderungen an Kontaktdaten, elektronische Adressen und Buyer Reference. Ohne diese Angaben wäre die erzeugte XML nicht XRechnung-konform.",
      },
    ],
    related: ["pdf-in-xrechnung-umwandeln", "zugferd-validator", "xrechnung-validator"],
  },
];
