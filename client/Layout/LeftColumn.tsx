import * as React from "react";
import { TrackerViewModel } from "../TrackerViewModel";
import { useSubscription } from "../Combatant/linkComponentToObservables";
import { find } from "lodash";
import { CombatantDetails } from "../Combatant/CombatantDetails";
import { useVerticalResizerDrop } from "./VerticalResizer";
import { CombatantViewModel } from "../Combatant/CombatantViewModel";

export function LeftColumn(props: {
  tracker: TrackerViewModel;
  columnWidth: number;
}): JSX.Element {
  const librariesVisible = useSubscription(props.tracker.LibrariesVisible);

  const combatantViewModels = useSubscription(
    props.tracker.CombatantViewModels
  );
  const activeCombatant = useSubscription(
    props.tracker.Encounter.EncounterFlow.ActiveCombatant
  );

  const activeCombatantViewModel = find(
    combatantViewModels,
    c => c.Combatant == activeCombatant
  );

  const toggleLibraries = () => {
    if (librariesVisible) {
      props.tracker.LibrariesCommander.HideLibraries();
    } else {
      props.tracker.LibrariesCommander.ShowLibraries();
    }
  };

  return (
    <div
      className="left-column"
      style={{ width: props.columnWidth, maxWidth: props.columnWidth }}
      ref={useVerticalResizerDrop()}
    >
      <ActiveCombatant
        activeCombatantViewModel={activeCombatantViewModel}
        librariesVisible={librariesVisible}
        onToggleLibraries={toggleLibraries}
      />
    </div>
  );
}

function ActiveCombatant(props: {
  activeCombatantViewModel: CombatantViewModel;
  librariesVisible: boolean;
  onToggleLibraries: () => void;
}) {
  return (
    <div className="active-combatant">
      <div className="combatant-details__header">
        <h2>Active Combatant</h2>
        <button
          type="button"
          className={
            "c-quick-library-btn" + (props.librariesVisible ? " is-open" : "")
          }
          onClick={props.onToggleLibraries}
          title="Ouvrir / fermer le tiroir Bibliothèque"
        >
          <i className="fas fa-book" /> Biblio
        </button>
      </div>
      {props.activeCombatantViewModel && (
        <CombatantDetails
          combatantViewModel={props.activeCombatantViewModel}
          displayMode="active"
          key={props.activeCombatantViewModel.Combatant.Id}
        />
      )}
      {!props.activeCombatantViewModel && (
        <div className="start-encounter-hint">
          <p>
            Aucun combat actif. Ajoute des créatures depuis le tiroir{" "}
            <strong>Bibliothèque</strong> puis lance{" "}
            <span className="fas fa-play" /> <strong>Start Encounter</strong>.
          </p>
          {!props.librariesVisible && (
            <button
              type="button"
              className="c-quick-library-cta"
              onClick={props.onToggleLibraries}
            >
              <i className="fas fa-plus" /> Ajouter des créatures / Sorts
            </button>
          )}
        </div>
      )}
    </div>
  );
}
