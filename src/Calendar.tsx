import { create } from 'zustand';
import { clsx } from 'clsx'
import { useState, lazy } from 'react';

import { EventCalendar } from '@/components/event-calendar'
import { toast } from "@/components/ui/toast"

import SubscriptionDetails from './SubscriptionDetails';
const SubscriptionModal = lazy(() => import('./SubscriptionModal'));
import SubscriptionDialog from './SubscriptionDialog';
import CalendarDateDetails from './CalendarDateDetails';

import './Calendar.css'

import { addSubscription, updateSubscription, deleteSubscription, SubscriptionStatus, addService } from "./data";
import { getSubscriptions, getServices, TimeUnit } from "./data";
import type { Subscription, Service } from "./data";

import { useSubscriptionModalStore } from './store';
import { getCurrDate } from './dateTimeService';

const RECENT_SERVICE_PLANS_MAX_COUNT: number = 3;

interface SubscriptionsState {
  subscriptions: Subscription[]
  services: Service[]
  add: (subscription: Subscription) => void
  edit: (id: number, subscription: Subscription) => void
  delete: (id: number) => void
  addService: (service: Service) => void
}

const useSubscriptionStore = create<SubscriptionsState>()((set) => ({
  subscriptions: getSubscriptions(),
  services: getServices(),
  add: (subscription: Subscription) => set((state: SubscriptionsState) => ({ subscriptions: [...state.subscriptions, subscription] })),
  edit: (id: number, subscription: Subscription) => set((state: SubscriptionsState) => ({ subscriptions: [...state.subscriptions.map((entry) => entry.id === id ? subscription : entry)] })),
  delete: (id: number) => set((state: SubscriptionsState) => ({ subscriptions: [...state.subscriptions.filter((entry) => entry.id !== id )] })),
  addService: (service: Service) => set((state: SubscriptionsState) => ({ services: [...state.services, service] }))
}));

