import * as React from "react";
import { useContext, useEffect, useState } from "react";
import { StatBlock, NameAndContent } from "../../common/StatBlock";
import { TextEnricherContext } from "../TextEnricher/TextEnricher";
import { StatBlockHeader } from "./StatBlockHeader";
import { LoadingIndicator } from "./LoadingIndicator";
import ErrorBoundary from "./ErrorBoundary";
import { DefaultRules } from "../Rules/Rules";

interface StatBlockProps {
  statBlock: StatBlock;
  displayMode: "default" | "active";
  hideName?: boolean;
  isLoading?: boolean;
}

type StatBlockFilterTab =
  | "all"
  | "actions"
  | "traits"
  | "reactions"
  | "details";

const ABILITY_META: Array<{
  key: keyof StatBlock["Abilities"];
  label: string;
  aliases: string[];
}> = [
  { key: "Str", label: "FOR", aliases: ["str", "for", "strength", "force"] },
  {
    key: "Dex",
    label: "DEX",
    aliases: ["dex", "dexterity", "dextérité", "dexterite"]
  },
  { key: "Con", label: "CON", aliases: ["con", "constitution"] },
  { key: "Int", label: "INT", aliases: ["int", "intelligence"] },
  { key: "Wis", label: "SAG", aliases: ["wis", "sag", "wisdom", "sagesse"] },
  { key: "Cha", label: "CHA", aliases: ["cha", "charisma", "charisme"] }
];

export function StatBlockComponent(props: StatBlockProps) {
  return (
    <ErrorBoundary
      renderError={error => (
        <div className="c-statblock">
          <div>
            <p>There was a problem with this StatBlock:</p>
            <pre className="c-statblock__error">{error.toString()}</pre>
            <p>Please open it in the StatBlock Editor to check your JSON</p>
          </div>
        </div>
      )}
    >
      <StatBlockComponentNoError {...props} />
    </ErrorBoundary>
  );
}

