import * as React from "react";
import ReactMarkdown from "react-markdown";

import { useSubscription } from "../Combatant/linkComponentToObservables";
import { Encounter } from "../Encounter/Encounter";
import { SettingsContext } from "../Settings/SettingsContext";
import { EncounterDifficulty } from "../Widgets/DifficultyCalculator";
import { EventLog, EventLogEntry } from "../Widgets/EventLog";

type CombatFooterProps = {
  eventLog: EventLog;
  encounter: Encounter;
};

type LogFilter = "all" | "dice";

export function CombatFooter(props: CombatFooterProps) {
  const settingsContext = React.useContext(SettingsContext);
  const allEntries = useSubscription(props.eventLog.Entries);
  const elapsedRounds = useSubscription(
    props.encounter.EncounterFlow.CombatTimer.ElapsedRounds
  );
  const encounterDifficulty = useSubscription(props.encounter.Difficulty);

  const [fullLogVisible, setFullLogVisible] = React.useState(false);
  const [filter, setFilter] = React.useState<LogFilter>("all");

  const diceCount = allEntries.filter(e => e.category === "dice").length;
  const filteredEntries =
    filter === "dice"
      ? allEntries.filter(e => e.category === "dice")
      : allEntries;
  const latestEntry = filteredEntries[0];

  const togglerButtonCSS = fullLogVisible ? "fa-caret-down" : "fa-caret-up";

  return (
    <div className="combat-footer">
      {fullLogVisible && (
        <div className="event-log-panel">
          <div className="event-log-header">
            <div className="event-log-filters">
              <button
                type="button"
                className={
                  "event-log-pill" + (filter === "all" ? " is-active" : "")
                }
                onClick={() => setFilter("all")}
              >
                Tout ({allEntries.length})
              </button>
              <button
                type="button"
                className={
                  "event-log-pill" + (filter === "dice" ? " is-active" : "")
                }
                onClick={() => setFilter("dice")}
              >
                <i className="fas fa-dice-d20" /> Dés ({diceCount})
              </button>
            </div>
            <div className="event-log-actions">
              {allEntries.length > 0 && (
                <button
                  type="button"
                  className="event-log-action"
                  onClick={() => props.eventLog.Clear()}
                  title="Vider l'historique"
                >
                  Vider
                </button>
              )}
              <button
                type="button"
                className="event-log-action"
                onClick={() => setFullLogVisible(false)}
                title="Fermer l'historique"
              >
                <i className="fas fa-times" />
              </button>
            </div>
          </div>
          <FullEventLog entries={filteredEntries} filter={filter} />
        </div>
      )}
      <div
        className="footer-bar"
        onClick={() => setFullLogVisible(v => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFullLogVisible(v => !v);
          }
        }}
        title={
          fullLogVisible
            ? "Masquer l'historique"
            : "Afficher l'historique des jets et événements"
        }
      >
        <i className={"fas " + togglerButtonCSS} />
        <span className="latest-event">
          {fullLogVisible ? (
            <span className="event-placeholder">
              Historique ({filteredEntries.length})
            </span>
          ) : latestEntry ? (
            <EventLogRow entry={latestEntry} />
          ) : (
            <span className="event-placeholder">
              {filter === "dice"
                ? "Aucun jet de dés"
                : "Journal de combat & jets de dés"}
            </span>
          )}
        </span>
        {settingsContext.TrackerView.DisplayTurnTimer && (
          <TurnTimerReadout
            observableReadout={props.encounter.EncounterFlow.TurnTimerReadout}
          />
        )}
        {settingsContext.TrackerView.DisplayRoundCounter && (
          <span className="round-counter">Current Round: {elapsedRounds}</span>
        )}
        {settingsContext.TrackerView.DisplayDifficulty && (
          <span className="encounter-challenge">
            {getDifficultyString(encounterDifficulty)}
          </span>
        )}
      </div>
    </div>
  );
}

function getDifficultyString(difficulty: EncounterDifficulty) {
  const xpString = difficulty.EarnedExperience + " XP";
  if (difficulty.Difficulty.length == 0) {
    return xpString;
  }
  return difficulty.Difficulty + ": " + xpString;
}

function FullEventLog(props: { entries: EventLogEntry[]; filter: LogFilter }) {
  const eventsEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    eventsEndRef.current?.scrollIntoView({ block: "end" });
  }, [props.entries.length, props.filter]);

  if (props.entries.length === 0) {
    return (
      <div className="event-log-empty">
        {props.filter === "dice"
          ? "Aucun jet de dés enregistré."
          : "Aucun événement enregistré."}
      </div>
    );
  }

  const chronological = [...props.entries].reverse();

  return (
    <ul className="event-log">
      {chronological.map((entry, index) => {
        const isLatest = index === chronological.length - 1;
        return (
          <li
            key={entry.id}
            className={
              "event-log-item" +
              (entry.category === "dice" ? " is-dice" : "") +
              (isLatest ? " is-latest" : "")
            }
          >
            <EventLogRow entry={entry} />
          </li>
        );
      })}
      <div ref={eventsEndRef} />
    </ul>
  );
}

function EventLogRow(props: { entry: EventLogEntry }) {
  return (
    <span className="event-row">
      <span className="event-time">{props.entry.timestamp}</span>
      {props.entry.category === "dice" && (
        <i className="fas fa-dice-d20 event-dice-icon" />
      )}
      <span className="event-text">
        <EventLogItem eventMarkdown={props.entry.markdown} />
      </span>
    </span>
  );
}

function TurnTimerReadout(props: {
  observableReadout: KnockoutObservable<string>;
}) {
  const turnTimerReadout = useSubscription(props.observableReadout);

  return <span className="turn-timer">{turnTimerReadout}</span>;
}

function EventLogItem(props: { eventMarkdown: string }) {
  return (
    <ReactMarkdown
      components={{
        a: ({ node, ...props }) => (
          <a {...props} target="_blank" rel="noopener" />
        )
      }}
    >
      {props.eventMarkdown}
    </ReactMarkdown>
  );
}
