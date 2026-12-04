const SUBSCRIPTIONS_STORAGE_KEY = "subscriptions";
const SERVICES_STORAGE_KEY = "services";

export function resetTestData(): void {
  localStorage.removeItem(SUBSCRIPTIONS_STORAGE_KEY);
  localStorage.removeItem(SERVICES_STORAGE_KEY);
}
