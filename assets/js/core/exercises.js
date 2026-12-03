import { mathText } from "./equations.js";
let exerciseId = 0;

export function exercise(parent, { question, fields, check, hint, solution }) {
  const id = `exercise-${++exerciseId}`;
  const box = document.createElement("section");
  box.className = "exercise";
  const title = document.createElement("h3");
  title.id = `${id}-title`;
  mathText(title, question);
  box.setAttribute("aria-labelledby", title.id);
  box.append(title);
  const fieldset = document.createElement("div");
  fieldset.className = "exercise-fields";
  box.append(fieldset);
  const feedback = document.createElement("p");
  feedback.id = `${id}-feedback`;
  feedback.className = "feedback";
  feedback.setAttribute("role", "status");
  const invalidate = () => {
    mathText(feedback, "");
    delete feedback.dataset.state;
  };
  const inputs = fields.map((field, index) => {
    const label = document.createElement("label");
    const caption = document.createElement("span");
    mathText(caption, field.label);
    label.append(caption);
    const input = document.createElement(field.options ? "select" : "input");
    input.id = `${id}-input-${index}`;
    input.setAttribute("aria-describedby", feedback.id);
    if (field.options) {
      for (const value of ["", ...field.options]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value || "Choose an answer";
        if (value === "") {
          option.disabled = true;
          option.hidden = true;
          option.selected = true;
        }
        input.append(option);
      }
    } else {
      input.type = "number";
      input.step = "any";
    }
    input.addEventListener("input", invalidate);
    input.addEventListener("change", invalidate);
    label.append(input);
    fieldset.append(label);
    return input;
  });
  const actions = document.createElement("div");
  actions.className = "actions";
  const help = document.createElement("p");
  help.id = `${id}-help`;
  help.className = "exercise-help";
  help.setAttribute("aria-live", "polite");
  const disclosureButtons = [];
  const showHelp = (kind, text) => {
    mathText(help, `${kind}: ${text}`);
    disclosureButtons.forEach((button) =>
      button.setAttribute(
        "aria-expanded",
        String(button.textContent === `Show ${kind}`),
      ),
    );
  };
  for (const [label, action] of [
    [
      "Check Answer",
      () => {
        if (inputs.some((input) => input.value.trim() === "")) {
          mathText(
            feedback,
            "Complete every field first so we can check the whole answer.",
          );
          feedback.dataset.state = "incomplete";
          return;
        }
        if (
          inputs.some(
            (input) =>
              input.tagName !== "SELECT" &&
              !Number.isFinite(Number(input.value)),
          )
        ) {
          mathText(
            feedback,
            "Use finite numbers. Expressions and infinite values cannot be checked in these fields.",
          );
          feedback.dataset.state = "incomplete";
          return;
        }
        const message = check(
          inputs.map((input) =>
            input.tagName === "SELECT" ? input.value : Number(input.value),
          ),
        );
        mathText(feedback, message);
        feedback.dataset.state = message.startsWith("Correct.")
          ? "correct"
          : "retry";
      },
    ],
    ["Show Hint", () => showHelp("Hint", hint)],
    ["Show Solution", () => showHelp("Solution", solution)],
    [
      "Reset",
      () => {
        inputs.forEach((input) => {
          input.value = "";
        });
        mathText(help, "");
        invalidate();
        disclosureButtons.forEach((button) =>
          button.setAttribute("aria-expanded", "false"),
        );
      },
    ],
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.onclick = action;
    if (label === "Show Hint" || label === "Show Solution") {
      button.setAttribute("aria-controls", help.id);
      button.setAttribute("aria-expanded", "false");
      disclosureButtons.push(button);
    }
    actions.append(button);
  }
  box.append(actions, feedback, help);
  parent.classList.add("exercise-list");
  parent.append(box);
  return box;
}
