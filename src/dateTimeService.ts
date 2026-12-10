import { useAppStore } from "./store";

const TEST_MODE_DATE: Date = new Date(2026, 0, 2);

export function getCurrDate(): Date {
  const isTestMode: boolean = useAppStore((state) => state.isTestMode);
  if (isTestMode) {
    return TEST_MODE_DATE;
  }

  const date: Date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getTestModeDate(): Date {
  return TEST_MODE_DATE;
}

/*
  Converts a date string in the format "YYYY-MM-DD" to a Date object.
  (Date constructor with string param sets time to UTC 00:00:00 and requires 0-indexed month)
*/
export function convertDashedStringToDate(dateStr: string): Date {
  const dateStrs: string[] = dateStr.split("-");
  return new Date(Number(dateStrs[0]), Number(dateStrs[1]) - 1, Number(dateStrs[2]));
}
