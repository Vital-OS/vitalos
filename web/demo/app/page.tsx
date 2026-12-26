"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check,
  CircleCheck, Dumbbell, Hash, Layers3, Leaf, NotebookPen, Plus,
  ShieldCheck, Sparkles, Trash2, Utensils, X,
} from "lucide-react";
import {
  appendEntry, classify, getTags, getWeek, parseTagInput, readEntries, skillIds,
  skills, STORAGE_KEY, TAG_LIMIT, type Entry, type Overrides, type Skill,
} from "@/lib/journal";

const skillIcons = { journal: BookOpen, fitness: Dumbbell, nutrition: Utensils, relax: Leaf, habits: CircleCheck, planner: CalendarDays };
const example = "Heute 45 Minuten trainiert +fitness. Mittags Gemüse mit Reis gegessen. Danach zehn Minuten Pause gemacht. Morgen möchte ich den Trainingsplan aktualisieren.";
const dateLabel = new Intl.DateTimeFormat("de-AT", { dateStyle: "full", timeZone: "Europe/Vienna" });
const entryDate = new Intl.DateTimeFormat("de-AT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Vienna" });

export default function VitalOS() {
  const [text, setText] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [manualTags, setManualTags] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [smartPreview, setSmartPreview] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [clock, setClock] = useState<Date | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [tagError, setTagError] = useState("");
  const [feedback, setFeedback] = useState({ text: "", error: false });
  const [filter, setFilter] = useState<Skill | "all">("all");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const editor = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    function sync() {
      setClock(new Date());
      try {
        setEntries(readEntries());
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) sync();
    }

    sync();
    const timer = window.setInterval(() => setClock(new Date()), 15000);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const week = clock && getWeek(clock);
  const used = Boolean(week && entries.some((entry) => entry.smartWeek === week.key));
  const hasText = Boolean(text.trim());
  const smart = smartPreview && !used;
  const tags = getTags(text, manualTags);
  const inlineTags = getTags(text, []);
  const assignments = classify(text, tags, smart, overrides);
  const visibleEntries = filter === "all" ? entries : entries.filter((entry) => entry.assignments.some((item) => item.skill === filter));

  function addTags() {
    if (!tagInput.trim()) return true;
    const parsed = parseTagInput(tagInput);
    if (!parsed) {
      setTagError("Verwende bis zu 32 Buchstaben, Zahlen, Bindestriche oder Unterstriche pro Tag.");
      return false;
    }
    const next = [...new Set([...manualTags, ...parsed.filter((tag) => !inlineTags.includes(tag))])];
    if (getTags(text, next).length > TAG_LIMIT) {
      setTagError(`Du kannst bis zu ${TAG_LIMIT} Tags pro Eintrag verwenden.`);
      return false;
    }
    setManualTags(next);
    setTagInput("");
    setTagError("");
    return true;
  }

  async function save(asSmartLog: boolean) {
    if (!hasText || !clock || storageError || savingRef.current) return;
    const pendingTags = tagInput.trim() ? parseTagInput(tagInput) : [];
    if (!pendingTags) {
      setTagError("Prüfe deinen Tag oder leere das Tagfeld.");
      return;
    }
    const finalTags = getTags(text, [...manualTags, ...pendingTags]);
    if (finalTags.length > TAG_LIMIT) {
      setTagError(`Du kannst bis zu ${TAG_LIMIT} Tags pro Eintrag verwenden.`);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const result = await appendEntry({
        text: text.trim(),
        tags: finalTags,
        assignments: classify(text, finalTags, asSmartLog, overrides),
      }, asSmartLog);
      setEntries(result.entries);
      setClock(new Date());
      if (!result.saved) {
        setSmartPreview(false);
        setFeedback({ text: "Das Wochenkontingent ist aufgebraucht. Du kannst den Entwurf als Journaleintrag speichern.", error: true });
        return;
      }

      setText("");
      setManualTags([]);
      setOverrides({});
      setTagInput("");
      setTagError("");
      setSmartPreview(false);
      setFilter("all");
      setFeedback({ text: asSmartLog ? "Smart Log gespeichert." : "Journaleintrag gespeichert.", error: false });
    } catch {
      setFeedback({ text: "Der Browser konnte den Eintrag nicht speichern. Dein Entwurf ist weiterhin im Eingabefeld.", error: true });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function clearEntries() {
    if (!window.confirm("Alle Einträge aus diesem Browser löschen? Das lässt sich nicht rückgängig machen.")) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setEntries([]);
      setFilter("all");
      setFeedback({ text: "Alle Einträge aus diesem Browser wurden gelöscht.", error: false });
    } catch {
      setFeedback({ text: "Die Einträge konnten nicht gelöscht werden. Bitte prüfe die Browsereinstellungen.", error: true });
    }
  }

  function submitSmart(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasText || used || saving || !clock || storageError) return;
    if (smart && tagInput.trim()) {
      if (addTags()) setFeedback({ text: "Tag übernommen. Prüfe die aktualisierte Zuordnung.", error: false });
    } else if (smart) {
      void save(true);
    } else if (addTags()) {
      setSmartPreview(true);
      setFeedback({ text: "", error: false });
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#smart-logging">Zur Eingabe springen</a>
      <aside className="sidebar">
        <a className="brand" href="#smart-logging">
          <img src="/favicon.svg" width="40" height="40" alt="" />
          <span><strong>VitalOS</strong><small>DEIN TAGESJOURNAL</small></span>
        </a>

        <nav className="side-nav" aria-label="Arbeitsbereich">
          <p className="side-label">ARBEITSBEREICH</p>
          <a className="active" href="#smart-logging"><NotebookPen /> Smart Logging</a>
          <a href="#verlauf" onClick={() => setFilter("all")}><BookOpen /> Verlauf</a>
        </nav>

        <nav className="side-stack" aria-label="Journal nach Skill filtern">
          <p className="side-label"><Layers3 /> SKILL STACK</p>
          {skillIds.map((id, index) => {
            const Icon = skillIcons[id];
            return (
              <a key={id} href="#verlauf" className={`skill-link ${filter === id ? "selected" : ""}`} onClick={() => setFilter(id)}>
                <span className={`side-icon ${id}`}><Icon /></span>{skills[id].name}<span className="side-index">0{index + 1}</span>
              </a>
            );
          })}
        </nav>

        <div className="side-footer">
          <div className="plan-card">
            <div className="plan-top"><span className="plan-mark"><Activity /></span><strong>Observe</strong><span className="plan-free">FREE</span></div>
            <div className="plan-usage"><span>Smart Logs diese Woche</span><b>{used ? 1 : 0} / 1</b></div>
            <div className="plan-meter" aria-hidden="true"><span className={used ? "used" : ""} /></div>
          </div>
          <span className="prototype"><span /> ÖFFENTLICHE DEMO</span>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs"><span>Arbeitsbereich</span><span aria-hidden="true">/</span><strong>Smart Logging</strong></div>
          <span className="private-badge"><ShieldCheck /> Demo · lokal gespeichert</span>
        </header>

        <main className="workspace" id="smart-logging">
          <div className="intro">
            <div>
              <div className="eyebrow"><span /> PERSÖNLICHES JOURNAL</div>
              <h1>Smart Logging<span>.</span></h1>
              <p>Halte deinen Alltag in eigenen Worten fest und ordne jeden Eintrag in deinen Skill Stack ein.</p>
            </div>
            <div className="date-chip"><CalendarDays /> {clock ? dateLabel.format(clock) : "Heute"}</div>
          </div>

          <aside className="demo-notice" aria-label="Hinweis zur Demo">
            <ShieldCheck />
            <p><strong>Öffentliche Demo:</strong> Einträge bleiben in diesem Browser und werden nicht an VitalOS übertragen. Bitte keine sensiblen Gesundheitsdaten eingeben. Die Zuordnung nutzt lokale Regeln; KI-Analyse ist hier nicht aktiviert.</p>
          </aside>

          <div className="logging-grid">
            <section className="card compose" aria-labelledby="compose-title">
              <div className="card-heading">
                <span className="section-number">01</span>
                <div><h2 id="compose-title">Eintrag erfassen</h2><p>Freitext und optionale Tags</p></div>
                <button className="quiet-button example-button" type="button" disabled={hasText || saving} onClick={() => { setText(example); setFeedback({ text: "", error: false }); editor.current?.focus(); }}>
                  <ArrowUpRight /> Beispiel einsetzen
                </button>
              </div>

              <form className="entry-form" onSubmit={submitSmart}>
                <div className="editor-wrap">
                  <div className="editor-head"><span aria-hidden="true">&gt;_</span><label htmlFor="entry-text">Was möchtest du festhalten?</label></div>
                  <textarea ref={editor} id="entry-text" placeholder="Heute habe ich …" maxLength={4000} value={text} disabled={saving}
                    onChange={(event) => { setText(event.target.value); setFeedback({ text: "", error: false }); setTagError(""); }} />
                  <span className="character-count">{text.length} / 4000</span>
                </div>

                <div className="tag-area">
                  <label htmlFor="tag-input"><Hash /> Tags <span>optional</span></label>
                  <div className="tag-control">
                    <input id="tag-input" value={tagInput} maxLength={180} placeholder="z. B. fitness oder unterwegs" disabled={saving}
                      aria-describedby="tag-help tag-error" onChange={(event) => { setTagInput(event.target.value); setTagError(""); }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); addTags(); }
                      }} />
                    <button type="button" className="add-tag" aria-label="Tag hinzufügen" disabled={!tagInput.trim() || saving} onClick={addTags}><Plus /></button>
                  </div>
                  <p id="tag-help" className="field-help">Du kannst Tags auch direkt in den Text schreiben, etwa <code>+fitness</code> oder <code>#relax</code>.</p>
                  <p id="tag-error" className="tag-error" role="alert">{tagError}</p>
                  {tags.length > 0 && (
                    <ul className="tags" aria-label="Tags des Eintrags">
                      {tags.map((tag) => (
                        <li className="tag" key={tag}>+{tag}
                          {manualTags.includes(tag) && !inlineTags.includes(tag) &&
                            <button type="button" aria-label={`Tag ${tag} entfernen`} disabled={saving} onClick={() => setManualTags((current) => current.filter((item) => item !== tag))}><X /></button>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="form-actions">
                  {used ? (
                    <button className="primary-button" type="button" disabled={!hasText || saving || storageError} onClick={() => void save(false)}><Check /> Als Journal speichern</button>
                  ) : (
                    <>
                      <button className="primary-button" type="submit" disabled={!hasText || !clock || saving || storageError}>{smart ? <Check /> : <Sparkles />}{smart ? "Smart Log speichern" : "Smart Log prüfen"}<ArrowRight className="action-arrow" /></button>
                      {smart ? (
                        <button className="quiet-button manual-button" type="button" disabled={saving} onClick={() => { setSmartPreview(false); setFeedback({ text: "", error: false }); }}>Vorschau schließen</button>
                      ) : (
                        <button className="quiet-button manual-button" type="button" disabled={!hasText || !clock || saving || storageError} onClick={() => void save(false)}>Als Journal speichern</button>
                      )}
                    </>
                  )}
                </div>
                <div className="feedback-space">
                  {storageError ? <p role="alert" className="feedback error">Der Browserspeicher ist gerade nicht verfügbar.</p> :
                    <p role="status" className={`feedback ${feedback.error ? "error" : ""}`}>{feedback.text && (feedback.error ? null : <Check />)}{feedback.text}</p>}
                </div>
              </form>
            </section>

            <section className="card classification" aria-labelledby="classification-title">
              <div className="card-heading">
                <span className="section-number">02</span>
                <div><h2 id="classification-title">Skill-Zuordnung</h2><p>So landet dein Text im Stack</p></div>
              </div>

              <div className="assignment-list" aria-label="Skills für diesen Eintrag">
                {skillIds.map((id) => {
                  const Icon = skillIcons[id];
                  const match = assignments.find((item) => item.skill === id);
                  const active = id === "journal" || Boolean(match);
                  const subtitle = id === "journal" && !hasText ? "Basis für jeden Eintrag" : match?.reason ?? (overrides[id] === false ? "Von dir entfernt" : skills[id].description);
                  const content = <>
                    <span className={`skill-icon ${id}`}><Icon /></span>
                    <span className="skill-row-copy"><strong>{skills[id].name}</strong><span>{subtitle}</span></span>
                    <span className={`row-status ${active ? "on" : ""}`} aria-hidden="true">{active ? <Check /> : <Plus />}</span>
                  </>;
                  return id === "journal" ? <div key={id} className="skill-row selected">{content}</div> :
                    <button key={id} className={`skill-row ${active ? "selected" : ""}`} type="button" disabled={!hasText || saving}
                      aria-pressed={active} aria-label={`${skills[id].name} zuordnen`} aria-description={subtitle}
                      onClick={() => setOverrides((current) => ({ ...current, [id]: !active }))}>{content}</button>;
                })}
              </div>
              <div className="assignment-note" aria-live="polite">
                <span className="note-icon">{smart ? <Sparkles /> : <Layers3 />}</span>
                <div><strong>{smart ? "Smart-Log-Vorschau" : "Ein Eintrag, mehrere Skills"}</strong>
                  <p>{smart ? "Der Prototyp schlägt Skills anhand von Tags und Stichwörtern vor. Klicke auf einen Skill, um die Auswahl zu ändern." :
                    "Skill-Tags werden direkt erkannt. Sobald du schreibst, kannst du Skills auch hier auswählen."}</p></div>
              </div>
            </section>
          </div>

          <section className="week-strip" aria-label="Kontingent und Speicherung">
            <div><span className="strip-icon"><Sparkles /></span><div><strong>Observe · {used ? "0" : "1"} von 1 Smart Logs verfügbar</strong>
              <p>{used ? `Neues Kontingent ab Montag, ${week?.next}.` : "Ein Smart Log pro Woche. Normale Journaleinträge bleiben frei."}</p></div></div>
            <div><span className="strip-icon"><ShieldCheck /></span><div><strong>Auf diesem Gerät</strong><p>Deine Einträge bleiben in diesem Browser.</p></div></div>
          </section>

          <section className="history" id="verlauf" aria-labelledby="history-title">
            <div className="history-head">
              <div className="history-title"><span className="section-number"><BookOpen /></span><div><h2 id="history-title">Dein Verlauf</h2><p>{entries.length === 1 ? "1 gespeicherter Eintrag" : `${entries.length} gespeicherte Einträge`}</p></div></div>
              <div className="history-actions">
                {entries.length > 0 && <button className="quiet-button clear-button" type="button" onClick={clearEntries}><Trash2 /> Einträge löschen</button>}
                <label className="filter">Skill <select value={filter} onChange={(event) => setFilter(event.target.value as Skill | "all")}>
                  <option value="all">Alle Skills</option>
                  {skillIds.map((id) => <option key={id} value={id}>{skills[id].name}</option>)}
                </select></label>
              </div>
            </div>

            {visibleEntries.length > 0 ? (
              <div className="history-list">
                {visibleEntries.map((entry) => (
                  <article className="history-entry" key={entry.id}>
                    <div className="entry-meta"><time dateTime={entry.createdAt}>{entryDate.format(new Date(entry.createdAt))}</time><span>{entry.smartWeek ? "SMART LOG" : "JOURNAL"}</span></div>
                    <p className="saved-text">{entry.text}</p>
                    {entry.tags.length > 0 && <ul className="tags" aria-label="Gespeicherte Tags">{entry.tags.map((tag) => <li className="tag" key={tag}>+{tag}</li>)}</ul>}
                    <details className="entry-detail">
                      <summary>{entry.assignments.map((item) => skills[item.skill].name).join(" · ")} <span>Zuordnung ansehen</span></summary>
                      <ul>{entry.assignments.map((item) => <li key={item.skill}><b>{skills[item.skill].name}</b><span>{item.reason}</span></li>)}</ul>
                    </details>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <BookOpen />
                <strong>{entries.length ? `Für ${filter === "all" ? "diese Auswahl" : skills[filter].name} gibt es noch keine Einträge` : "Dein Journal ist noch leer"}</strong>
                <p>{entries.length ? "Wähle einen anderen Skill oder ändere die Zuordnung beim nächsten Eintrag." : "Dein erster gespeicherter Eintrag erscheint hier."}</p>
                {!entries.length && <a href="#smart-logging">Zur Eingabe <ArrowDown /></a>}
              </div>
            )}
          </section>

          <footer className="workspace-footer">
            <span><span className="footer-dot" /> VITALOS / PROTOTYP</span>
            <details><summary>Observe &amp; Operate</summary>
              <p><b>Observe · Free</b> enthält einen Smart Log pro Woche. Die Vorschau arbeitet hier mit lokalen Regeln. <b>Operate · Premium</b> soll später KI-Vorschläge über Gemini oder Vertex AI ermöglichen.</p>
            </details>
          </footer>
        </main>
      </div>
    </div>
  );
}
