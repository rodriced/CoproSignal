// The one place dates take their locale and time zone (stored in UTC, shown in Paris time).
const dateTime = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export function formatDateTime(date: Date): string {
  return dateTime.format(date);
}
