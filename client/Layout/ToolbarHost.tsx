import * as React from "react";
import { useEffect, useRef } from "react";
import { TrackerViewModel } from "../TrackerViewModel";
import { useSubscription } from "../Combatant/linkComponentToObservables";
import { Command } from "../Commands/Command";
import { Toolbar } from "../Commands/Toolbar";

export function ToolbarHost(props: { tracker: TrackerViewModel }) {
  const { tracker } = props;
  const slotRef = useRef<HTMLDivElement>(null);
  const encounterState = useSubscription(tracker.Encounter.EncounterFlow.State);
  const combatantSelected = useSubscription(
    tracker.CombatantCommander.HasSelected
  );
  const oneCombatantSelected = useSubscription(
    tracker.CombatantCommander.HasOneSelected
  );
  const toolbarWide = useSubscription(tracker.ToolbarWide);

  useEffect(() => {
    if (!toolbarWide) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        tracker.ToolbarWide(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && slotRef.current && !slotRef.current.contains(target)) {
        tracker.ToolbarWide(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [toolbarWide, tracker]);

  const commandsToHideById =
    encounterState === "active"
      ? ["start-encounter"]
      : ["reroll-initiative", "end-encounter", "next-turn", "previous-turn"];

  if (!oneCombatantSelected) {
    commandsToHideById.push("update-notes");
    commandsToHideById.push("edit-statblock");
    commandsToHideById.push("quick-edit-statblock");
  }

  const shouldShowCommand = (c: Command) =>
    !commandsToHideById.some(d => c.Id == d);

  const wrapCommandForDrawer = (c: Command): Command => {
    if (!toolbarWide || c.Id === "toggle-toolbar-wide") {
      return c;
    }
    return c;
  };

  return (
    <div
      className={"c-toolbar-slot" + (toolbarWide ? " is-drawer-open" : "")}
      ref={slotRef}
      onClick={e => {
        if (!toolbarWide) {
          return;
        }
        const btn = (e.target as HTMLElement | null)?.closest(".c-button");
        if (
          btn &&
          !btn.classList.contains("fa-chevron-right") &&
          !btn.classList.contains("fa-chevron-left") &&
          !btn.querySelector(".fa-chevron-right, .fa-chevron-left")
        ) {
          setTimeout(() => tracker.ToolbarWide(false), 60);
        }
      }}
    >
      <Toolbar
        encounterCommands={tracker.EncounterToolbar.filter(
          shouldShowCommand
        ).map(wrapCommandForDrawer)}
        combatantCommands={tracker.CombatantCommander.Commands.filter(
          shouldShowCommand
        ).map(wrapCommandForDrawer)}
        width={toolbarWide ? "wide" : "narrow"}
        showCombatantCommands={combatantSelected}
      />
    </div>
  );
}
