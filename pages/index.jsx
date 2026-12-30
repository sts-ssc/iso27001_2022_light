import React, { useEffect, useMemo, useState } from "react";
import { gradeOfAvg } from "../lib/reifegrad.mjs";
import { COBIT, CONTROLS, CONTROL_IDS, DOMAINS, cobitByVal } from "../lib/controls.mjs";
import { contact } from "../lib/contact.mjs";
import { axis, bar, barAvg, chip, chipAvg, field, legend, printReport } from "../lib/report";
import { Contact, Accordion, Donut, GradeBars, GradeChip, GradeFilter, GradePicker, Icon, Legend, Message, Progress, Shell, Track } from "../components/ui";

const CTRL_DETAILS = {"ISMS-4.1": {"expl": "Die Organisation muss die externen und internen Faktoren bestimmen, die ihre Fähigkeit beeinflussen, die beabsichtigten Ergebnisse des ISMS zu erreichen. Dazu gehören regulatorische, technologische, marktbezogene und operative Einflussgrössen.", "req": "- Dokumentierte Analyse des externen Kontexts (Regulierung, Markt, Technologie, Wettbewerber)\n- Dokumentierte Analyse des internen Kontexts (Strategie, Prozesse, Ressourcen, Kultur)\n- Regelmässige Überprüfung und Aktualisierung der Kontextanalyse (mindestens jährlich)\n- Nachvollziehbare Verknüpfung zum ISMS-Anwendungsbereich"}, "ISMS-4.2": {"expl": "Die Organisation muss die relevanten interessierten Parteien (Stakeholder) und ihre sicherheitsrelevanten Anforderungen kennen. Dies umfasst Kunden, Regulatoren, Lieferanten, Mitarbeitende und weitere Parteien.", "req": "- Liste der relevanten interessierten Parteien mit Beschreibung ihrer Anforderungen\n- Dokumentierte Analyse der gesetzlichen, regulatorischen und vertraglichen Verpflichtungen\n- Verfahren zur regelmässigen Überprüfung der Stakeholder-Anforderungen\n- Nachweise, dass Stakeholder-Anforderungen im ISMS berücksichtigt sind"}, "ISMS-4.3": {"expl": "Die Organisation muss die Grenzen und die Anwendbarkeit des ISMS klar festlegen und dokumentieren. Der Anwendungsbereich definiert, welche Teile der Organisation, Prozesse, Systeme und Standorte durch das ISMS abgedeckt sind.", "req": "- Schriftlich dokumentierter ISMS-Anwendungsbereich (Scope-Dokument)\n- Begründung für Einschlüsse und Ausschlüsse\n- Beschreibung der Schnittstellen und Abhängigkeiten zu ausgeschlossenen Einheiten\n- Aktueller Stand (letzte Überarbeitung datiert und genehmigt)"}, "ISMS-4.4": {"expl": "Die Organisation muss ein ISMS aufbauen, verwirklichen, aufrechterhalten und kontinuierlich verbessern. Dies beinhaltet alle Prozesse, Rollen, Dokumente und Massnahmen, die für das ISMS erforderlich sind.", "req": "- Vollständige ISMS-Dokumentation (Richtlinien, Verfahren, Nachweise)\n- Nachgewiesene Umsetzung aller ISMS-Prozesse im Betrieb\n- Dokumentierte Wechselwirkungen zwischen den ISMS-Prozessen\n- Nachweis der kontinuierlichen Pflege und Aktualisierung des ISMS"}, "ISMS-5.1": {"expl": "Die oberste Leitung muss aktive Führung und Verpflichtung für das ISMS demonstrieren. Dies geht über die formale Genehmigung von Dokumenten hinaus und umfasst die Integration der Informationssicherheit in die Unternehmensstrategie.", "req": "- Nachweisbare Genehmigung der Informationssicherheitspolitik durch die Geschäftsleitung\n- Zuweisung von ISMS-Ressourcen (Budget, Personal) durch die Führung\n- Sicherstellung der ISMS-Integration in Geschäftsprozesse\n- Managementbewertung mit dokumentierten Ergebnissen und Beschlüssen"}, "ISMS-5.2": {"expl": "Die Organisation muss eine Informationssicherheitspolitik festlegen, die den Zweck der Organisation widerspiegelt, Sicherheitsziele enthält und das Engagement zur Erfüllung der Anforderungen und zur kontinuierlichen Verbesserung ausdrückt.", "req": "- Gültige, genehmigte Informationssicherheitspolitik (IS-Politik)\n- Abdeckung von Sicherheitszielen, Verantwortlichkeiten und Verbesserungsverpflichtung\n- Nachweisliche Kommunikation an alle Mitarbeitenden\n- Regelmässige Überprüfung und Aktualisierung (mindestens jährlich)"}, "ISMS-5.3": {"expl": "Die oberste Leitung muss sicherstellen, dass Verantwortlichkeiten und Befugnisse für informationssicherheitsrelevante Rollen zugewiesen und kommuniziert werden. Mindestens eine Rolle muss für die ISMS-Konformität verantwortlich sein.", "req": "- Dokumentierte ISMS-Rollen und Verantwortlichkeiten (Organigramm, Stellenbeschreibungen)\n- Namentliche Benennung des CISO oder IS-Verantwortlichen\n- Klare Stellvertretungsregelungen\n- Nachweis der Kommunikation der Rollen an die Betroffenen"}, "ISMS-6.1.1": {"expl": "Die Organisation muss bei der ISMS-Planung die Kontextfaktoren und Stakeholder-Anforderungen berücksichtigen und Risiken und Chancen bestimmen, die behandelt werden müssen, um die ISMS-Ziele zu erreichen.", "req": "- Dokumentierter Prozess zur Identifikation von Risiken und Chancen\n- Nachvollziehbare Verknüpfung zu Kontext (4.1) und Stakeholdern (4.2)\n- Geplante und umgesetzte Massnahmen zur Risikobehandlung\n- Bewertung der Wirksamkeit der Massnahmen"}, "ISMS-6.1.2": {"expl": "Die Organisation muss einen dokumentierten Prozess zur Risikobeurteilung etablieren, der Risikokriterien festlegt, Risiken identifiziert/analysiert/bewertet und zu konsistenten, reproduzierbaren Ergebnissen führt.", "req": "- Dokumentierte Risikobeurteilungsmethodik mit Akzeptanzkriterien\n- Aktuelles Risikoregister mit Eigentümern, Wahrscheinlichkeit, Auswirkung, Risikoniveau\n- Nachweise regelmässiger Risikobeurteilungen (mindestens jährlich oder bei wesentlichen Änderungen)\n- Identifikation der Risikoeigentümer"}, "ISMS-6.1.3": {"expl": "Die Organisation muss einen Prozess zur Risikobehandlung betreiben, der geeignete Optionen auswählt, Massnahmen aus Anhang A berücksichtigt und einen Risikobehandlungsplan erstellt, der von den Risikoeigentümern genehmigt wird.", "req": "- Dokumentierter Risikobehandlungsplan mit Massnahmen, Verantwortlichen und Terminen\n- Erklärung zur Anwendbarkeit (Statement of Applicability, SoA) mit Begründungen\n- Genehmigung des Plans durch Risikoeigentümer\n- Nachweis der Umsetzung der Massnahmen"}, "ISMS-6.2": {"expl": "Die Organisation muss messbare Informationssicherheitsziele für relevante Funktionen und Ebenen festlegen und dokumentieren, sowie planen wie diese erreicht werden.", "req": "- Dokumentierte IS-Ziele auf relevanten Ebenen (gesamt, Abteilung, Projekt)\n- Messbare Zielformulierungen mit Indikatoren (KPIs)\n- Massnahmenplan zur Zielerreichung mit Verantwortlichen und Terminen\n- Nachweis der Verfolgung und Bewertung der Zielerreichung"}, "ISMS-6.3": {"expl": "Wenn die Organisation Änderungen am ISMS plant, müssen diese in geplanter und kontrollierter Weise durchgeführt werden, um die Wirksamkeit des ISMS zu erhalten.", "req": "- Dokumentierter Change-Management-Prozess für ISMS-Änderungen\n- Bewertung der Auswirkungen geplanter Änderungen auf das ISMS\n- Genehmigungsverfahren für wesentliche ISMS-Änderungen\n- Nachweise der kontrollierten Durchführung von Änderungen"}, "ISMS-7.1": {"expl": "Die Organisation muss die erforderlichen Ressourcen (Personal, Budget, Infrastruktur, Technologie) für den Aufbau, Betrieb und die Verbesserung des ISMS bestimmen und bereitstellen.", "req": "- Dokumentierter ISMS-Ressourcenbedarf und zugewiesene Ressourcen\n- Nachweis der Budgetzuweisung für IS-Massnahmen\n- Stellenplan mit IS-relevanten Rollen und Besetzungsnachweis\n- Nachweis ausreichender technischer Ressourcen (Tools, Systeme)"}, "ISMS-7.2": {"expl": "Die Organisation muss die erforderliche Kompetenz für ISMS-relevante Rollen bestimmen, sicherstellen dass Personen die benötigte Kompetenz besitzen und gegebenenfalls Massnahmen zur Kompetenzentwicklung ergreifen.", "req": "- Dokumentierte Kompetenzanforderungen für IS-relevante Rollen\n- Ausbildungs- und Schulungsnachweise (Zertifikate, Trainingsbelege)\n- Prozess zur Kompetenzbedarfsermittlung und -entwicklung\n- Regelmässige Kompetenzbeurteilung und Aktualisierung"}, "ISMS-7.3": {"expl": "Alle Personen unter Kontrolle der Organisation müssen über die IS-Politik, ihren Beitrag zur ISMS-Wirksamkeit und die Konsequenzen bei Nichterfüllung informiert sein.", "req": "- Awareness-Programm mit regelmässigen Schulungen (mindestens jährlich)\n- Teilnahmenachweise und Schulungsauswertungen\n- Kommunikation der IS-Politik an alle Mitarbeitenden\n- Nachweis der Sensibilisierung für aktuelle Bedrohungen (z.B. Phishing)"}, "ISMS-7.4": {"expl": "Die Organisation muss die internen und externen Kommunikationserfordernisse für das ISMS festlegen: was, wann, mit wem und wie kommuniziert wird.", "req": "- Dokumentierter Kommunikationsplan für ISMS-relevante Informationen\n- Definierten Kanälen und Frequenzen für IS-Kommunikation\n- Verfahren für die Kommunikation bei Sicherheitsvorfällen\n- Nachweise der durchgeführten ISMS-Kommunikation"}, "ISMS-7.5": {"expl": "Das ISMS muss alle von der Norm geforderten und von der Organisation als notwendig bestimmten dokumentierten Informationen enthalten. Diese müssen erstellt, aktuell gehalten und gesteuert werden.", "req": "- Vollständiges Dokumentenverzeichnis aller ISMS-Dokumente\n- Dokumentenmanagementsystem mit Versionskontrolle und Genehmigungsverfahren\n- Klare Regeln für Erstellung, Überarbeitung und Freigabe\n- Zugangsschutz und Verfügbarkeitssicherung für ISMS-Dokumente"}, "ISMS-8.1": {"expl": "Die Organisation muss die für das ISMS erforderlichen Prozesse planen, umsetzen und steuern. Dies umfasst die Umsetzung der in der Planung (Kap. 6) festgelegten Massnahmen und das Management geplanter und ungeplanter Änderungen.", "req": "- Dokumentierte Betriebsverfahren für IS-relevante Prozesse\n- Nachweis der Umsetzung des Risikobehandlungsplans\n- Change-Management-Verfahren für Betriebsänderungen\n- Steuerung und Überwachung ausgelagerter Prozesse"}, "ISMS-8.2": {"expl": "Die Organisation muss in geplanten Abständen und bei wesentlichen Änderungen Informationssicherheitsrisikobeurteilungen durchführen und dokumentieren.", "req": "- Nachweis regelmässiger Risikobeurteilungen (mindestens jährlich)\n- Durchführung bei wesentlichen Änderungen (neue Systeme, neue Prozesse)\n- Dokumentierte Ergebnisse jeder Risikobeurteilung\n- Nachvollziehbare Entscheidungsgrundlage für Massnahmen"}, "ISMS-8.3": {"expl": "Die Organisation muss den Risikobehandlungsplan umsetzen und die Ergebnisse dokumentieren.", "req": "- Nachweis der Umsetzung aller geplanten Risikobehandlungsmassnahmen\n- Regelmässige Statusberichte zum Risikobehandlungsplan\n- Dokumentation verbleibender Restrisiken und Akzeptanzentscheide\n- Aktualisierung des Plans bei Änderungen"}, "ISMS-9.1": {"expl": "Die Organisation muss bestimmen, was überwacht und gemessen werden muss, und geeignete Methoden anwenden, um gültige und reproduzierbare Ergebnisse zu erzielen.", "req": "- Kennzahlensystem (KPIs/KRIs) für IS-Leistung und ISMS-Wirksamkeit\n- Dokumentierte Mess- und Überwachungsverfahren\n- Regelmässige Berichterstattung der IS-Kennzahlen an das Management\n- Nachweise der Analysen und Bewertungen"}, "ISMS-9.2": {"expl": "Die Organisation muss in geplanten Abständen interne Audits durchführen, um zu beurteilen ob das ISMS die eigenen Anforderungen und die Normforderungen erfüllt und wirksam umgesetzt wird.", "req": "- Dokumentiertes internes Auditprogramm mit jährlichem Auditplan\n- Qualifizierte und unabhängige interne Auditoren\n- Auditberichte mit Feststellungen und Empfehlungen\n- Nachweise der Korrekturmassnahmen aus Audits"}, "ISMS-9.3": {"expl": "Die oberste Leitung muss das ISMS in geplanten Abständen bewerten, um dessen fortdauernde Eignung, Angemessenheit und Wirksamkeit sicherzustellen.", "req": "- Dokumentierte Managementbewertung (mindestens jährlich) mit Protokoll\n- Abdeckung aller Pflichtthemen gemäss ISO 27001 Kap. 9.3\n- Beschlüsse zu Verbesserungen, Ressourcen und ISMS-Anpassungen\n- Nachverfolgung der Beschlüsse bis zur Umsetzung"}, "ISMS-10.1": {"expl": "Die Organisation muss die Eignung, Angemessenheit und Wirksamkeit des ISMS fortlaufend verbessern, basierend auf Auditergebnissen, Kennzahlen, Vorfällen und der Managementbewertung.", "req": "- Dokumentierter Verbesserungsprozess mit Nachverfolgung\n- Verbesserungsmassnahmen aus Audits, Vorfällen und Managementbewertung\n- Nachweis umgesetzter Verbesserungen und ihrer Wirksamkeit\n- Trends der ISMS-Leistungsentwicklung dokumentiert"}, "ISMS-10.2": {"expl": "Wenn eine Nichtkonformität auftritt, muss die Organisation reagieren, die Ursachen bestimmen, Korrekturmassnahmen ergreifen und deren Wirksamkeit überprüfen.", "req": "- Dokumentiertes Verfahren für Nichtkonformitäten und Korrekturmassnahmen (CAPA-Prozess)\n- Register aller Nichtkonformitäten mit Ursachenanalyse und Massnahmen\n- Nachweis der Wirksamkeitsprüfung durchgeführter Massnahmen\n- Eskalationsverfahren für wiederholte oder schwerwiegende Nichtkonformitäten"}, "A-5.1": {"expl": "Die Organisation muss eine übergeordnete Informationssicherheitspolitik sowie themenspezifische Richtlinien definieren, die von der Geschäftsleitung genehmigt und regelmässig überprüft werden.", "req": "- Genehmigte Informationssicherheitspolitik (IS-Politik)\n- Themenspezifische Richtlinien (z.B. Zugang, Klassifizierung, Vorfallmanagement, BYOD)\n- Kommunikation an alle Mitarbeitenden und relevante externe Parteien\n- Regelmässige Überprüfung (mindestens jährlich) mit Versionshistorie"}, "A-5.2": {"expl": "Die Organisation muss IS-Rollen und Verantwortlichkeiten gemäss den Bedürfnissen des Unternehmens definieren und zuweisen.", "req": "- Dokumentierte IS-Rollenmatrix mit namentlicher Zuweisung\n- Stellenbeschreibungen mit IS-Verantwortlichkeiten\n- Benannter CISO oder IS-Verantwortlicher mit klaren Befugnissen\n- Kommunikation der Rollen an alle Betroffenen"}, "A-5.3": {"expl": "Sich widersprechende Aufgaben und Verantwortungsbereiche müssen voneinander getrennt werden, um das Risiko unbefugter oder unbeabsichtigter Änderungen zu verringern.", "req": "- Dokumentierte Aufgabentrennungsmatrix für kritische Prozesse und Systeme\n- Technische Kontrollen zur Durchsetzung der Aufgabentrennung (Berechtigungskonzept)\n- Regelungen für Ausnahmesituationen (Notfallzugang) mit Protokollierung\n- Regelmässige Überprüfung der Aufgabentrennungsregelungen"}, "A-5.4": {"expl": "Die Leitung muss sicherstellen, dass alle Mitarbeitenden die Informationssicherheit gemäss den IS-Richtlinien und Verfahren der Organisation umsetzen.", "req": "- Nachweis der aktiven Förderung von IS-Compliance durch die Leitung\n- Einbettung von IS-Anforderungen in Zielvereinbarungen\n- Regelmässige IS-Kommunikation durch Führungskräfte\n- Konsequente Handhabung von IS-Verstössen"}, "A-5.5": {"expl": "Die Organisation muss geeignete Kontakte mit relevanten Behörden (Datenschutzbehörden, Strafverfolgung, Regulatoren) pflegen, die im Bedarfsfall aktiviert werden können.", "req": "- Liste relevanter Behörden mit Ansprechpartnern und Kontaktdaten\n- Dokumentiertes Verfahren zur Kontaktaufnahme bei Vorfällen\n- Klärung gesetzlicher Melde- und Benachrichtigungspflichten\n- Nachweis bestehender Kontakte und Kommunikationskanäle"}, "A-5.6": {"expl": "Die Organisation muss Kontakte zu Fachverbänden, IS-Foren und anderen Interessensgruppen pflegen, um aktuelle Bedrohungsinformationen und Best Practices zu erhalten.", "req": "- Mitgliedschaft in relevanten IS-Organisationen oder Informationsaustauschplattformen\n- Dokumentierte Kontakte zu IS-Fachverbänden und CERTs\n- Regelmässiger Austausch über aktuelle Bedrohungen und Massnahmen\n- Einbindung der erhaltenen Informationen in das IS-Programm"}, "A-5.7": {"expl": "Die Organisation muss Informationen über Bedrohungen erheben und analysieren, um gezielte Sicherheitsmassnahmen zu ergreifen und Angriffe frühzeitig zu erkennen.", "req": "- Abonnement von Threat-Intelligence-Quellen (CERTs, ISACs, kommerzielle Dienste)\n- Dokumentierter Prozess zur Analyse und Nutzung von Bedrohungsinformationen\n- Integration in Security-Monitoring und Incident-Response\n- Regelmässige Bedrohungslageberichte für die Geschäftsleitung"}, "A-5.8": {"expl": "IS-Anforderungen müssen in alle Projekte integriert werden, unabhängig von Art und Grösse des Projekts, um sicherzustellen, dass IS von Anfang an berücksichtigt wird.", "req": "- IS-Anforderungen als fester Bestandteil des Projektmanagement-Frameworks\n- IS-Risikobeurteilung als Pflichtschritt in der Projektplanung\n- IS-Verantwortlicher als definierte Rolle in Projekten\n- IS-Abnahmekriterien vor Projektabschluss"}, "A-5.9": {"expl": "Die Organisation muss ein vollständiges und aktuelles Inventar aller Informationen und damit verbundenen Werte (Assets) führen, mit klar zugewiesenen Eigentümern.", "req": "- Gepflegtes Asset-Inventar mit Klassifizierung und Eigentümerzuweisung\n- Abdeckung von Daten, Systemen, Anwendungen, Hardware und Dienstleistungen\n- Dokumentierter Prozess zur Aktualisierung des Inventars\n- Regelmässige Überprüfung auf Vollständigkeit"}, "A-5.10": {"expl": "Regeln für den zulässigen Gebrauch von Informationen und Assets müssen festgelegt, dokumentiert und umgesetzt werden.", "req": "- Dokumentierte Acceptable-Use-Policy (AUP) für Informationen und IT-Assets\n- Abdeckung von persönlicher Nutzung, BYOD, Cloud-Diensten und mobilen Geräten\n- Schulung und Bestätigung der Kenntnisnahme durch Mitarbeitende\n- Massnahmen bei Verstössen"}, "A-5.11": {"expl": "Mitarbeitende und Dritte müssen bei Beendigung des Arbeitsverhältnisses oder Vertrags alle Werte der Organisation zurückgeben.", "req": "- Dokumentierter Offboarding-Prozess mit Asset-Rückgabecheckliste\n- Nachweis der vollständigen Asset-Rückgabe (Unterschrift)\n- Verfahren für unvollständige Rückgabe oder Verlust\n- Einbindung in HR-Prozesse"}, "A-5.12": {"expl": "Informationen müssen gemäss den IS-Anforderungen auf Basis von Vertraulichkeit, Integrität, Verfügbarkeit und gesetzlichen Anforderungen klassifiziert werden.", "req": "- Dokumentiertes Informationsklassifizierungsschema (z.B. öffentlich, intern, vertraulich, streng vertraulich)\n- Verfahren zur Klassifizierung neuer Informationen\n- Schulung der Mitarbeitenden im Umgang mit klassifizierten Informationen\n- Regelmässige Überprüfung von Klassifizierungen"}, "A-5.13": {"expl": "Verfahren zur Kennzeichnung von Informationen gemäss dem Klassifizierungsschema müssen entwickelt und umgesetzt werden.", "req": "- Dokumentierte Kennzeichnungsverfahren für alle Informationsarten (digital, physisch)\n- Technische Umsetzung der Kennzeichnung (z.B. Header/Footer, Metadaten, Labels)\n- Schulung der Mitarbeitenden zur korrekten Kennzeichnung\n- Kontrolle der Kennzeichnungsqualität"}, "A-5.14": {"expl": "Regeln, Verfahren und Vereinbarungen für die sichere Übermittlung von Informationen innerhalb der Organisation und an externe Parteien müssen vorhanden sein.", "req": "- Richtlinie für sichere Informationsübermittlung (E-Mail, Cloud, physisch)\n- Verschlüsselungsanforderungen für sensible Übermittlungen\n- Vereinbarungen mit externen Empfängern (NDA, Datenschutzvereinbarungen)\n- Technische Kontrollen (E-Mail-Verschlüsselung, sichere Dateiübertragung)"}, "A-5.15": {"expl": "Regeln zur Steuerung des physischen und logischen Zugangs zu Informationen und Assets müssen auf Basis von Geschäfts- und IS-Anforderungen festgelegt und umgesetzt werden.", "req": "- Dokumentiertes Berechtigungskonzept (Role-Based Access Control)\n- Need-to-know-Prinzip und Least-Privilege-Grundsatz\n- Genehmigungsverfahren für Zugriffserteilung und -entzug\n- Regelmässige Überprüfung (Re-Zertifizierung) der Berechtigungen"}, "A-5.16": {"expl": "Der gesamte Lebenszyklus von Identitäten (Benutzerkonten) muss verwaltet werden, von der Erstellung über die Pflege bis zur Deaktivierung.", "req": "- Dokumentierter Identity-Lifecycle-Management-Prozess\n- Automatisierte oder kontrollierte Kontoerstellung/-deaktivierung\n- Verfahren für privilegierte Konten und Dienstkonten\n- Regelmässige Überprüfung aktiver Konten auf Aktualität"}, "A-5.17": {"expl": "Die Zuweisung und Verwaltung von Authentisierungsinformationen muss durch einen formalen Managementprozess gesteuert werden, der sichere Passwörter und MFA fördert.", "req": "- Passwortrichtlinie mit Mindestanforderungen (Länge, Komplexität, Gültigkeit)\n- Multi-Faktor-Authentifizierung (MFA) für privilegierte und Remote-Zugänge\n- Sicheres Verfahren zur Initialpasswortvergabe und zum Passwortreset\n- Schulung der Mitarbeitenden zu sicherem Umgang mit Authentifizierungsdaten"}, "A-5.18": {"expl": "Zugangsrechte müssen gemäss der Richtlinie zur Zugangssteuerung bereitgestellt, überprüft, geändert und entfernt werden.", "req": "- Formales Beantragungsverfahren für Zugriffsrechte mit Genehmigung\n- Regelmässige Re-Zertifizierung aller Zugriffsrechte (mindestens jährlich)\n- Sofortiger Entzug bei Rollenwechsel oder Austritt\n- Protokollierung aller Zugriffsrechtsänderungen"}, "A-5.19": {"expl": "IS-Risiken aus Lieferantenbeziehungen müssen identifiziert und durch geeignete Prozesse und Vereinbarungen beherrscht werden.", "req": "- Lieferanten-IS-Richtlinie mit Mindestanforderungen an Lieferanten\n- Risikobewertung vor Aufnahme neuer Lieferantenbeziehungen\n- IS-Anforderungen als Teil jeder Lieferantenauswahl\n- Register aller kritischen Lieferanten mit Risikoklassifizierung"}, "A-5.20": {"expl": "IS-Anforderungen müssen in Verträgen mit Lieferanten festgelegt sein, abhängig von der Art der Lieferantenbeziehung.", "req": "- IS-Klauseln in allen relevanten Lieferantenverträgen\n- Regelungen zu Vertraulichkeit, Datenschutz, Vorfallmeldung und Auditrechten\n- Anforderungen an Subunternehmer des Lieferanten\n- Recht zur Überprüfung der IS-Massnahmen des Lieferanten"}, "A-5.21": {"expl": "Prozesse zur Beherrschung von IS-Risiken in der IKT-Lieferkette (Hard- und Software, Cloud-Dienste) müssen etabliert sein.", "req": "- IKT-Lieferketten-Risikoanalyse für kritische Komponenten\n- Anforderungen an Softwareherkunft und -integrität (Supply-Chain-Security)\n- Überprüfung von Software-Updates und Patches auf Authentizität\n- Verfahren bei Kompromittierung von Lieferkettenkomponenten"}, "A-5.22": {"expl": "Lieferantendienstleistungen müssen regelmässig überwacht, überprüft und bei Änderungen gesteuert werden.", "req": "- Regelmässige Lieferantenbeurteilungen/Reviews (mindestens jährlich)\n- SLA-Monitoring mit definierten Kennzahlen\n- Change-Management-Verfahren für Änderungen bei Lieferanten\n- Eskalationsverfahren bei Lieferantenvorfällen"}, "A-5.23": {"expl": "IS-Anforderungen für die Nutzung von Cloud-Diensten müssen festgelegt, umgesetzt und überwacht werden.", "req": "- Cloud-Nutzungsrichtlinie mit Genehmigungsprozess für Cloud-Dienste\n- IS-Bewertung vor Nutzung neuer Cloud-Dienste (CSPM)\n- Vertragliche IS-Anforderungen an Cloud-Anbieter\n- Monitoring der Cloud-Nutzung und -Konfiguration"}, "A-5.24": {"expl": "Die Organisation muss Prozesse, Rollen und Verantwortlichkeiten für die Handhabung von IS-Vorfällen definieren und vorbereiten.", "req": "- Dokumentierter Incident-Response-Plan (IRP)\n- Definierte Incident-Response-Rollen und -Team (CSIRT)\n- Eskalations- und Kommunikationsverfahren\n- Regelmässige Tests und Übungen des Incident-Response-Plans"}, "A-5.25": {"expl": "IS-Ereignisse müssen bewertet und entschieden werden, ob sie als Vorfälle eingestuft werden müssen.", "req": "- Klassifizierungsschema für IS-Ereignisse und -Vorfälle (Schweregrade)\n- Dokumentiertes Triageverfahren für gemeldete Ereignisse\n- Eskalationskriterien und -wege\n- Protokollierung aller Ereignisse und Entscheidungen"}, "A-5.26": {"expl": "Auf IS-Vorfälle muss gemäss dokumentierten Verfahren reagiert werden, um Schäden zu minimieren und Erkenntnisse zu gewinnen.", "req": "- Dokumentiertes Incident-Response-Verfahren mit Reaktionsschritten\n- Eindämmungs-, Beseitigungs- und Wiederherstellungsverfahren\n- Kommunikationsverfahren für interne und externe Parteien\n- Vorfallnachbereitung (Lessons Learned) als Pflichtschritt"}, "A-5.27": {"expl": "Aus IS-Vorfällen gewonnene Erkenntnisse müssen genutzt werden, um die Informationssicherheit zu verbessern und zukünftige Vorfälle zu verhindern.", "req": "- Verpflichtende Post-Incident-Review nach jedem wesentlichen Vorfall\n- Lessons-Learned-Register mit umgesetzten Verbesserungen\n- Einbindung der Erkenntnisse in Schulungen und Awareness\n- Trend-Analyse von Vorfällen zur proaktiven Verbesserung"}, "A-5.28": {"expl": "Die Organisation muss Verfahren für die Ermittlung, Sammlung und Aufbewahrung von Beweismaterial im Zusammenhang mit IS-Ereignissen etablieren.", "req": "- Dokumentiertes Verfahren zur forensischen Beweissicherung\n- Schulung des Incident-Response-Teams in digitaler Forensik\n- Manipulationssichere Protokollierung und Log-Aufbewahrung\n- Rechtlich belastbare Beweiskette (Chain of Custody)"}, "A-5.29": {"expl": "Die Organisation muss planen, wie die IS während Störungen auf einem angemessenen Niveau gehalten werden kann.", "req": "- IS-Anforderungen in Business-Continuity-Plänen berücksichtigt\n- Notfallzugangsverfahren mit angemessener Sicherheit\n- IS-Kontrollen für Backup-Systeme und Notfallbetrieb\n- Test der IS-Massnahmen in BC-Übungen"}, "A-5.30": {"expl": "Die IKT-Bereitschaft muss auf Basis von Business-Continuity-Zielen und IKT-Kontinuitätsanforderungen geplant, umgesetzt und getestet werden.", "req": "- IKT-BC-Plan mit RTO/RPO-Zielen für kritische Systeme\n- Redundanz- und Failover-Konzept für kritische IKT-Systeme\n- Regelmässige Tests der IKT-BC-Massnahmen\n- Dokumentierte Wiederherstellungsverfahren"}, "A-5.31": {"expl": "Rechtliche, gesetzliche, behördliche und vertragliche IS-Anforderungen müssen ermittelt, dokumentiert und aktuell gehalten werden.", "req": "- Register aller anwendbaren IS-Rechtsvorschriften und Verträge\n- Verantwortlicher für Compliance-Monitoring\n- Regelmässige Überprüfung auf Änderungen in Gesetzen und Regulierungen\n- Nachweise der Compliance (Audits, Zertifizierungen, Berichte)"}, "A-5.32": {"expl": "Die Organisation muss geeignete Verfahren zum Schutz der Rechte an geistigem Eigentum (Urheberrechte, Softwarelizenzen) einführen.", "req": "- Softwarelizenz-Management-Prozess und -Register\n- Richtlinie für die Nutzung und Beschaffung von Software\n- Schulung der Mitarbeitenden zu Urheberrecht und Lizenzen\n- Regelmässige Überprüfung der Lizenz-Compliance"}, "A-5.33": {"expl": "Aufzeichnungen müssen vor Verlust, Zerstörung, Fälschung, unbefugtem Zugriff und unbefugter Veröffentlichung geschützt werden.", "req": "- Dokumentierte Aufbewahrungsfristen für alle Aufzeichnungsarten\n- Zugriffsschutz für vertrauliche Aufzeichnungen\n- Backup- und Archivierungsverfahren für kritische Aufzeichnungen\n- Datenschutzkonforme Vernichtung abgelaufener Aufzeichnungen"}, "A-5.34": {"expl": "Datenschutzanforderungen müssen gemäss geltenden Gesetzen und vertraglichen Anforderungen ermittelt und erfüllt werden.", "req": "- Datenschutzrichtlinie und Verzeichnis der Verarbeitungstätigkeiten (VVT)\n- Datenschutzfolgenabschätzung (DSFA) für risikobehaftete Verarbeitungen\n- Technische und organisatorische Massnahmen (TOM) gemäss DSG/DSGVO\n- Nachweis der Erfüllung Betroffenenrechte"}, "A-5.35": {"expl": "Die IS-Umsetzung muss in planmässigen Abständen oder bei wesentlichen Änderungen unabhängig überprüft werden.", "req": "- Regelmässige externe oder unabhängige IS-Audits (mindestens alle 3 Jahre)\n- Penetrationstests für kritische Systeme und Anwendungen\n- Unabhängige Überprüfung bei wesentlichen Änderungen\n- Umsetzungsnachweis der Audit-Feststellungen"}, "A-5.36": {"expl": "Die Einhaltung der IS-Politik, der themenspezifischen Richtlinien und der anwendbaren Normen muss regelmässig überprüft werden.", "req": "- Regelmässige interne Compliance-Überprüfungen\n- Dokumentierte Abweichungen und Korrekturmassnahmen\n- Berichterstattung an die Geschäftsleitung\n- Nachweis der Massnahmenwirksamkeit"}, "A-5.37": {"expl": "Betriebsverfahren für IS-relevante Aktivitäten müssen dokumentiert und dem Personal zur Verfügung gestellt werden.", "req": "- Betriebshandbuch mit IS-relevanten Verfahren (Backups, Patching, Monitoring)\n- Aktuelle, versionierte Verfahrensdokumente\n- Zugänglichkeit für alle betroffenen Mitarbeitenden\n- Regelmässige Überprüfung und Aktualisierung"}, "A-6.1": {"expl": "Alle Personen, die in die Belegschaft aufgenommen werden, müssen einer Sicherheitsüberprüfung unterzogen werden, die in einem angemessenen Verhältnis zu den Risiken steht.", "req": "- Dokumentiertes Background-Check-Verfahren für neue Mitarbeitende\n- Skalierung der Überprüfungstiefe nach Rolle und Risiko\n- Compliance mit Datenschutzgesetzen bei der Durchführung\n- Wiederholende Überprüfungen für privilegierte Rollen"}, "A-6.2": {"expl": "Arbeitsverträge müssen die IS-Verantwortlichkeiten von Mitarbeitenden und der Organisation festlegen.", "req": "- IS-Klauseln in Arbeitsverträgen (Vertraulichkeit, Compliance, Meldepflichten)\n- Abschluss von Vertraulichkeitsvereinbarungen (NDA) vor Arbeitsbeginn\n- Hinweis auf IS-Richtlinien und Konsequenzen bei Verstössen\n- Regelungen zu geistigem Eigentum"}, "A-6.3": {"expl": "Alle Mitarbeitenden müssen regelmässige IS-Schulungen erhalten, die für ihre Aufgaben relevant sind und über aktuelle IS-Bedrohungen informieren.", "req": "- Jährliches Awareness-Schulungsprogramm für alle Mitarbeitenden\n- Rollenspezifische Schulungen für IS-sensible Funktionen\n- Nachweis der Teilnahme und Lernkontrolle\n- Schulungen zu aktuellen Bedrohungen (Phishing, Social Engineering)"}, "A-6.4": {"expl": "Ein formaler Massregelungsprozess für IS-Verstösse muss definiert und kommuniziert sein.", "req": "- Dokumentierter Massregelungsprozess mit abgestuften Konsequenzen\n- Integration in HR-Disziplinarverfahren\n- Kommunikation der Konsequenzen an alle Mitarbeitenden\n- Gleichbehandlung unabhängig von Hierarchiestufe"}, "A-6.5": {"expl": "IS-Verantwortlichkeiten und -pflichten, die nach Beendigung oder Änderung eines Arbeitsverhältnisses fortbestehen, müssen festgelegt und kommuniziert werden.", "req": "- Offboarding-Checkliste mit IS-Massnahmen (Zugangsschliessung, Asset-Rückgabe)\n- Kommunikation fortbestehender Vertraulichkeitspflichten\n- Fristdefinition für Zugangsschliessung\n- Eskalationsverfahren bei unkooperativen Abgängen"}, "A-6.6": {"expl": "Vertraulichkeits- oder Geheimhaltungsvereinbarungen müssen den IS-Anforderungen entsprechen und regelmässig überprüft werden.", "req": "- Standard-NDA für Mitarbeitende und Externe\n- Abdeckung von vertraulichen Informationen, Dauer und Konsequenzen\n- Register abgeschlossener NDAs\n- Regelmässige Überprüfung auf Aktualität"}, "A-6.7": {"expl": "Sicherheitsmassnahmen für Remote-Arbeit müssen implementiert sein, um Informationen zu schützen, die ausserhalb der Unternehmensräumlichkeiten verarbeitet werden.", "req": "- Remote-Work-Richtlinie mit IS-Anforderungen\n- Technische Massnahmen (VPN, Endpoint-Security, MFA)\n- Regeln für die Nutzung öffentlicher Netzwerke\n- Schulung der Remote-Mitarbeitenden"}, "A-6.8": {"expl": "Ein Mechanismus zur zeitnahen Meldung von IS-Ereignissen durch Mitarbeitende muss vorhanden sein.", "req": "- Klarer, einfach nutzbarer Meldekanal für IS-Ereignisse\n- Kommunikation des Meldewegs an alle Mitarbeitenden\n- Anreizsystem (kein «Blame Culture»)\n- Regelmässige Erinnerung und Schulung zur Meldepflicht"}, "A-7.1": {"expl": "Sicherheitsperimeter müssen zum Schutz von Bereichen mit Informationen und IT-Systemen festgelegt und umgesetzt werden.", "req": "- Definierte Sicherheitszonen (öffentlich, intern, sicherheitskritisch)\n- Physische Zutrittskontrolle für alle Sicherheitszonen\n- Dokumentierter Perimeterschutz (Zäune, Sicherheitsglas, Überwachung)\n- Regelmässige Überprüfung des Perimeterkonzepts"}, "A-7.2": {"expl": "Sicherheitsbereiche müssen durch angemessene Zutrittssteuerung und Zutrittsstellen gegen unbefugten Zutritt geschützt werden.", "req": "- Elektronisches Zutrittskontrollsystem für Sicherheitsbereiche\n- Zutrittsberechtigungskonzept mit Genehmigungsprozess\n- Besucherregistrierung und -begleitung\n- Protokollierung aller Zutritte mit regelmässiger Auswertung"}, "A-7.3": {"expl": "Die physische Sicherheit von Büros, Räumen und Einrichtungen muss konzipiert und umgesetzt werden.", "req": "- Sicherheitskonzept für alle relevanten Räumlichkeiten\n- Zugangsbeschränkungen für Server- und Technikräume\n- Sicherung von Druckern, Faxgeräten und Ablageorten\n- Regelungen für Arbeiten ausserhalb der Bürozeiten"}, "A-7.4": {"expl": "Räumlichkeiten müssen kontinuierlich auf unbefugten physischen Zugang überwacht werden.", "req": "- Videoüberwachung kritischer Bereiche (Eingang, Serverraum, Tresor)\n- Alarmanlage mit Aufschaltung auf Sicherheitsdienst\n- Protokollierung und Auswertung von Überwachungsdaten\n- Rechtskonforme Umsetzung (Datenschutz, Kennzeichnung)"}, "A-7.5": {"expl": "Schutz vor physischen und umweltbedingten Bedrohungen wie Naturkatastrophen, Feuer, Überflutung oder Stromausfall muss geplant und umgesetzt sein.", "req": "- Risikoanalyse für physische und umweltbedingte Bedrohungen\n- Brandschutzanlage, Wassermelder und Temperaturüberwachung in Serverräumen\n- Notfallplan für physische Ereignisse (Evakuierung, Systemschutz)\n- Regelmässige Tests der Schutzanlagen"}, "A-7.6": {"expl": "Sicherheitsmassnahmen für das Arbeiten in Sicherheitsbereichen müssen konzipiert und umgesetzt werden.", "req": "- Verhaltensregeln für Sicherheitsbereiche (Clean Desk, kein Fotografieren)\n- Regelungen für Externe und Besucher in Sicherheitsbereichen\n- Einschränkung der Nutzung privater Geräte\n- Aufsicht bei Arbeiten von Externen"}, "A-7.7": {"expl": "Clear-Desk- und Clear-Screen-Richtlinien müssen definiert und umgesetzt werden.", "req": "- Dokumentierte Clear-Desk/Clear-Screen-Richtlinie\n- Automatische Bildschirmsperre nach Inaktivität (max. 5–10 Minuten)\n- Sichere Aufbewahrung physischer Unterlagen (Schubladen, Schränke)\n- Regelmässige Kontrollen der Einhaltung"}, "A-7.8": {"expl": "Geräte und Betriebsmittel müssen sicher und geschützt aufgestellt werden, um Risiken aus der Umgebung zu minimieren.", "req": "- Sichere Aufstellung von Servern und Netzwerkgeräten (Serverräume, Racks)\n- Schutz vor unbefugtem Zugang und Umweltrisiken\n- Dokumentierter Gerätestandort und Verantwortlichkeit\n- Kabelführungskonzept"}, "A-7.9": {"expl": "Werte ausserhalb der Unternehmensräumlichkeiten (Laptops, mobile Geräte, Datenträger) müssen geschützt werden.", "req": "- Richtlinie für mobile Geräte und Werte ausserhalb der Organisation\n- Verschlüsselung aller mobilen Geräte und Datenträger\n- Inventarisierung und Genehmigung für externe Geräte\n- Meldepflicht und Verfahren bei Verlust oder Diebstahl"}, "A-7.10": {"expl": "Speichermedien müssen über ihren gesamten Lebenszyklus entsprechend dem Klassifizierungsschema verwaltet werden.", "req": "- Speichermedien-Managementrichtlinie (Ausgabe, Nutzung, Rückgabe, Entsorgung)\n- Inventarisierung aller Wechseldatenträger\n- Sichere Entsorgung und Vernichtung (zertifiziert)\n- Einschränkung der Nutzung privater USB-Datenträger"}, "A-7.11": {"expl": "Informationsverarbeitungseinrichtungen müssen vor Stromausfällen und anderen Störungen der Versorgungseinrichtungen geschützt werden.", "req": "- USV (unterbrechungsfreie Stromversorgung) für kritische Systeme\n- Notstromaggregat für längere Ausfälle\n- Redundante Stromversorgung und Kühlung in Rechenzentren\n- Regelmässige Tests der Versorgungsredundanz"}, "A-7.12": {"expl": "Kabel, die Strom, Daten oder unterstützende Informationsdienste transportieren, müssen vor Abhören, Störung oder Beschädigung geschützt werden.", "req": "- Dokumentiertes Kabelführungskonzept (Datenkabel, Stromkabel getrennt)\n- Schutz kritischer Kabelverbindungen (Kabelschächte, Kabelkanäle)\n- Dokumentation der Netzwerkverkabelung\n- Regelmässige Prüfung der Kabelintegrität"}, "A-7.13": {"expl": "Geräte und Betriebsmittel müssen ordnungsgemäss gewartet werden, um Verfügbarkeit, Integrität und Vertraulichkeit der Informationen sicherzustellen.", "req": "- Dokumentierter Wartungsplan für alle kritischen Geräte\n- Autorisierung und Beaufsichtigung externer Wartungstechniker\n- Protokollierung aller Wartungsarbeiten\n- Überprüfung auf Manipulation nach Wartungsarbeiten Dritter"}, "A-7.14": {"expl": "Geräte, die Speichermedien enthalten, müssen vor Entsorgung oder Wiederverwendung überprüft werden, um sensible Daten sicher zu löschen.", "req": "- Dokumentiertes Entsorgungsverfahren für Geräte mit Speichermedien\n- Zertifizierte Datenlöschung oder physische Vernichtung\n- Entsorgungsnachweis (Zertifikat) für alle Geräte\n- Einbindung in Asset-Lifecycle-Prozess"}, "A-8.1": {"expl": "Informationen, die auf Endpunktgeräten gespeichert, verarbeitet oder darüber zugänglich sind, müssen durch angemessene Massnahmen geschützt werden.", "req": "- Endpoint-Security-Lösung (Antivirus, EDR) auf allen Endpunkten\n- Verschlüsselung aller Endpunktgeräte (Full Disk Encryption)\n- Zentrales MDM/EMM für verwaltete Geräte\n- Richtlinie und technische Kontrollen für BYOD"}, "A-8.2": {"expl": "Zuteilung und Gebrauch von privilegierten Zugriffsrechten müssen eingeschränkt und kontrolliert verwaltet werden.", "req": "- Inventar aller privilegierten Konten (Admin, Root, Service Accounts)\n- Privileged Access Management (PAM) Lösung\n- Just-in-Time und Just-Enough-Access Prinzip\n- Protokollierung aller privilegierten Aktivitäten"}, "A-8.3": {"expl": "Zugang zu Informationen und Systemen muss gemäss der Zugangssteuerungsrichtlinie eingeschränkt werden.", "req": "- Role-Based Access Control (RBAC) für alle Systeme und Anwendungen\n- Need-to-know-Prinzip bei der Berechtigungsvergabe\n- Technische Durchsetzung der Zugangsbeschränkungen\n- Regelmässige Überprüfung und Re-Zertifizierung der Berechtigungen"}, "A-8.4": {"expl": "Zugriff auf Quellcode, Entwicklungswerkzeuge und Softwarebibliotheken muss angemessen eingeschränkt und kontrolliert werden.", "req": "- Zugriffskontrollen für Source-Code-Repository (Git, SVN)\n- Trennung von Entwicklungs- und Produktionszugang\n- Protokollierung aller Quellcode-Zugriffe\n- Code-Review-Prozess als Pflicht vor Produktivschaltung"}, "A-8.5": {"expl": "Sichere Authentisierungstechnologien müssen auf Basis der Zugangssteuerungsrichtlinie implementiert werden.", "req": "- Multi-Faktor-Authentifizierung (MFA) für alle externen Zugänge und privilegierten Konten\n- Single Sign-On (SSO) mit starker Authentifizierung\n- Passwortrichtlinie mit Mindestanforderungen\n- Schutz vor Brute-Force (Account Lockout, CAPTCHA)"}, "A-8.6": {"expl": "Die Nutzung von Ressourcen muss überwacht und angepasst werden, um die erforderliche Systemleistung sicherzustellen.", "req": "- Kapazitätsmonitoring für kritische Systeme (CPU, Speicher, Netzwerk, Speicherplatz)\n- Kapazitätsplanung mit Projektionen\n- Alerts bei Überschreitung definierter Schwellenwerte\n- Regelmässige Kapazitätsberichte"}, "A-8.7": {"expl": "Schutz gegen Schadsoftware muss implementiert und durch angemessene Benutzerschulung unterstützt werden.", "req": "- Antimalware-/EDR-Lösung auf allen Endpunkten und Servern\n- Regelmässige und automatische Signatur-Updates\n- E-Mail- und Web-Filterung gegen Schadsoftware\n- Schulung der Mitarbeitenden zu Phishing und Malware"}, "A-8.8": {"expl": "Informationen über technische Schwachstellen müssen eingeholt und bewertet werden, um angemessene Massnahmen zu ergreifen.", "req": "- Vulnerability-Management-Programm mit regelmässigen Scans\n- Patch-Management-Prozess mit definierten SLAs (kritisch: ≤7 Tage)\n- Priorisierung nach Schweregrad (CVSS)\n- Nachverfolgung bis zur Behebung oder akzeptierten Ausnahme"}, "A-8.9": {"expl": "Konfigurationen von Hardware, Software, Diensten und Netzwerken müssen festgelegt, dokumentiert, umgesetzt und überwacht werden.", "req": "- Dokumentierte Sicherheits-Baselines für alle Systemtypen (CIS Benchmarks)\n- Konfigurationsmanagement-Datenbank (CMDB)\n- Compliance-Scanning gegen Baselines\n- Änderungsverfolgung für Konfigurationsänderungen"}, "A-8.10": {"expl": "Nicht mehr benötigte Informationen auf Systemen, Geräten und Speichermedien müssen sicher gelöscht werden.", "req": "- Dokumentierter Datenlöschungsprozess für alle Speichermedien und Systeme\n- Zertifizierte Löschverfahren (DoD, NIST) oder physische Vernichtung\n- Automatische Löschung nach Ablauf von Aufbewahrungsfristen\n- Löschungsnachweise für kritische Daten"}, "A-8.11": {"expl": "Datenmaskierung muss in Übereinstimmung mit der Zugangssteuerungsrichtlinie und datenschutzrechtlichen Anforderungen eingesetzt werden.", "req": "- Pseudonymisierung oder Anonymisierung in Test- und Entwicklungsumgebungen\n- Maskierung sensitiver Felder in Anwendungen (Passwörter, Kreditkartennummern)\n- Technische Umsetzung der Maskierung (Tokenisierung, Verschlüsselung)\n- Dokumentierte Maskierungsregeln"}, "A-8.12": {"expl": "Massnahmen zur Verhinderung von Datenlecks müssen auf Systeme, Netzwerke und Geräte angewendet werden, die sensible Informationen verarbeiten.", "req": "- Data Loss Prevention (DLP) Lösung für kritische Datenkategorien\n- Überwachung von E-Mail, Cloud-Uploads und Wechseldatenträgern\n- Klassifizierungsbasierte DLP-Regeln\n- Incidents aus DLP-Alerts werden verfolgt"}, "A-8.13": {"expl": "Sicherungskopien (Backups) von Daten, Software und Systemen müssen gemäss der Backup-Richtlinie erstellt, getestet und aufbewahrt werden.", "req": "- Dokumentierte Backup-Richtlinie mit RPO/RTO-Zielen\n- Regelmässige, automatisierte Backups kritischer Systeme\n- Getrennte und offline/offsite Aufbewahrung\n- Regelmässige Wiederherstellungstests (mindestens jährlich)"}, "A-8.14": {"expl": "Informationsverarbeitende Einrichtungen müssen mit ausreichender Redundanz realisiert werden, um die Verfügbarkeitsanforderungen zu erfüllen.", "req": "- Redundanzkonzept für kritische Systeme und Netzwerke (Hochverfügbarkeit)\n- Failover-Tests für redundante Komponenten\n- SLA-konforme Auslegung der Redundanz\n- Dokumentation der Redundanzarchitektur"}, "A-8.15": {"expl": "Protokolle mit Aktivitäten, Ausnahmen, Fehlern und anderen relevanten Ereignissen müssen erstellt, gespeichert, geschützt und analysiert werden.", "req": "- Zentrales Log-Management-System (SIEM oder Log-Aggregator)\n- Protokollierung sicherheitsrelevanter Ereignisse (Anmeldungen, Zugriffe, Änderungen)\n- Manipulationssichere Log-Aufbewahrung (mindestens 12 Monate)\n- Regelmässige Log-Analyse und Alerting"}, "A-8.16": {"expl": "Netzwerke, Systeme und Anwendungen müssen auf anormales Verhalten überwacht werden, um potenzielle IS-Vorfälle zu erkennen.", "req": "- Security Operations Center (SOC) oder SIEM mit Use-Cases\n- Anomalie-Erkennung und Alerting\n- Definierte Reaktionsverfahren für Alerts\n- 24/7-Überwachung oder klare Eskalationsverfahren ausserhalb der Geschäftszeiten"}, "A-8.17": {"expl": "Die Uhren aller informationsverarbeitenden Systeme müssen mit zugelassenen Zeitquellen synchronisiert werden.", "req": "- NTP-Konfiguration für alle Systeme\n- Verwendung vertrauenswürdiger Zeitquellen (stratum 1/2 NTP-Server)\n- Monitoring der Zeitsynchronisation\n- Sicherung der NTP-Kommunikation"}, "A-8.18": {"expl": "Hilfsprogramme, die Systemschutz umgehen können, müssen eingeschränkt und streng überwacht werden.", "req": "- Inventar aller privilegierten Systemwerkzeuge (Nmap, Wireshark, Sysinternals usw.)\n- Genehmigungsprozess für die Nutzung privilegierter Tools\n- Protokollierung der Nutzung\n- Entfernung nicht benötigter privilegierter Tools"}, "A-8.19": {"expl": "Verfahren und Massnahmen zur sicheren Verwaltung von Software-Installationen auf Produktivsystemen müssen umgesetzt werden.", "req": "- Software-Whitelist/Allowlist für Produktivsysteme\n- Genehmigungsprozess für Software-Installationen\n- Technische Kontrollen (Application Control, AppLocker)\n- Verbot der Selbstinstallation durch Endanwender"}, "A-8.20": {"expl": "Netzwerke und Netzwerkgeräte müssen gesichert, verwaltet und kontrolliert werden, um Informationen in Systemen und Anwendungen zu schützen.", "req": "- Netzwerksicherheitsarchitektur mit Firewall, DMZ und Netzwerksegmentierung\n- Aktuelle Netzwerkdokumentation und -zeichnungen\n- Regelmässige Firewall-Rule-Reviews\n- Netzwerk-Monitoring und Intrusion Detection (IDS/IPS)"}, "A-8.21": {"expl": "Sicherheitsmechanismen, Dienstgüte und Anforderungen für Netzwerkdienste müssen ermittelt und in Vereinbarungen einbezogen werden.", "req": "- Sicherheitsanforderungen für alle Netzwerkdienste dokumentiert\n- SLAs und Sicherheitsklauseln in Netzwerkdienstleistungsverträgen\n- Überwachung der Einhaltung von Netzwerkdienst-SLAs\n- Kontrolle externer Netzwerkdienstleister"}, "A-8.22": {"expl": "Netzwerke müssen nach Informationsdiensten, Benutzergruppen und Informationssystemen segmentiert werden.", "req": "- Netzwerksegmentierungskonzept (VLAN, Firewall-Zonen)\n- Trennung von Produktions-, Test- und Entwicklungsumgebungen\n- Separate Netze für Gäste, IoT und kritische Systeme\n- Regelmässige Überprüfung der Segmentierung"}, "A-8.23": {"expl": "Der Zugang zu externen Websites muss verwaltet werden, um die Exposition gegenüber schädlichen Inhalten zu reduzieren.", "req": "- Web-Proxy mit URL-Filterung und Kategorisierung\n- Blockierung von bekannten schädlichen Websites (Blacklists, Reputationsfilter)\n- SSL-Inspection für verschlüsselten Web-Traffic\n- Protokollierung und Monitoring der Web-Nutzung"}, "A-8.24": {"expl": "Regeln für den wirksamen Einsatz von Kryptographie, einschliesslich der Verwaltung kryptographischer Schlüssel, müssen festgelegt und umgesetzt werden.", "req": "- Kryptographierichtlinie mit zugelassenen Algorithmen und Schlüssellängen\n- Schlüsselmanagementsystem (KMS) für kritische Verschlüsselungsschlüssel\n- Verschlüsselung sensibler Daten in Ruhe und bei der Übertragung\n- Regelmässige Überprüfung auf veraltete Algorithmen"}, "A-8.25": {"expl": "Regeln für die sichere Entwicklung von Software und Systemen müssen festgelegt und angewendet werden.", "req": "- Secure Development Lifecycle (SDLC) mit IS-Anforderungen in allen Phasen\n- Security-by-Design und Security-by-Default Prinzip\n- Sicherheitsanforderungen als Teil jeder User Story/Anforderung\n- Security-Schulungen für Entwickler"}, "A-8.26": {"expl": "IS-Anforderungen müssen bei der Entwicklung oder Beschaffung von Anwendungen ermittelt, spezifiziert und genehmigt werden.", "req": "- Sicherheitsanforderungen als Teil der Anforderungsspezifikation\n- OWASP Top 10 als Mindeststandard für Webanwendungen\n- Security-Testing-Anforderungen für Abnahme\n- Datenschutzanforderungen in Anwendungssicherheit"}, "A-8.27": {"expl": "Grundsätze für die Entwicklung sicherer Systeme müssen festgelegt und auf alle Aktivitäten der Systementwicklung angewendet werden.", "req": "- Dokumentierte Secure-Architecture-Prinzipien (Defense in Depth, Zero Trust, Least Privilege)\n- Architektur-Review-Prozess mit IS-Prüfung\n- Wiederverwendung sicherer Komponenten und Patterns\n- Regelmässige Aktualisierung der Architekturrichtlinien"}, "A-8.28": {"expl": "Bei der Softwareentwicklung müssen die Grundsätze der sicheren Codierung angewendet werden.", "req": "- Secure-Coding-Guidelines für alle eingesetzten Programmiersprachen\n- Static Application Security Testing (SAST) im CI/CD-Pipeline\n- Code-Reviews mit IS-Fokus als Pflicht\n- Schulung der Entwickler in sicherer Codierung"}, "A-8.29": {"expl": "Sicherheitsprüfverfahren müssen in den Entwicklungslebenszyklus integriert werden.", "req": "- Dynamic Application Security Testing (DAST) für Webanwendungen\n- Penetrationstests vor Produktivschaltung kritischer Anwendungen\n- Sicherheits-Abnahmetests als Pflicht\n- Nachverfolgung und Behebung von Sicherheitsmängeln"}, "A-8.30": {"expl": "Die Organisation muss Aktivitäten der ausgegliederten Systementwicklung steuern, überwachen und überprüfen.", "req": "- Vertragsregelungen für IS bei ausgelagerter Entwicklung\n- Code-Reviews und Security-Tests auch für ausgelagerten Code\n- Geheimhaltungsvereinbarungen mit Entwicklungsdienstleistern\n- Auditrecht für ausgelagerte Entwicklungsaktivitäten"}, "A-8.31": {"expl": "Entwicklungs-, Test- und Produktionsumgebungen müssen getrennt und gesichert werden.", "req": "- Physische oder logische Trennung aller drei Umgebungen\n- Separate Zugriffsberechtigungen pro Umgebung\n- Kein direkter Transfer von Produktionsdaten in Test/Entwicklung ohne Maskierung\n- Getrennte Netzwerksegmente für Produktionsumgebung"}, "A-8.32": {"expl": "Änderungen an informationsverarbeitenden Einrichtungen und Informationssystemen müssen einem formalen Änderungsmanagement unterliegen.", "req": "- Dokumentiertes Change-Management-Verfahren (ITIL-basiert)\n- Genehmigungsprozess mit Change Advisory Board (CAB)\n- Rollback-Planung für alle kritischen Änderungen\n- Protokollierung aller Änderungen"}, "A-8.33": {"expl": "Testdaten müssen sorgfältig ausgewählt, geschützt und verwaltet werden.", "req": "- Richtlinie für die Nutzung von Testdaten (kein Produktionseinsatz ohne Maskierung)\n- Anonymisierung oder Pseudonymisierung von Produktionsdaten für Tests\n- Zugriffskontrollen für Testdaten\n- Sichere Entsorgung von Testdaten nach Abschluss"}, "A-8.34": {"expl": "Audittests auf Produktivsystemen müssen zwischen dem Prüfer und dem zuständigen Management geplant und vereinbart werden.", "req": "- Formale Genehmigung für Audittests auf Produktivsystemen\n- Abstimmung von Testzeitpunkt, -umfang und -methoden\n- Notfallverfahren bei unerwarteten Auswirkungen\n- Protokollierung aller Audittätigkeiten"}};

