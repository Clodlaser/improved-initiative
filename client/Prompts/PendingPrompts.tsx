import { Formik, FormikProps } from "formik";
import * as React from "react";

export interface PromptAutoDismissControls {
  setPaused: (paused: boolean) => void;
}

export const PromptAutoDismissContext = React.createContext<
  PromptAutoDismissControls
>({
  setPaused: () => {}
});

export interface PromptProps<T extends object> {
  onSubmit: (submittedValues: T) => boolean;
  children: React.ReactChild;
  autoFocusSelector: string;
  initialValues: T;
  autoDismissMs?: number;
  autoSubmitOnDismiss?: boolean;
}

class Prompt<T extends object> extends React.Component<
  PromptProps<T> & {
    onCancel: () => void;
  }
> {
  private formElement: HTMLFormElement;
  private formikProps?: FormikProps<any>;
  private autoTimer?: number;
  private remainingMs?: number;
  private timerStartedAt?: number;
  private isHovered = false;
  private isExternallyPaused = false;

  private autoDismissControls: PromptAutoDismissControls = {
    setPaused: (paused: boolean) => {
      this.setExternallyPaused(paused);
    }
  };

  public render() {
    return (
      <PromptAutoDismissContext.Provider value={this.autoDismissControls}>
        <Formik
          initialValues={this.props.initialValues || {}}
          onSubmit={values => {
            this.props.onSubmit(values);
          }}
        >
          {(props: FormikProps<any>) => {
            this.formikProps = props;
            return (
              <form
                ref={r => (this.formElement = r)}
                className="prompt"
                onSubmit={props.handleSubmit}
                onMouseEnter={this.handleMouseEnter}
                onMouseLeave={this.handleMouseLeave}
                onKeyUp={(e: React.KeyboardEvent<HTMLFormElement>) => {
                  if (e.key == "Escape") {
                    this.props.onCancel();
                  }
                }}
              >
                {this.props.children}
              </form>
            );
          }}
        </Formik>
      </PromptAutoDismissContext.Provider>
    );
  }

  public componentDidMount() {
    setTimeout(this.delaySoAutoFocusedFieldDoesntSwallowHotkey);
    if (this.props.autoDismissMs != null) {
      this.remainingMs = this.props.autoDismissMs;
      this.scheduleAutoDismiss();
    }
  }

  public componentWillUnmount() {
    this.clearAutoDismissTimer();
  }

  private delaySoAutoFocusedFieldDoesntSwallowHotkey = () => {
    if (!this.formElement) {
      return;
    }

    //prevent mounted element from swallowing hotkey
    const element: HTMLInputElement = this.formElement.querySelector(
      this.props.autoFocusSelector
    );

    if (!element) {
      return;
    }

    if (element.focus) {
      element.focus();
    }
    if (element.select) {
      element.select();
    }
  };

  private handleMouseEnter = () => {
    this.isHovered = true;
    this.pauseAutoDismiss();
  };

  private handleMouseLeave = () => {
    this.isHovered = false;
    this.scheduleAutoDismiss();
  };

  private setExternallyPaused = (paused: boolean) => {
    if (this.isExternallyPaused === paused) {
      return;
    }
    this.isExternallyPaused = paused;
    if (paused) {
      this.pauseAutoDismiss();
    } else {
      this.scheduleAutoDismiss();
    }
  };

  private clearAutoDismissTimer = () => {
    if (this.autoTimer != null) {
      clearTimeout(this.autoTimer);
      this.autoTimer = undefined;
    }
    this.timerStartedAt = undefined;
  };

  private pauseAutoDismiss = () => {
    if (this.autoTimer == null) {
      return;
    }
    if (this.timerStartedAt != null && this.remainingMs != null) {
      const elapsed = Date.now() - this.timerStartedAt;
      this.remainingMs = Math.max(0, this.remainingMs - elapsed);
    }
    this.clearAutoDismissTimer();
  };

  private scheduleAutoDismiss = () => {
    if (
      this.props.autoDismissMs == null ||
      this.isHovered ||
      this.isExternallyPaused ||
      this.autoTimer != null
    ) {
      return;
    }
    const minResumeMs = Math.min(this.props.autoDismissMs, 1500);
    const delay =
      this.remainingMs != null
        ? Math.max(this.remainingMs, minResumeMs)
        : this.props.autoDismissMs;
    this.timerStartedAt = Date.now();
    this.autoTimer = window.setTimeout(() => {
      this.autoTimer = undefined;
      this.timerStartedAt = undefined;
      const values =
        this.formikProps && this.formikProps.values
          ? this.formikProps.values
          : this.props.initialValues;
      if (this.props.autoSubmitOnDismiss) {
        this.props.onSubmit(values as any);
      } else {
        this.props.onCancel();
      }
    }, delay);
  };
}

interface PendingPromptsProps {
  promptsAndIds: [PromptProps<object>, string][];
  removePrompt: (promptId: string) => void;
}

export class PendingPrompts extends React.Component<PendingPromptsProps> {
  public render() {
    const emptyClassName =
      this.props.promptsAndIds.length == 0 ? " empty" : " tutorial-focus";
    return (
      <div className={"prompts" + emptyClassName}>
        {this.props.promptsAndIds.map(promptAndId => {
          const [prompt, promptId] = promptAndId;

          return (
            <Prompt
              key={promptId}
              {...prompt}
              onSubmit={values => {
                const shouldResolve = prompt.onSubmit(values);
                if (shouldResolve) {
                  this.props.removePrompt(promptId);
                }
                return shouldResolve;
              }}
              onCancel={() => {
                this.props.removePrompt(promptId);
              }}
            />
          );
        })}
      </div>
    );
  }
}