function Calendar() {
  const today: Date = getCurrDate();
  
  const currSubs = useSubscriptionStore((state) => state.subscriptions);
  const services = useSubscriptionStore((state) => state.services);

  const addFunc = useSubscriptionStore((state) => state.add);
  const editFunc = useSubscriptionStore((state) => state.edit);
  const deleteFunc = useSubscriptionStore((state) => state.delete);
  const addServiceFunc = useSubscriptionStore((state) => state.addService);

  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDateDetailsOpen, setIsDateDetailsOpen] = useState<boolean>(false);

  const detailsModalValues: Subscription | null = useSubscriptionModalStore((state) => state.detailsModalValues);
  const setDetailsModalValues: (sub: Subscription | null) => void = useSubscriptionModalStore((state) => state.setDetailsModalValues);
  const isDetailsModalOpen: boolean = useSubscriptionModalStore((state) => state.isDetailsModalOpen);
  const setIsDetailsModalOpen: (isOpen: boolean) => void = useSubscriptionModalStore((state) => state.setIsDetailsModalOpen);
  const isAddModalOpen: boolean = useSubscriptionModalStore((state) => state.isAddModalOpen);
  const setIsAddModalOpen: (isOpen: boolean) => void = useSubscriptionModalStore((state) => state.setIsAddModalOpen);
  const isEditModalOpen: boolean = useSubscriptionModalStore((state) => state.isEditModalOpen);
  const setIsEditModalOpen: (isOpen: boolean) => void = useSubscriptionModalStore((state) => state.setIsEditModalOpen);
  const isDeleteDialogOpen: boolean = useSubscriptionModalStore((state) => state.isDeleteDialogOpen);
  const setIsDeleteDialogOpen: (isOpen: boolean) => void = useSubscriptionModalStore((state) => state.setIsDeleteDialogOpen);

  const generateInitSubscription = (startDate: Date = today): Subscription => {
    return {
      id: -1,
      service: "",
      servicePlan: "",
      name: "",
      status: SubscriptionStatus.Upcoming,
      start: startDate,
      end: new Date(startDate.getFullYear(), startDate.getMonth() + 1, startDate.getDate() - 1),
      durationLength: 1,
      durationUnit: TimeUnit.Month,
      priceAmount: 0,
      priceCurrency: "CAD",
      totalAmount: 0,
      isAutoRenew: true,
      isChanged: false,
    };
  }

  const onAdd = (subscription: Subscription) => {
    if (!serviceProps.has(subscription.service)) {
      onAddService(subscription.service);
    }
    addFunc(subscription);
    addSubscription(subscription);
    toast.add({
      type: "success",
      description: `"${!subscription.name ? subscription.service : subscription.name}" subscription has been created.` 
    });
  };
  const onEdit = (subscription: Subscription) => {
    if (!serviceProps.has(subscription.service)) {
      onAddService(subscription.service);
    }
    editFunc(subscription.id, subscription);
    updateSubscription(subscription.id, subscription); // TODO func signature
    toast.add({
      type: "success",
      description: `"${!subscription.name ? subscription.service : subscription.name}" subscription has been updated.` 
    });
  };
  const onDelete = (subscription: Subscription) => {
    deleteFunc(subscription.id);
    deleteSubscription(subscription.id);
    toast.add({
      type: "success",
      description: `"${!subscription.name ? subscription.service : subscription.name}" subscription has been deleted.` 
    });
  };

  const onAddService = (name: string) => {
    const newService: Service = addService({
      id: -1,
      name: name
    });
    addServiceFunc(newService);
    toast.add({
      type: "success",
      description: `"${newService.name}" service has been created.`
    });
  };

  const onEventClick = (info: { event: { id: string, title: string }, jsEvent: { clientX: number, clientY: number } }) => {
    const sub: Subscription | undefined = currSubs.find((sub) => sub.id === Number(info.event.id)); // TODO filter out upcoming subs properly instead of id match
    if (sub === undefined) {
      return;
    }

    setIsAddModalOpen(false);
    setIsEditModalOpen(false);

    setSelectedSub(sub);
    setDetailsModalValues(sub as Subscription);
    setIsDetailsModalOpen(true);
  };

  const onDateClick = (info: { date: Date, dayEl: HTMLElement }) => {
    if (selectedDate?.getTime() === info.date.getTime()) {
      setIsDateDetailsOpen(true);
    }
    setSelectedDate(info.date);
  };

  const onEventDrop = (info: { event: { id: string, start: Date | null, end: Date | null } }) => {
    const idNum: number = Number(info.event.id);
    const sub: Subscription | undefined = currSubs.find((sub) => sub.id === idNum);
    if (sub === undefined) {
      return;
    }
    if (info.event.start !== null) {
      sub.start = info.event.start;
    }
    if (info.event.end !== null) {
      const subEndDate: Date = new Date(info.event.end);
      subEndDate.setDate(subEndDate.getDate() - 1);
      sub.end = subEndDate;
    }

    setSelectedSub(sub);
    onEdit(sub);
  };

  // TODO drag to resize

  const serviceColors: Map<string, string> = new Map();
  for (const service of services) {
    if (service.color !== undefined) {
      serviceColors.set(service.name, service.color);
    }
  }

  const events: { id: string, title: string, start: Date, end: Date, allDay: boolean }[] = [];
  for (const sub of currSubs) {
    const classes: string = clsx(
      "font-semibold", 
      sub.status === SubscriptionStatus.Upcoming && "upcoming-event-bar italic",
      sub.status === SubscriptionStatus.Expired && "expired-event-bar",
      selectedSub?.id == sub.id && "selected-event"
    );

    const eventEndDate: Date = new Date(sub.end);
    eventEndDate.setDate(eventEndDate.getDate() + 1); // event end is exclusive

    const event = {
      id: String(sub.id), 
      title: !sub.name ? sub.service : sub.name, 
      start: sub.start, 
      end: eventEndDate, 
      allDay: true, 
      className: classes,
      color: (serviceColors.get(sub.service) ?? "")
    };

    events.push(event);
  }

  const serviceProps: Map<string, { color: string, link: string, planNames: Set<string> }> = new Map();
  for (const service of services) {
    serviceProps.set(service.name, { color: service.color ?? "", link: `/services/${service.id}`, planNames: new Set() });
  }
  for (let i: number = currSubs.length - 1; i >= 0; i--) {
    const sub: Subscription = currSubs[i];
    const props = serviceProps.get(sub.service);
    if (props !== undefined) {
      const plans: Set<string> = props.planNames;
      if (plans.size >= RECENT_SERVICE_PLANS_MAX_COUNT) {
        continue;
      }
      plans.add(sub.servicePlan);
    }
  }
  
  const addSubscriptionButton = {
    text: "+ Add New",
    click: () => {
      setIsEditModalOpen(false);
      setDetailsModalValues(null);
      setIsAddModalOpen(true);
    }
  };

  // TODO Undo Redo buttons

  return (
    <div className="calendar-container">
      {
        isAddModalOpen &&
        <SubscriptionModal initSubscription={detailsModalValues ?? generateInitSubscription(selectedDate ?? today)} 
          serviceProps={serviceProps} 
          isAdd={true}
          onSave={onAdd} 
          closeModal={() => setIsAddModalOpen(false)}
        />
      }
      {
        isDateDetailsOpen &&
        <CalendarDateDetails 
          date={selectedDate as Date}
          subs={currSubs.filter((sub) => selectedDate !== null && sub.start <= selectedDate && selectedDate <= sub.end)} 
          serviceProps={serviceProps}
          closeModal={() => setIsDateDetailsOpen(false)}
        />
      }
      <EventCalendar initialView="dayGridMonth" 
        events={events}
        eventClass="event-bar"
        selectable={false}
        eventStartEditable={true}
        eventDurationEditable={false}
        eventResizableFromStart={false}
        eventDrop={onEventDrop}
        now={today}
        eventClick={onEventClick}
        dateClick={onDateClick}
        dayCellTopClass="mb-8"
        dayCellClass={(info: { date: Date }) => clsx(selectedDate !== null && info.date.getTime() == selectedDate.getTime() && "date-selected")}
        height="auto"
        addButton={addSubscriptionButton}
      />
      {
        isDetailsModalOpen &&
        <SubscriptionDetails sub={detailsModalValues}
          serviceProps={detailsModalValues == null ? undefined : serviceProps.get(detailsModalValues.service)}
          closeModal={() => {
            setSelectedSub(null);
            setIsDetailsModalOpen(false);
          }}
          openEditModal={() => {
            setIsDetailsModalOpen(false);
            setIsAddModalOpen(false);
            setIsEditModalOpen(true);
          }}
          openDeleteDialog={() => {
            setIsDetailsModalOpen(false);
            setIsAddModalOpen(false);
            setIsDeleteDialogOpen(true);
          }}
          openAddModal={(initValues: Subscription) => {
            setIsDetailsModalOpen(false);
            setIsEditModalOpen(false);
            setDetailsModalValues(initValues);
            setIsAddModalOpen(true);
          }}
        />
      }
      {
        isEditModalOpen &&
        <SubscriptionModal initSubscription={detailsModalValues ?? generateInitSubscription(today)} 
          serviceProps={serviceProps}
          isAdd={false}
          onSave={onEdit} 
          closeModal={() => setIsEditModalOpen(false)}
        />
      }
      {
        isDeleteDialogOpen &&
        <SubscriptionDialog
          subscription={detailsModalValues}
          onSubmit={onDelete} 
          close={() => setIsDeleteDialogOpen(false)} 
        />
      }
    </div>
  )
}

export default Calendar
