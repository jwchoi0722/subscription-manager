import { deleteAllSubscriptions, deleteAllServices } from "./data"

export function resetTestData(): void {
  deleteAllSubscriptions();
  deleteAllServices();
}