// Ältere Session-Dateien verwenden für Anhang A die IDs "5.1" statt "A-5.1".
const migrateIds = obj => {
  const out = {};
  Object.entries(obj||{}).forEach(([id,v]) => {
    const newId = !CONTROL_IDS.has(id) && CONTROL_IDS.has("A-"+id) ? "A-"+id : id;
    if(newId===id || !(newId in obj)) out[newId] = v;
  });
  return out;
};

// Aus Session-Dateien werden nur diese Felder übernommen, alles andere wird verworfen.
const text = v => typeof v==="string" ? v : undefined;
const grade = v => v==="na" ? v : v!=="" && v!==null && [0,1,2,3,4,5].includes(Number(v)) ? Number(v) : undefined;
const ANSWER_FIELDS = { rating:grade, note:text, ref:text };
const AI_FIELDS = { kiRg:v=>v==="na"?undefined:grade(v), beg:text, risk:text, stale:v=>v===true||undefined }; // stale: Antwort seit der Analyse geändert
const pickFields = (obj,fields) => Object.fromEntries(Object.entries(obj)
  .filter(([id,v]) => CONTROL_IDS.has(id) && v && typeof v==="object")
  .map(([id,v]) => [id,Object.fromEntries(Object.entries(fields).map(([f,check])=>[f,check(v[f])]).filter(([,x])=>x!==undefined))]));

