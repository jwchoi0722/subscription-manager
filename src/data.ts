export type Subscription = {
  id: number
  service: string
  servicePlan: string
  name: string
  status: SubscriptionStatus
  start: Date
  end: Date
  durationLength: number
  durationUnit: TimeUnit
  priceAmount: number
  priceCurrency: string
  totalAmount: number
  isAutoRenew: boolean
  isChanged: boolean
  category?: string
}

export type Service = {
  id: number,
  name: string,
  homeUrl?: string,
  logoUrl?: string,
  accountUrl?: string,
  color?: string
}

export const TimeUnit = {
  Year: "YEAR",
  Month: "MONTH",
  Week: "WEEK",
  Day: "DAY",
  Hour: "HOUR"
} as const;
export type TimeUnit = (typeof TimeUnit)[keyof typeof TimeUnit];

export const SubscriptionStatus = {
  Upcoming: "Upcoming",
  Subscribed: "Subscribed",
  Expired: "Expired",
  Changed: "Changed"
} as const;
export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];

function generatePlaceholderSubscription(): Subscription {
  const start: Date = new Date();
  start.setDate(start.getDate() - 5);
  const end: Date = new Date(start.getFullYear(), start.getMonth() + 1, start.getDate() - 1);
  return {
    id: 1000,
    service: "Placeholder Service",
    servicePlan: "Standard",
    name: "Placeholder Service (Standard)",
    status: SubscriptionStatus.Subscribed,
    start: start,
    end: end,
    durationLength: 1,
    durationUnit: TimeUnit.Month,
    priceAmount: 9.99,
    priceCurrency: "CAD",
    totalAmount: 10.49,
    isAutoRenew: true,
    isChanged: false,
    category: "Movies/TV",
  };
}

function generatePlaceholderService(): Service {
  return {
    id: 1000,
    name: "Placeholder Service",
    homeUrl: "https://www.placeholder.service",
    logoUrl: "",
    accountUrl: "https://www.placeholder.service/account",
    color: "#2244ee"
  };
}

/*
  TODO: placeholder
 */
function generateId(): number {
  return Math.floor(new Date().getTime() / 10);
}

const SUBSCRIPTIONS_STORAGE_KEY = "subscriptions";
const SERVICES_STORAGE_KEY = "services";

export function getSubscriptions(): Subscription[] {
  if (localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY) === null) {
    if (localStorage.getItem(SERVICES_STORAGE_KEY) === null) {
      localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify([ generatePlaceholderService() ]));
    }
    localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify([ generatePlaceholderSubscription() ]));
  }

  const subscriptionObjs: any[] = JSON.parse(localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY) as string);
  const subscriptions: Subscription[] = subscriptionObjs.map((obj) => {
    let sub: Subscription = obj as Subscription;
    sub.start = new Date(obj.start);
    sub.end = new Date(obj.end);
    return sub;
  });

  return subscriptions;
}

export function getSubscriptionsByService(service: string): Subscription[] {
  return getSubscriptions().filter((sub) => sub.service === service);
}

export function addSubscription(subscription: Subscription): void {
  subscription.id = generateId();
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify([...getSubscriptions(), subscription]));
}

export function updateSubscription(id: number, subscription: Subscription): void {
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(getSubscriptions().map((entry) => entry.id === id ? subscription : entry)));
}

export function deleteSubscription(id: number): void {
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(getSubscriptions().filter((entry) => entry.id !== id)));
}

export function getServices(): Service[] {
  if (localStorage.getItem(SERVICES_STORAGE_KEY) === null) {
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify([ generatePlaceholderService() ]));
  }

  const serviceObjs: any[] = JSON.parse(localStorage.getItem(SERVICES_STORAGE_KEY) as string);
  const services: Service[] = serviceObjs.map((obj) => {
    return obj as Service;
  });

  return services;
}

export function getService(id: number): Service | undefined {
  return getServices().find((service) => service.id === id);
}

export function addService(service: Service): Service {
  service.id = generateId();
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify([...getServices(), service]));
  return service;
}

export function updateService(id: number, service: Service): void {
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(getServices().map((entry) => entry.id === id ? service : entry)));
}

export function deleteService(id: number): void {
  const service = getService(id);
  if (service === undefined) {
    console.error(`Service ${id} cannot be deleted.`);
    return;
  }

  const name: string = service.name;
  const subscriptions: number[] = getSubscriptionsByService(name).map(sub => sub.id);
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(getSubscriptions().filter((entry) => subscriptions.includes(entry.id))));

  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(getServices().filter((entry) => entry.id !== id)));
}

export function deleteAllSubscriptions(): void {
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify([]));
}

export function deleteAllServices(): void {
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify([]));
}

export function populateTestData(subscriptions: Subscription[], services: Service[]): void {
  localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(subscriptions));
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
}
