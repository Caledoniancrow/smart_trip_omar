import { TAGS } from "./helpers";

export function validateActivity(values) {
  const errors = {};
  const title = values.title.trim();
  const duration = Number(values.duration);
  const cost = Number(values.cost);

  if (!title) errors.title = "Enter a title.";
  else if (title.length > 80) errors.title = "Keep the title under 80 characters.";

  if (values.notes.length > 500) errors.notes = "Keep notes under 500 characters.";

  if (values.duration === "" || !Number.isInteger(duration) || duration < 5) {
    errors.duration = "Enter whole minutes, 5 or more.";
  } else if (duration > 1440) {
    errors.duration = "One activity can't be longer than 24 hours.";
  }

  if (values.cost === "" || Number.isNaN(cost) || cost < 0) {
    errors.cost = "Enter a cost of 0 or more.";
  }

  if (values.tags.some((tag) => !TAGS.includes(tag))) errors.tags = "Pick tags from the list.";

  return errors;
}

export function validateColumnTitle(value) {
  const title = value.trim();
  if (!title) return "Enter a name for the day.";
  if (title.length > 40) return "Keep the name under 40 characters.";
  return "";
}

export function validateBudget(value) {
  const budget = Number(value);
  if (value === "" || Number.isNaN(budget) || budget <= 0) return "Enter a budget above 0.";
  return "";
}
