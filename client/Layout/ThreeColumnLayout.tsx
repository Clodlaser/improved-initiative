import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { TrackerViewModel } from "../TrackerViewModel";
import { VerticalResizer } from "./VerticalResizer";
import { useStoreBackedState } from "../Utility/useStoreBackedState";
import { CenterColumn } from "./CenterColumn";
import { ToolbarHost } from "./ToolbarHost";
import { LeftColumn } from "./LeftColumn";
import { RightColumn } from "./RightColumn";
import { LegacySynchronousLocalStore } from "../Utility/LegacySynchronousLocalStore";
import { useSubscription } from "../Combatant/linkComponentToObservables";
import { LibraryReferencePanes } from "../Library/ReferencePane/LibraryReferencePanes";

export function ThreeColumnLayout(props: { tracker: TrackerViewModel }) {
  const [leftColumnWidth, setLeftColumnWidth] = useStoreBackedState(
    LegacySynchronousLocalStore.User,
    "columnWidth",
    335
  );
  const [rightColumnWidth, setRightColumnWidth] = useStoreBackedState(
    LegacySynchronousLocalStore.User,
    "rightColumnWidth",
    335
  );

  const hasSelected = useSubscription(
    props.tracker.CombatantCommander.HasSelected
  );
  const librariesVisible = useSubscription(props.tracker.LibrariesVisible);
  const activeCombatant = useSubscription(
    props.tracker.Encounter.EncounterFlow.ActiveCombatant
  );

  return (
    <>
      <ToolbarHost tracker={props.tracker} />
      <LeftColumn tracker={props.tracker} columnWidth={leftColumnWidth} />
      <VerticalResizer
        adjustWidth={offset =>
          setLeftColumnWidth(Math.max(250, Math.min(520, leftColumnWidth + offset)))
        }
      />
      <CenterColumn tracker={props.tracker} />
      {hasSelected && (
        <>
          <VerticalResizer
            adjustWidth={offset =>
              setRightColumnWidth(
                Math.max(250, Math.min(520, rightColumnWidth - offset))
              )
            }
          />
          <RightColumn
            tracker={props.tracker}
            columnWidth={rightColumnWidth}
          />
        </>
      )}
      {librariesVisible && (
        <LibraryDrawer
          tracker={props.tracker}
          isCombatActive={activeCombatant != null}
        />
      )}
    </>
  );
}

function LibraryDrawer(props: {
  tracker: TrackerViewModel;
  isCombatActive: boolean;
}) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        props.tracker.LibrariesCommander.HideLibraries();
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!props.isCombatActive || pinned) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (!target) {
        return;
      }
      if (
        drawerRef.current?.contains(target) ||
        target.closest(".c-toolbar") ||
        target.closest(".c-toolbar-slot") ||
        target.closest("[data-tippy-root]") ||
        target.closest(".preview")
      ) {
        return;
      }
      props.tracker.LibrariesCommander.HideLibraries();
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [props.tracker, props.isCombatActive, pinned]);

  return (
    <div
      className={
        "c-library-drawer" + (pinned ? " c-library-drawer--pinned" : "")
      }
      ref={drawerRef}
    >
      <div className="c-library-drawer__pinbar">
        <span className="c-library-drawer__badge">📚 Bibliothèque</span>
        <button
          type="button"
          className={"c-library-drawer__pin" + (pinned ? " is-active" : "")}
          onClick={() => setPinned(!pinned)}
          title={
            pinned
              ? "Tiroir épinglé (ne se ferme pas automatiquement en combat)"
              : "Épingler le tiroir pour le garder ouvert en combat"
          }
        >
          <i className="fas fa-thumbtack" /> {pinned ? "Épinglé" : "Épingler"}
        </button>
      </div>
      <LibraryReferencePanes
        librariesCommander={props.tracker.LibrariesCommander}
        libraries={props.tracker.Libraries}
      />
    </div>
  );
}
