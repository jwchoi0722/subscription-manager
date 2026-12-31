import { deleteAllSubscriptions, deleteAllServices, populateTestData } from "./data"

export function resetTestData(): void {
  deleteAllSubscriptions();
  deleteAllServices();
  populateTestData();
}
