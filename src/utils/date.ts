/**
 * The shops are in Kenya, but `Date#toISOString()` is UTC. Kenya is UTC+3, so for the first few
 * hours after midnight local time, `toISOString().split("T")[0]` still reports *yesterday's* date —
 * which showed up as "today's sales are missing" / the date picker refusing to go past yesterday.
 * Use this instead anywhere "today" (or any other calendar day) needs to become a YYYY-MM-DD string.
 */
export function localDateString(date: Date = new Date()): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}