// Aktuelles Datum in Ortszeit, Format JJJJ-MM-TT.
const today = () => { const d=new Date(),pad=n=>String(n).padStart(2,"0"); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };

const START_NOTES = [
  ["Keine Unternehmens- oder Personendaten erfassen","Bitte erfassen Sie keine Angaben, die Rückschlüsse auf Ihr Unternehmen oder auf Personen zulassen, zum Beispiel Firmennamen, Namen von Mitarbeitenden, E-Mail-Adressen oder interne Links."],
  ["Ihre Daten werden in dieser Webapp nicht gespeichert","Ihre Eingaben bleiben nur im geöffneten Browserfenster. Beim Schliessen oder Neuladen der Seite werden sie gelöscht. Sie können Ihren Stand als JSON-Datei auf Ihr Gerät herunterladen (Session speichern) und später wieder laden (Session laden)."],
  ["Analyse durch künstliche Intelligenz","Wenn Sie die KI-Analyse starten, werden die Frage, der Reifegrad, Ihre Antwort und Ihr Nachweis zur Auswertung an einen KI-Dienst (Anthropic) übermittelt. KI-Ergebnisse können Fehler enthalten und ersetzen keine fachliche Prüfung."],
  ["KI-Analyse erst am Schluss",`Die KI-Analyse umfasst immer den ganzen Fragebogen. Sie können sie starten, sobald alle ${CONTROLS.length} Fragen beantwortet sind, das heisst mit Ihrer Selbstbeurteilung des Reifegrads und einer Antwort als Text. Die KI beurteilt den Reifegrad anhand Ihrer Antwort und zeigt allfällige Risiken auf. Fragen, die für Sie nicht relevant sind, kennzeichnen Sie mit N/A. Enthalten Eingaben Anweisungen an die KI, wird die Analyse verweigert.`],
  ["N/A zählt nicht zum Durchschnitt","Fragen, die Sie mit N/A kennzeichnen, werden im durchschnittlichen Reifegrad nicht mitgerechnet. Der Reifegrad 0 zählt dagegen mit. Verwenden Sie N/A deshalb nur, wenn eine Frage für Sie wirklich nicht relevant ist. Der Bericht weist die Anzahl der N/A-Fragen aus."],
  ["Haftung","Die Nutzung erfolgt auf eigene Verantwortung. Soweit gesetzlich zulässig, haftet der Anbieter nicht für Entscheide, die auf den Ergebnissen dieses Self-Assessments beruhen, und nicht für Schäden, die daraus entstehen."],
];
const STALE_HINT = "Antwort seit der KI-Analyse geändert.";
const DISCLAIMER_TITLE = "Wichtiger Hinweis zu diesem Bericht";
const DISCLAIMER_AI = " KI-Reifegrad, Begründungen und Risiken wurden mit künstlicher Intelligenz erstellt und können Fehler enthalten.";
// Der Satz zur KI erscheint nur, wenn der Bericht KI-Ergebnisse enthält.
const disclaimer = hasAi => [
  ["Grundlage","Dieser Bericht beruht ausschliesslich auf den Angaben und der Selbstbeurteilung des Benutzers. Die Angaben wurden nicht vor Ort und nicht anhand von Nachweisen überprüft. Das Ergebnis ist nur so aussagekräftig, wie die Antworten ehrlich, vollständig und aktuell sind."+(hasAi?DISCLAIMER_AI:"")],
  ["Kein Audit, keine Zertifizierung","Dieses Self-Assessment ersetzt kein internes oder externes Audit und keine fachliche Prüfung. Es ist keine Bestätigung der Konformität mit ISO 27001 und garantiert nicht, dass eine Zertifizierung erreicht wird."],
  ["Verantwortung des Managements","Dieses Self-Assessment ist eine Standortbestimmung und kein Nachweis, dass das Management seine Pflichten in der Informationssicherheit erfüllt hat. Es entfaltet seinen Nutzen erst, wenn das Management die Ergebnisse kritisch beurteilt, über die Risiken entscheidet und die Umsetzung verfolgt. Die Verantwortung dafür bleibt beim Management."],
  ["Aktualität und Vertraulichkeit","Der Bericht ist eine Momentaufnahme zum angegebenen Datum. Spätere Änderungen sind nicht berücksichtigt. Dieser Bericht kann vertrauliche Angaben zu Schwachstellen enthalten. Bitte geben Sie ihn nur an berechtigte Personen weiter."],
];
const REPORT_TITLE = "ISO 27001 Self Assessment Bericht";
const PRIVACY_HINT = "Keine Firmen- oder Personennamen erfassen.";