function StatBlockComponentNoError(props: StatBlockProps) {
  const textEnricher = useContext(TextEnricherContext);
  const rules = new DefaultRules();
  const statBlock = props.statBlock;

  const [activeTab, setActiveTab] = useState<StatBlockFilterTab>("all");

  useEffect(() => {
    setActiveTab("all");
  }, [statBlock.Id, statBlock.Name]);

  const headerEntries = !props.hideName ? (
    <StatBlockHeader
      name={statBlock.Name}
      imageUrl={statBlock.ImageURL}
      source={statBlock.Source}
      type={statBlock.Type}
    />
  ) : null;

  if (props.isLoading) {
    return (
      <div className="c-statblock">
        {headerEntries}
        <LoadingIndicator />
      </div>
    );
  }

  const saves = statBlock.Saves || [];
  const skills = statBlock.Skills || [];
  const senses = statBlock.Senses || [];
  const vulnerabilities = statBlock.DamageVulnerabilities || [];
  const resistances = statBlock.DamageResistances || [];
  const immunities = statBlock.DamageImmunities || [];
  const conditionImmunities = statBlock.ConditionImmunities || [];
  const languages = statBlock.Languages || [];

  const traits = statBlock.Traits || [];
  const actions = statBlock.Actions || [];
  const bonusActions = statBlock.BonusActions || [];
  const reactions = statBlock.Reactions || [];
  const legendaryActions = statBlock.LegendaryActions || [];
  const mythicActions = statBlock.MythicActions || [];

  const hasActions = actions.length > 0 || bonusActions.length > 0;
  const hasTraits = traits.length > 0;
  const hasReactionsOrLegendary =
    reactions.length > 0 ||
    legendaryActions.length > 0 ||
    mythicActions.length > 0;
  const hasDefensesOrSenses =
    vulnerabilities.length > 0 ||
    resistances.length > 0 ||
    immunities.length > 0 ||
    conditionImmunities.length > 0 ||
    senses.length > 0;
  const hasDetails =
    saves.length > 0 ||
    skills.length > 0 ||
    languages.length > 0 ||
    hasDefensesOrSenses ||
    Boolean(statBlock.Description);

  const renderPowerSection = (
    className: string,
    title: string,
    powers: NameAndContent[]
  ) => {
    if (!powers || powers.length === 0) {
      return null;
    }
    return (
      <div key={className} className={`c-statblock__section ${className}`}>
        <h4 className="stat-label c-statblock__section-title">{title}</h4>
        {powers.map((power, j) => (
          <div key={j + power.Name} className="c-statblock__power">
            {power.Name?.length ? (
              <span className="stat-label">{power.Name}</span>
            ) : null}
            {power.Usage && <span className="stat-label"> {power.Usage}</span>}
            <span className="power-content">
              {textEnricher.EnrichText(power.Content)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const compactSkillsLine =
    skills.length > 0 ? (
      <div className="c-statblock__inline-meta Skills">
        <span className="stat-label">Compétences</span>
        {skills.map((modifier, i) => (
          <span className="stat-value" key={i + modifier.Name}>
            {modifier.Name}
            {textEnricher.EnrichModifier(modifier.Modifier)}{" "}
          </span>
        ))}
      </div>
    ) : null;

  const compactLanguagesLine =
    languages.length > 0 ? (
      <div className="c-statblock__inline-meta Languages">
        <span className="stat-label">Langues</span>
        <span className="stat-value">{languages.join(", ")}</span>
      </div>
    ) : null;

  const fullDetailsBlock = (
    <div className="c-statblock__details-pane">
      <div className="AC">
        <span className="stat-label">Armor Class</span>
        <span className="stat-value">{statBlock.AC.Value}</span>
        {statBlock.AC.Notes && (
          <span className="notes">
            {textEnricher.EnrichText(statBlock.AC.Notes)}
          </span>
        )}
      </div>
      <div className="HP">
        <span className="stat-label">Hit Points</span>
        <span className="stat-value">{statBlock.HP.Value}</span>
        {statBlock.HP.Notes && (
          <span className="notes">
            {textEnricher.EnrichText(statBlock.HP.Notes)}
          </span>
        )}
      </div>
      {saves.length > 0 && (
        <div className="Saves c-statblock__inline-meta">
          <span className="stat-label">Jets de sauvegarde</span>
          {saves.map((modifier, i) => (
            <span className="stat-value" key={i + modifier.Name}>
              {modifier.Name}
              {textEnricher.EnrichModifier(modifier.Modifier)}{" "}
            </span>
          ))}
        </div>
      )}
      {compactSkillsLine}
      {vulnerabilities.length > 0 && (
        <div className="c-statblock__inline-meta">
          <span className="stat-label">Vulnérabilités</span>
          <span className="stat-value">{vulnerabilities.join(", ")}</span>
        </div>
      )}
      {resistances.length > 0 && (
        <div className="c-statblock__inline-meta">
          <span className="stat-label">Résistances</span>
          <span className="stat-value">{resistances.join(", ")}</span>
        </div>
      )}
      {immunities.length > 0 && (
        <div className="c-statblock__inline-meta">
          <span className="stat-label">Immunités (dégâts)</span>
          <span className="stat-value">{immunities.join(", ")}</span>
        </div>
      )}
      {conditionImmunities.length > 0 && (
        <div className="c-statblock__inline-meta">
          <span className="stat-label">Immunités (états)</span>
          <span className="stat-value">{conditionImmunities.join(", ")}</span>
        </div>
      )}
      {senses.length > 0 && (
        <div className="c-statblock__inline-meta">
          <span className="stat-label">Sens</span>
          <span className="stat-value">{senses.join(", ")}</span>
        </div>
      )}
      {compactLanguagesLine}
      {statBlock.Description && (
        <div className="Description">
          {textEnricher.EnrichText(statBlock.Description)}
        </div>
      )}
    </div>
  );

  return (
    <div className="c-statblock">
      {headerEntries}

      <div className="c-statblock__sticky-top">
        <div className="c-statblock__vitals">
          <div className="c-statblock__vital-chips">
            <span
              className="vital-chip vital-chip--ac"
              title={statBlock.AC.Notes || "Classe d'armure"}
            >
              <strong>CA {statBlock.AC.Value}</strong>
              {statBlock.AC.Notes && (
                <span className="vital-chip__sub">{statBlock.AC.Notes}</span>
              )}
            </span>

            <span className="vital-chip vital-chip--hp">
              <strong>
                {props.hideName ? "PV max" : "PV"} {statBlock.HP.Value}
              </strong>
              {statBlock.HP.Notes && (
                <span className="vital-chip__sub">
                  {textEnricher.EnrichText(statBlock.HP.Notes)}
                </span>
              )}
            </span>

            {statBlock.Speed?.length > 0 && (
              <span className="vital-chip vital-chip--speed">
                <strong>Vit.</strong> {statBlock.Speed.join(", ")}
              </span>
            )}

            {statBlock.Challenge && (
              <span className="vital-chip vital-chip--cr">
                <strong>
                  {statBlock.Player == "player" ? "Niv." : "FP"}{" "}
                  {statBlock.Challenge}
                </strong>
                <span className="vital-chip__sub">
                  BM +{rules.GetProficiencyBonus(statBlock.Challenge)}
                </span>
              </span>
            )}
          </div>

          <div className="c-statblock__abilities-grid Abilities">
            {ABILITY_META.map(meta => {
              const abilityScore = statBlock.Abilities?.[meta.key] ?? 10;
              const abilityModifier =
                textEnricher.GetEnrichedModifierFromAbilityScore(abilityScore);
              const matchedSave = saves.find(s =>
                meta.aliases.includes((s.Name || "").trim().toLowerCase())
              );

              return (
                <div
                  className={
                    "Ability c-ability-cell" +
                    (matchedSave ? " c-ability-cell--has-save" : "")
                  }
                  key={meta.key}
                >
                  <div className="c-ability-cell__top">
                    <span className="c-ability-cell__label">{meta.label}</span>
                    <span className={"c-ability-cell__score " + meta.key}>
                      {abilityScore}
                    </span>
                  </div>
                  <div className={"c-ability-cell__mod " + meta.key}>
                    {abilityModifier}
                  </div>
                  {matchedSave && (
                    <div
                      className="c-ability-cell__save"
                      title={`Jet de sauvegarde (${meta.label})`}
                    >
                      JS {textEnricher.EnrichModifier(matchedSave.Modifier)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {hasDefensesOrSenses && (
            <div className="c-statblock__defenses-compact">
              {vulnerabilities.length > 0 && (
                <span className="def-pill def-pill--vuln">
                  <strong>Vuln:</strong> {vulnerabilities.join(", ")}
                </span>
              )}
              {resistances.length > 0 && (
                <span className="def-pill def-pill--res">
                  <strong>Rés:</strong> {resistances.join(", ")}
                </span>
              )}
              {immunities.length > 0 && (
                <span className="def-pill def-pill--imm">
                  <strong>Imm:</strong> {immunities.join(", ")}
                </span>
              )}
              {conditionImmunities.length > 0 && (
                <span className="def-pill def-pill--cond">
                  <strong>États:</strong> {conditionImmunities.join(", ")}
                </span>
              )}
              {senses.length > 0 && (
                <span className="def-pill def-pill--senses">
                  <strong>Sens:</strong> {senses.join(", ")}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="c-statblock__filter-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "all"}
            className={
              "c-statblock__tab" + (activeTab === "all" ? " is-active" : "")
            }
            onClick={() => setActiveTab("all")}
          >
            Tout
          </button>
          {hasActions && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "actions"}
              className={
                "c-statblock__tab" +
                (activeTab === "actions" ? " is-active" : "")
              }
              onClick={() => setActiveTab("actions")}
            >
              Actions ({actions.length + bonusActions.length})
            </button>
          )}
          {hasTraits && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "traits"}
              className={
                "c-statblock__tab" +
                (activeTab === "traits" ? " is-active" : "")
              }
              onClick={() => setActiveTab("traits")}
            >
              Traits ({traits.length})
            </button>
          )}
          {hasReactionsOrLegendary && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "reactions"}
              className={
                "c-statblock__tab" +
                (activeTab === "reactions" ? " is-active" : "")
              }
              onClick={() => setActiveTab("reactions")}
            >
              Réac./Lég. (
              {reactions.length +
                legendaryActions.length +
                mythicActions.length}
              )
            </button>
          )}
          {hasDetails && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "details"}
              className={
                "c-statblock__tab" +
                (activeTab === "details" ? " is-active" : "")
              }
              onClick={() => setActiveTab("details")}
            >
              Détails
            </button>
          )}
        </div>
      </div>

      <div className="c-statblock__body">
        {activeTab === "all" && (
          <>
            {renderPowerSection("Actions", "Actions", actions)}
            {renderPowerSection(
              "BonusActions",
              "Actions bonus",
              bonusActions
            )}
            {renderPowerSection("Reactions", "Réactions", reactions)}
            {renderPowerSection(
              "LegendaryActions",
              "Actions légendaires",
              legendaryActions
            )}
            {renderPowerSection(
              "MythicActions",
              "Actions mythiques",
              mythicActions
            )}
            {renderPowerSection("Traits", "Traits", traits)}
            {(compactSkillsLine || compactLanguagesLine) && (
              <div className="c-statblock__secondary-meta">
                {compactSkillsLine}
                {compactLanguagesLine}
              </div>
            )}
            {statBlock.Description && (
              <div className="Description">
                {textEnricher.EnrichText(statBlock.Description)}
              </div>
            )}
          </>
        )}

        {activeTab === "actions" && (
          <>
            {renderPowerSection("Actions", "Actions", actions)}
            {renderPowerSection(
              "BonusActions",
              "Actions bonus",
              bonusActions
            )}
          </>
        )}

        {activeTab === "traits" && renderPowerSection("Traits", "Traits", traits)}

        {activeTab === "reactions" && (
          <>
            {renderPowerSection("Reactions", "Réactions", reactions)}
            {renderPowerSection(
              "LegendaryActions",
              "Actions légendaires",
              legendaryActions
            )}
            {renderPowerSection(
              "MythicActions",
              "Actions mythiques",
              mythicActions
            )}
          </>
        )}

        {activeTab === "details" && fullDetailsBlock}
      </div>
    </div>
  );
}
