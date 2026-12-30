import * as ko from "knockout";

import { probablyUniqueString } from "../../common/Toolbox";
import { RollResult } from "../Rules/RollResult";

export type EventLogCategory = "event" | "dice";

export interface EventLogEntry {
  id: string;
  category: EventLogCategory;
  timestamp: string;
  markdown: string;
}

const MAX_EVENT_LOG_ENTRIES = 200;

export class EventLog {
  public Entries = ko.observableArray<EventLogEntry>([]);

  public Events = ko.pureComputed(() => this.Entries().map(e => e.markdown));

  private formatTimestamp = (): string => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  public AddEvent = (event: string, category: EventLogCategory = "event") => {
    this.Entries.unshift({
      id: probablyUniqueString(),
      category,
      timestamp: this.formatTimestamp(),
      markdown: event
    });
    if (this.Entries().length > MAX_EVENT_LOG_ENTRIES) {
      this.Entries.splice(MAX_EVENT_LOG_ENTRIES);
    }
  };

  public LogHPChange = (damage: number, combatantNames: string) => {
    if (damage > 0) {
      this.AddEvent(`${damage} damage applied to ${combatantNames}.`);
    }
    if (damage < 0) {
      this.AddEvent(`${-damage} HP restored to ${combatantNames}.`);
    }
  };

  public LogDiceRoll = (
    diceExpression: string,
    rollResult: RollResult,
    actorName?: string
  ) => {
    const rollsText = `[${rollResult.Rolls.join(", ")}]`;
    let modifierText = "";
    if (rollResult.Modifier > 0) {
      modifierText = ` + ${rollResult.Modifier}`;
    } else if (rollResult.Modifier < 0) {
      modifierText = ` - ${-rollResult.Modifier}`;
    }
    const prefix = actorName ? `**${actorName}** : ` : "";
    const markdown = `${prefix}\`${diceExpression}\` → ${rollsText}${modifierText} = **${rollResult.Total}**`;
    this.AddEvent(markdown, "dice");
  };

  public Clear = () => {
    this.Entries.removeAll();
  };
}