export default function App() {
  const [view,setViewState]      = useState("setup");
  // Zustimmung zu den Hinweisen. Gilt bis zum Neuladen der Seite, gespeichert wird sie nicht.
  const [accepted,setAccepted]   = useState(false);
  const [consentHint,setConsentHint] = useState(0);
  const askConsent = () => { setViewState("setup"); setConsentHint(n=>n+1); };
  const setView = v => accepted || v==="setup" ? setViewState(v) : askConsent();
  const guardLoad = e => { if(!accepted) { e.preventDefault(); askConsent(); } };
  const [activeDomain,setActiveDomain] = useState("ISMS-Anforderungen");
  const [answers,setAnswers]     = useState({});
  const [risks,setRisks]     = useState({});
  const [loadingAI,setLoadingAI] = useState({});
  const [errRR,setErrRR]         = useState({}); // {[id]: Fehlertext der letzten KI-Anfrage}
  const [batchMsg,setBatchMsg]   = useState(null); // {ok:bool, text}
  const [ratingFilter,setRatingFilter] = useState("all");
  const [expandedSections,setExpandedSections] = useState({}); // {[id]: {expl:bool, req:bool}}

  const [notice,setNotice]       = useState("");
  const [jumpTo,setJumpTo]       = useState(null);

  const domCtrl  = d => CONTROLS.filter(c=>c.domain===d);
  const hasRating= a => a && a.rating !== undefined && a.rating !== "";

  const domPct   = d => { const dc=domCtrl(d); return Math.round(dc.filter(c=>hasRating(answers[c.id])).length/dc.length*100); };
  const avgRating= cs => { const r=cs.filter(c=>hasRating(answers[c.id])&&answers[c.id].rating!=="na"); return r.length?r.reduce((s,c)=>s+Number(answers[c.id].rating),0)/r.length:null; };
  const setAnswer= (id,f,v) => {
    setAnswers(p=>({...p,[id]:{...p[id],[f]:v}}));
    setRisks(p=>p[id]&&!p[id].stale?{...p,[id]:{...p[id],stale:true}}:p);
    setErrRR(p=>p[id]?{...p,[id]:""}:p);
  };
  // Beantwortet: N/A, oder Reifegrad 0–5 (Selbstbeurteilung) mit Antworttext. Der Nachweis ist freiwillig.
  const hasText   = a => !!a?.note?.trim();
  const isComplete= c => { const a=answers[c.id]; return hasRating(a) && (a.rating==="na" || hasText(a)); };
  // Filter «Ohne Antwort»: Liste beim Wählen festhalten, damit eine Frage beim Tippen nicht verschwindet.
  const [filterClicks,setFilterClicks] = useState(0);
  const noAnswerIds = useMemo(() => new Set(CONTROLS.filter(c=>answers[c.id]?.rating!=="na" && !hasText(answers[c.id])).map(c=>c.id)), [filterClicks, activeDomain, view]);
  const incomplete= CONTROLS.filter(c=>!isComplete(c));
  const hasAi     = CONTROLS.some(c=>hasRating(answers[c.id]) && (risks[c.id]?.risk || risks[c.id]?.beg));
  // Weist N/A aus, weil diese Fragen als bewertet gelten, aber nicht in den Durchschnitt einfliessen.
  const naCount   = CONTROLS.filter(c=>answers[c.id]?.rating==="na").length;
  const ratedLabel= "Bewertet"+(naCount?`, davon ${naCount} N/A`:"");
  const allComplete= incomplete.length===0;
  // Angezeigter Fortschritt zählt beantwortete Fragen, abgerundet: 100 % erst, wenn wirklich alles beantwortet ist.
  const answered = CONTROLS.length-incomplete.length;
  const pctOf    = (n,total) => Math.floor(n/total*100);
  const progress = pctOf(answered,CONTROLS.length);
  const toggleSection=(id,key)=>setExpandedSections(p=>({...p,[id]:{...(p[id]||{}),[key]:!(p[id]||{})[key]}}));
  const isSectionOpen=(id,key)=>!!((expandedSections[id]||{})[key]);

  const callApi = async (url,input,runSignal) => {
    const controller = new AbortController();
    const stop = () => controller.abort();
    runSignal.addEventListener("abort",stop);
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},
        signal:controller.signal,
        body:JSON.stringify(input)});
      const d=await r.json().catch(()=>null);
      if(!r.ok) {
        if(d?.message) throw Object.assign(new Error(d.message),{misuse:d.misuse});
        const reason=r.status===401||r.status===403?"API-Key fehlt oder ist ungültig"
          :r.status===429?"Limit der KI-Schnittstelle erreicht, bitte später erneut versuchen"
          :r.status===529||r.status===503?"KI-Dienst ist überlastet, bitte später erneut versuchen"
          :"Anfrage abgelehnt";
        throw new Error(`${reason} (HTTP ${r.status})`);
      }
      if(!d) throw new Error("Die KI hat keine Antwort geliefert.");
      return d;
    } catch(e) {
      if(e.name==="AbortError") throw new Error("Zeitüberschreitung: keine Antwort innert 15 Sekunden.");
      if(e instanceof TypeError) throw new Error("Keine Verbindung zum Server.");
      throw e;
    } finally {
      clearTimeout(timeout); runSignal.removeEventListener("abort",stop);
    }
  };

  // Analysiert eine Frage. Liefert {ok} oder {error, misuse}.
  const analyse = async (ctrl,a,signal) => {
    setLoadingAI(p=>({...p,[ctrl.id]:true}));
    let out;
    try {
      const {kiRg,beg,risk}=await callApi("/api/claude",{id:ctrl.id,rating:a.rating,note:a.note||"",ref:a.ref||""},signal);
      if(!signal.aborted) {
        // Wurde die Antwort während der Analyse geändert, gilt das Ergebnis bereits als überholt.
        const now=answersRef.current[ctrl.id]||{}, stale=["rating","note","ref"].some(f=>(now[f]??"")!==(a[f]??""));
        setRisks(p=>({...p,[ctrl.id]:{kiRg,beg,risk,...(stale&&{stale})}}));
        out={ok:true};
      }
    } catch(e){
      if(!signal.aborted) { out={error:e.message||"Unbekannter Fehler",misuse:e.misuse}; setErrRR(p=>({...p,[ctrl.id]:out.error})); }
    }
    setLoadingAI(p=>({...p,[ctrl.id]:false}));
    return out||{};
  };

  const [generatingAll,setGeneratingAll] = useState(false);
  const [genProgress,setGenProgress] = useState({done:0,total:0});
  const [openDomain,setOpenDomain] = useState(null);
  const [globalFilter,setGlobalFilter] = useState("all");
  const [domainFilter,setDomainFilter] = useState("all");
  const [lockHint,setLockHint] = useState(0); // Klick auf den gesperrten Analyse-Knopf
  const [blocked,setBlocked] = useState(null);    // {title, text, ids}: Analyse verweigert oder abgebrochen
  const runRef = React.useRef(null);              // AbortController der laufenden Analyse
  const answersRef = React.useRef(answers); answersRef.current = answers;
  // Shared helpers for dashboard + report
  const makeDist = cs => [0,1,2,3,4,5,"na"].map(v=>({v,count:cs.filter(c=>{const rv=answers[c.id]?.rating;return v==="na"?rv==="na":Number(rv)===v;}).length,label:v==="na"?"N/A":String(v)}));
  const runAnalysis = async () => {
    if(!allComplete) { setLockHint(n=>n+1); return; }
    if(runRef.current) return;
    setBatchMsg(null); setBlocked(null); setErrRR({}); setLockHint(0);
    const pending = CONTROLS.filter(c => answers[c.id].rating!=="na" && (!risks[c.id]?.risk || risks[c.id].stale));
    // Überholte Ergebnisse von Fragen, die jetzt N/A sind, entfallen.
    setRisks(p=>Object.fromEntries(Object.entries(p).filter(([id,r])=>!(r.stale && answers[id]?.rating==="na"))));
    if(!pending.length) { setBatchMsg({ok:true,text:"Alle relevanten Fragen sind bereits analysiert."}); return; }
    const run = runRef.current = new AbortController(), {signal} = run;
    const end = msg => { if(runRef.current===run) { runRef.current=null; setGeneratingAll(false); if(msg) setBatchMsg(msg); } };
    const block = b => { run.abort(); setBlocked(b); window.scrollTo(0,0); };
    setGenProgress({done:0,total:pending.length});
    setGeneratingAll(true);
    // 1. Ganzen Fragebogen prüfen, bevor etwas an die KI geht
    try {
      const {problems} = await callApi("/api/check",{answers},signal);
      if(problems.length) {
        const misuse = problems.filter(x=>x.misuse), list = misuse.length?misuse:problems;
        setErrRR(Object.fromEntries(list.map(x=>[x.id,x.message])));
        block({title:misuse.length?"KI-Analyse verweigert":"KI-Analyse nicht gestartet",
          text:misuse.length?"In Ihren Eingaben wurden Anweisungen an die KI erkannt. Es wurde nichts an die KI übermittelt. Beschreiben Sie bei den folgenden Fragen nur den Ist-Zustand und starten Sie die Analyse erneut.":list[0].message,
          ids:list.map(x=>x.id)});
        return end();
      }
    } catch(e) { return end(signal.aborted?null:{ok:false,text:"KI-Analyse nicht gestartet: "+e.message}); }
    // 2. Fragen analysieren, höchstens vier gleichzeitig
    let next=0,done=0,okCount=0,inRow=0,lastError="",gaveUp=false; const failed=[];
    const worker = async () => {
      while(next<pending.length && !signal.aborted && !gaveUp) {
        const ctrl=pending[next++], r=await analyse(ctrl,answers[ctrl.id],signal);
        if(signal.aborted) return;
        setGenProgress({done:++done,total:pending.length});
        if(r.ok) { okCount++; inRow=0; continue; }
        if(r.misuse) {
          block({title:"KI-Analyse abgebrochen",text:"Die KI hat in Ihren Eingaben Anweisungen erkannt, die ihr Verhalten oder die Bewertung steuern sollen. Beschreiben Sie bei der folgenden Frage nur den Ist-Zustand und starten Sie die Analyse erneut. Bereits analysierte Fragen bleiben erhalten.",ids:[ctrl.id]});
          return;
        }
        failed.push(ctrl.id); lastError=r.error;
        if(++inRow>=5) gaveUp=true;
      }
    };
    await Promise.all([1,2,3,4].map(worker));
    const count=`${okCount} von ${pending.length} Fragen analysiert.`;
    if(signal.aborted) return end({ok:false,text:count+" Abgebrochen."});
    end({ok:!failed.length,text:count+(failed.length?` Fehlgeschlagen: ${failed.join(", ")}. ${lastError}`:"")+(gaveUp?" Nach mehreren Fehlern in Folge abgebrochen.":"")});
  };
  const abortAll = () => runRef.current?.abort();

  const saveSession = () => {
    const data = { version:2, answers, riskRec:risks };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const now=new Date();const pad=n=>String(n).padStart(2,'0');const ts=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}_${pad(now.getHours())}h${pad(now.getMinutes())}m`;a.download=`ISO27001_Self_Assessment_${ts}.json`;
    a.click();
  };

  const loadSession = (e) => {
    const file = e.target.files?.[0]; if(!file) return;
    if(!accepted) { e.target.value=""; askConsent(); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const d = JSON.parse(ev.target.result); setNotice("");
        const loaded = migrateIds(d.answers);
        const unknown = Object.keys(loaded).filter(id => !CONTROL_IDS.has(id));
        setAnswers(pickFields(loaded,ANSWER_FIELDS));
        setRisks(pickFields(migrateIds(d.riskRec),AI_FIELDS));
        runRef.current?.abort(); runRef.current=null; setGeneratingAll(false);
        setErrRR({}); setBatchMsg(null); setBlocked(null); setLockHint(0); setRatingFilter("all");
        if(unknown.length) setNotice(`${unknown.length} Einträge konnten keinem Control zugeordnet werden: ${unknown.join(", ")}`);
        setView("audit");
      } catch(err) { setNotice("Datei konnte nicht geladen werden."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const startAt = id => { const c=CONTROLS.find(x=>x.id===id); setRatingFilter("all"); setActiveDomain(c.domain); setView("audit"); setJumpTo(id); };
  useEffect(() => { if(!jumpTo) window.scrollTo(0,0); }, [view, activeDomain]);
  useEffect(() => {
    if(!jumpTo) return;
    document.getElementById("ctrl-"+jumpTo)?.scrollIntoView();
    setJumpTo(null);
  }, [jumpTo]);
  useEffect(() => { if(consentHint) document.getElementById("consent")?.focus(); }, [consentHint]);
  // Meldung zur KI-Analyse ins Bild holen, falls sie in der Seitenleiste verdeckt ist.
  useEffect(() => { if(lockHint||batchMsg) document.querySelector(".ai-status .msg")?.scrollIntoView({block:"nearest"}); }, [lockHint, batchMsg]);

  const isms  = CONTROLS.filter(c=>c.domain==="ISMS-Anforderungen");
  const annex = CONTROLS.filter(c=>c.domain!=="ISMS-Anforderungen");
  const DISTRIBUTIONS = [["ISMS-Anforderungen",isms],["Controls Anhang A",annex],["Gesamt",CONTROLS]];
  const renderDonuts = () => (
    <section className="panel">
      <h3>Reifegrad-Verteilung</h3>
      <div className="donuts">
        {DISTRIBUTIONS.map(([title,cs]) => <Donut key={title} title={title} dist={makeDist(cs)} answered={cs.filter(c=>hasRating(answers[c.id])).length} total={cs.length}/>)}
      </div>
      <Legend scale={COBIT}/>
    </section>
  );
  const renderDomainBars = title => (
    <section className="panel">
      <h3>{title}</h3>
      <GradeBars avg rows={DOMAINS.map(d=>({key:d,label:d,value:avgRating(domCtrl(d)),extra:`${domPct(d)}% bewertet`}))}/>
      <Legend scale={COBIT}/>
    </section>
  );
  const avgKpi = (label,value) => (
    <div className="panel" key={label}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value"><GradeChip avg big value={value}/><span>von 5</span></div>
      <Legend scale={COBIT} compact/>
    </div>
  );
  const ratingTable = (list, withDomain) => (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Control</th>{withDomain&&<th>Bereich</th>}<th>Titel</th><th className="num">Reife</th><th>Antwort / Nachweis</th></tr></thead>
        <tbody>
          {list.map(c => {
            const a=answers[c.id]||{};
            return (
              <tr key={c.id}>
                <td className="id">{c.id}</td>{withDomain&&<td>{c.domain}</td>}<td>{c.title}</td>
                <td className="num"><GradeChip value={a.rating}/></td>
                <td>{a.note||""}{a.note&&a.ref?" | ":""}{a.ref||""}{!a.note&&!a.ref?"–":""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
  const byGrade = (cs,f) => f==="all" ? cs : cs.filter(c=>{const rv=answers[c.id]?.rating;return f==="na"?rv==="na":Number(rv)===f;});

  // ── Ansichten ─────────────────────────────────────────────────────────────
  function renderSetup() {
    return (
      <div style={{maxWidth:720}}>
        <div className="page-head"><div><h1>Hinweise und Erläuterungen</h1></div></div>
        <div className="stack">
          <p className="note"><strong>25 ISMS-Anforderungen</strong> (Kap. 4–10) und <strong>93 Controls</strong> (Anhang A) &middot; Reifegrad 0–5 + N/A &middot; Filter &middot; Dashboard &middot; PDF-Export</p>
          <ol className="panel start-notes" aria-label="Hinweise vor dem Start">
            {START_NOTES.map(([t,text]) => <li key={t}><div><h3>{t}</h3><p>{text}</p></div></li>)}
          </ol>
          <div className="consent">
            <label><input type="checkbox" id="consent" checked={accepted} onChange={e=>{setAccepted(e.target.checked);setConsentHint(0);}} aria-describedby={consentHint?"consent-hint":undefined}/>Ich habe die Hinweise gelesen und bin einverstanden</label>
            {consentHint>0&&!accepted&&<div id="consent-hint"><Message type="err">Bitte bestätigen Sie zuerst, dass Sie die Hinweise gelesen haben und einverstanden sind.</Message></div>}
          </div>
          <div className="actions">
            <button type="button" className="btn primary" aria-disabled={!accepted} onClick={()=>setView("audit")}>Self-Assessment starten<Icon name="arrow"/></button>
          </div>
        </div>
      </div>
    );
  }

  function renderAudit() {
    const dc=domCtrl(activeDomain);
    const filtered=ratingFilter==="all"?dc:ratingFilter===-1?dc.filter(c=>!hasRating(answers[c.id])):ratingFilter===-2?dc.filter(c=>noAnswerIds.has(c.id)):dc.filter(c=>answers[c.id]?.rating===ratingFilter);
    const cnt=dc.filter(isComplete).length,pct=pctOf(cnt,dc.length);
    const strip = s => (s||"").replace(/^#+\s*/gm,"").replace(/\s*#+$/gm,"").trim();
    return (
      <>
        <div className="page-head"><div><p className="eyebrow">Fragebogen</p><h1>{activeDomain}</h1></div></div>
        <div className="stack">
          <div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span>{cnt} von {dc.length} beantwortet</span><span>{pct}%</span></div>
            <Progress value={pct} label={`Fortschritt ${activeDomain}`}/>
          </div>
          <div>
            <GradeFilter scale={COBIT} value={ratingFilter} onChange={v=>{setRatingFilter(v);setFilterClicks(n=>n+1);}} extra={[{v:-1,l:"Ohne Reifegrad"},{v:-2,l:"Ohne Antwort"}]}/>
            <p className="muted" style={{marginTop:12}} aria-live="polite">{filtered.length} Controls angezeigt</p>
          </div>
          {filtered.map(ctrl => {
            const a=answers[ctrl.id]||{},rr=risks[ctrl.id]||{},loading=loadingAI[ctrl.id],rated=hasRating(a),det=CTRL_DETAILS[ctrl.id]||{};
            const acc=(key,title,text)=><Accordion open={isSectionOpen(ctrl.id,key)} onToggle={()=>toggleSection(ctrl.id,key)} title={title}>{text||""}</Accordion>;
            return (
              <article className="panel question" id={"ctrl-"+ctrl.id} key={ctrl.id} aria-label={`${ctrl.id} ${ctrl.title}`}>
                <div className="q-main">
                  <div>
                    <div className="q-ref"><span className="eyebrow">{ctrl.id} · {ctrl.title}</span>{rated&&<GradeChip value={a.rating} suffix="/5"/>}</div>
                    <p className="q-text">{ctrl.q}</p>
                  </div>
                  <div className="q-help">
                    {acc("expl","Erläuterungen",det.expl)}
                    {acc("req","Was wird gefordert?",det.req)}
                  </div>
                  <div>
                    <GradePicker id={ctrl.id} scale={COBIT} value={a.rating} onChange={v=>setAnswer(ctrl.id,"rating",v)}/>
                    {rated&&<p style={{marginTop:14}}><b>{cobitByVal(a.rating).label}</b> · {cobitByVal(a.rating).desc}</p>}
                  </div>
                  <div className="field"><label htmlFor={"note-"+ctrl.id}>Antwort</label>
                    <p className="small muted" id={"note-hint-"+ctrl.id}>{PRIVACY_HINT}</p>
                    <textarea id={"note-"+ctrl.id} aria-describedby={"note-hint-"+ctrl.id} value={a.note||""} onChange={e=>setAnswer(ctrl.id,"note",e.target.value)} rows={3} placeholder="Beurteilung, Feststellung, Erläuterungen..."/></div>
                  <div className="field"><label htmlFor={"ref-"+ctrl.id}>Nachweis / Referenz (freiwillig)</label>
                    <p className="small muted" id={"ref-hint-"+ctrl.id}>{PRIVACY_HINT}</p>
                    <textarea id={"ref-"+ctrl.id} aria-describedby={"ref-hint-"+ctrl.id} value={a.ref||""} onChange={e=>setAnswer(ctrl.id,"ref",e.target.value)} rows={2} placeholder="Art des Nachweises, z. B. Richtlinie, Protokoll, Schulungsnachweis..."/></div>
                </div>
                {rated&&(a.rating!=="na"||rr.risk)&&(
                  <div className="q-result">
                    <div className="ai-block">
                      <div className="ai-head"><Icon name="sparkle"/>KI-Analyse</div>
                      {rr.risk&&<div style={{display:"flex",gap:12,alignItems:"center"}}><span>KI-Reifegrad</span>{(rr.kiRg===0||rr.kiRg>0)?<GradeChip value={rr.kiRg}/>:<span>–</span>}</div>}
                      {rr.risk&&<div className="note ai"><b>KI-Begründung</b>{rr.beg||"–"}</div>}
                      {loading&&<p role="status">KI generiert Risiko…</p>}
                      {!loading&&!errRR[ctrl.id]&&(rr.stale
                        ? <p className="small muted">{STALE_HINT} Bitte die KI-Analyse nochmals starten.</p>
                        : !rr.risk&&<p className="small muted">{hasText(a)?"Die KI-Analyse startet am Schluss für den ganzen Fragebogen.":"Für die KI-Analyse fehlt noch Ihre Antwort."}</p>)}
                      {!loading&&errRR[ctrl.id]&&<Message type="err">KI-Analyse fehlgeschlagen: {errRR[ctrl.id]}</Message>}
                    </div>
                    {rr.risk&&<div className="field risk"><label htmlFor={"risk-"+ctrl.id}>KI-identifiziertes Risiko</label>
                      <textarea id={"risk-"+ctrl.id} value={strip(rr.risk)} onChange={e=>setRisks(p=>({...p,[ctrl.id]:{...rr,risk:e.target.value}}))} rows={4}/></div>}
                  </div>
                )}
              </article>
            );
          })}
          {filtered.length===0&&<p className="panel muted" style={{textAlign:"center"}}>Keine Controls für diesen Filter.</p>}
        </div>
      </>
    );
  }

  function renderDashboard() {
    const next=incomplete[0];
    const allFiltered=globalFilter==="all"?[]:byGrade(CONTROLS,globalFilter);
    return (
      <>
        <div className="page-head">
          <div><h1>Dashboard</h1></div>
          <div className="actions">
            <button type="button" className="btn" onClick={()=>setView("report")}><Icon name="chart"/>Bericht</button>
            <button type="button" className="btn primary" onClick={()=>setView("audit")}>Fragebogen<Icon name="arrow"/></button>
          </div>
        </div>
        <div className="stack">
          <div className="kpis">
            <div className="panel">
              <div className="kpi-label">Beantwortet</div>
              <div className="kpi-value"><span className="kpi-num">{progress}%</span><span>{answered}/{CONTROLS.length}</span></div>
              <Progress value={progress} label="Fortschritt gesamt"/>
            </div>
            {avgKpi("Ø Reifegrad Gesamt",avgRating(CONTROLS))}
            {avgKpi("Ø Reifegrad ISMS-Anforderungen",avgRating(isms))}
            {avgKpi("Ø Reifegrad Controls",avgRating(annex))}
          </div>
          {next
            ? <button type="button" className="next" onClick={()=>startAt(next.id)}><b>Nächste offene Frage</b><span>{next.id} · {next.title}</span><Icon name="arrow"/></button>
            : <button type="button" className="next" onClick={()=>setView("report")}><b>Alle Fragen bewertet</b><span>Weiter zum Bericht</span><Icon name="arrow"/></button>}
          <section className="panel ai-panel"><h3>KI-Analyse</h3>{aiActions}</section>
          {renderDomainBars("Ø Reifegrad pro Bereich")}
          {renderDonuts()}
          <section className="stack" style={{gap:12}}>
            <h2 style={{margin:"8px 0 0"}}>Details pro Bereich</h2>
            <div style={{marginBottom:8}}><GradeFilter scale={COBIT} value={globalFilter} onChange={v=>{setGlobalFilter(v);setDomainFilter("all");setOpenDomain(null);}}/></div>
            {allFiltered.length>0&&(
              <div className="panel"><h3>Alle Bereiche – Reifegrad {globalFilter==="na"?"N/A":globalFilter} ({allFiltered.length} Einträge)</h3>{ratingTable(allFiltered,true)}</div>
            )}
            {DOMAINS.map(d => {
              const dc=domCtrl(d),g=gradeOfAvg(avgRating(dc)),open=openDomain===d,list=byGrade(dc,domainFilter);
              return (
                <div className="domain" key={d}>
                  <button type="button" aria-expanded={open} onClick={()=>{setOpenDomain(open?null:d);setGlobalFilter("all");setDomainFilter("all");}}>
                    <span>{d}</span><Track grade={g}/><span className="val">{g.text}</span><Icon name="chevron"/>
                  </button>
                  {open&&(
                    <div>
                      <GradeFilter scale={COBIT} value={domainFilter} onChange={setDomainFilter}/>
                      {list.length===0?<p className="muted">Keine Einträge für diesen Filter.</p>:ratingTable(list,false)}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      </>
    );
  }

  function renderReport() {
    const rRated=CONTROLS.filter(c=>hasRating(answers[c.id]));
    return (
      <>
        <div className="page-head">
          <div><h1>{REPORT_TITLE}</h1><p className="lead">Datum: {today()}</p></div>
          <div className="actions">
            <button type="button" className="btn" onClick={()=>setView("audit")}>Fragebogen</button>
            <button type="button" className="btn primary" onClick={exportPDF}><Icon name="save"/>PDF exportieren</button>
          </div>
        </div>
        <div className="stack">
          <section className="note disclaimer" aria-label={DISCLAIMER_TITLE}>
            <h3>{DISCLAIMER_TITLE}</h3>
            {disclaimer(hasAi).map(([t,x]) => <p key={t}><strong>{t}:</strong> {x}</p>)}
          </section>
          <div className="panel contact-panel"><Contact/></div>
          <div className="kpis">
            {[["118","Anforderungen"],[rRated.length,ratedLabel],[Math.round(rRated.length/CONTROLS.length*100)+"%","Abdeckung"]].map(([v,l]) => (
              <div className="panel" key={l}><div className="kpi-label">{l}</div><div className="kpi-value"><span className="kpi-num">{v}</span></div></div>
            ))}
            {avgKpi("Ø Reifegrad",avgRating(rRated))}
          </div>
          {renderDomainBars("Ø Reifegrad je Bereich")}
          {renderDonuts()}
          {DOMAINS.map(d => {
            const rated=domCtrl(d).filter(c=>hasRating(answers[c.id])),av=avgRating(rated);
            return rated.length===0?null:(
              <section key={d} className="stack" style={{gap:16}}>
                <div><h2 style={{margin:"16px 0 8px"}}>{d}</h2><p>{rated.length} Controls · Reifegrad <GradeChip avg value={av} suffix="/5"/></p></div>
                <div className="panel"><h3>Reifegrad je Control</h3>
                  <GradeBars long rows={rated.map(c=>({key:c.id,label:`${c.id} ${c.title}`,value:answers[c.id].rating}))}/></div>
                <div className="panel" style={{paddingBlock:4}}>
                  {rated.map((ctrl,i) => {
                    const a=answers[ctrl.id],rr=risks[ctrl.id]||{},ki=rr.kiRg===0||rr.kiRg>0;
                    return (
                      <div className="detail" key={ctrl.id} style={i?undefined:{borderTop:0}}>
                        <div className="detail-head"><span className="id">{ctrl.id}</span><span>{ctrl.title}</span><GradeChip value={a.rating}/></div>
                        {(a.note||a.ref)&&<div className="note"><b>Antwort / Nachweis</b>{a.note}{a.ref&&<div><strong>Nachweis:</strong> {a.ref}</div>}</div>}
                        {(ki||rr.beg)&&<div className="note ai"><b>KI-Reifegrad {ki?<GradeChip value={rr.kiRg}/>:"–"}</b>{rr.beg&&<><b>KI-Begründung</b>{rr.beg}</>}{rr.stale&&<p className="small muted">{STALE_HINT}</p>}</div>}
                        {rr.risk&&<div className="note risk"><b>Risiko</b>{rr.risk}</div>}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </>
    );
  }

  const exportPDF = () => {
    const w=window.open("","_blank");
    const pdfRated=CONTROLS.filter(c=>hasRating(answers[c.id]));
    const kpi=(v,l)=>`<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div></div>`;
    let html=`<div class="notice"><p class="h">${DISCLAIMER_TITLE}</p>${disclaimer(hasAi).map(([t,x])=>`<p><b>${t}:</b> ${x}</p>`).join("")}</div>
      <div class="contact"><b>Kontakt</b><span>${contact.name}</span><span>Mobile: ${contact.mobile}</span><span>E-Mail: ${contact.email}</span></div>
      <h2 data-same-page>Zusammenfassung</h2>
      <div class="kpis">${kpi("118","Anforderungen total")}${kpi(pdfRated.length,ratedLabel)}${kpi(Math.round(pdfRated.length/CONTROLS.length*100)+"%","Abdeckung")}${kpi(chipAvg(avgRating(pdfRated)),"Ø Reifegrad")}</div>
      <h3>Ø Reifegrad je Bereich</h3>${DOMAINS.map(d=>barAvg(d,avgRating(domCtrl(d)))).join("")}${axis}${legend(COBIT)}`;
    DOMAINS.forEach(d=>{
      const dc=domCtrl(d).filter(c=>hasRating(answers[c.id]));
      if(!dc.length) return;
      html+=`<h2>${d}</h2><p>${dc.length} Controls &middot; Ø Reifegrad ${chipAvg(avgRating(dc))} von 5</p>
        <h3>Reifegrad je Control</h3>${dc.map(c=>bar(`${c.id} ${c.title}`,answers[c.id].rating)).join("")}${axis}${legend(COBIT)}`;
      const cards=dc.map((c,i)=>{
        const a=answers[c.id],rr=risks[c.id]||{},ki=rr.kiRg===0||rr.kiRg>0;
        return `${i?"":"<h3>Details</h3>"}<div class="card"><div class="head"><span class="id">${c.id}</span><span class="t">${c.title}</span>${chip(a.rating)}</div>
          ${field("","Antwort / Nachweis",[a.note&&a.note.trim(),a.ref&&a.ref.trim()&&"Nachweis: "+a.ref.trim()].filter(Boolean).join("\n"))}
          ${ki?`<div class="f ai"><b>KI-Reifegrad</b>${chip(rr.kiRg)}</div>`:""}
          ${field("ai","KI-Begründung",rr.beg)}${rr.stale?field("ai","Hinweis",STALE_HINT):""}${field("risk","Risiko",rr.risk)}</div>`;
      });
      html+=cards.join("");
    });
    printReport(w,REPORT_TITLE,today(),html);
  };

  const views={setup:renderSetup,audit:renderAudit,dashboard:renderDashboard,report:renderReport};
  const noRating=incomplete.filter(c=>!hasRating(answers[c.id])).length, noText=incomplete.length-noRating;
  const aiActions=(
    <>
      {generatingAll
        ? <>
            <p role="status">{genProgress.done}/{genProgress.total} analysiert…</p>
            <button type="button" className="btn danger block" onClick={abortAll}><Icon name="close"/>Abbrechen</button>
          </>
        : <button type="button" className="btn ai block" aria-disabled={!allComplete} onClick={runAnalysis}><Icon name="sparkle"/>KI-Analyse starten</button>}
      <div className="ai-status" hidden={!(lockHint>0&&!allComplete)&&!batchMsg}>
      {lockHint>0&&!allComplete&&(
        <Message type="err" onClose={()=>setLockHint(0)}>
          Die KI-Analyse ist erst möglich, wenn alle {CONTROLS.length} Fragen beantwortet sind. Noch offen: {[noRating&&`${noRating} ohne Reifegrad`,noText&&`${noText} ohne Antwort`].filter(Boolean).join(", ")}. Nicht relevante Fragen bitte mit N/A kennzeichnen.{" "}
          <button type="button" className="link" onClick={()=>startAt(incomplete[0].id)}>Zur nächsten offenen Frage</button>
        </Message>
      )}
      {batchMsg&&<Message type={batchMsg.ok?"ok":"err"}>{batchMsg.text}</Message>}
      </div>
    </>
  );
  const blockedMsg=blocked&&(
    <><b>{blocked.title}</b><br/>{blocked.text}<br/>
      {blocked.ids.map(id=><button type="button" className="link" key={id} onClick={()=>startAt(id)}>{id}</button>)}</>
  );
  return (
    <Shell view={view} setView={setView} activeDomain={activeDomain} setActiveDomain={setActiveDomain}
      domains={DOMAINS.map(d=>{const dc=domCtrl(d),count=dc.filter(isComplete).length;return {name:d,pct:pctOf(count,dc.length),count,total:dc.length};})}
      progress={progress} answered={answered} total={CONTROLS.length} loadSession={loadSession} guardLoad={guardLoad} saveSession={saveSession}
      ai={view!=="dashboard"&&aiActions} notice={blockedMsg||notice} clearNotice={()=>blocked?setBlocked(null):setNotice("")}>
      {views[view]()}
    </Shell>
  );
}
