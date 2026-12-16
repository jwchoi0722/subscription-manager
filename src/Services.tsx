import { useState } from 'react';

import { Link } from 'react-router';

import { Card, CardContent } from '@/components/ui/card'
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import ServiceModal from './ServiceModal.tsx'

import { addService, getServices, getSubscriptions, SubscriptionStatus } from './data.ts'
import type { Service, Subscription } from './data.ts'

function Services() {
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const services: Service[] = getServices();
  
  const subscriptions: Subscription[] = getSubscriptions();
  const activeSubs: Subscription[] = subscriptions.filter((sub) => sub.status === SubscriptionStatus.Subscribed);
  
  const activeServicesMap: Map<string, ServiceListModel> = new Map<string, ServiceListModel>();
  for (const service of services) {
    const subNames: string[] = activeSubs.filter((sub) => sub.service === service.name).map((sub) => sub.name);
    if (subNames.length > 0) {
      activeServicesMap.set(service.name, {
        id: service.id,
        name: service.name,
        color: service.color,
        logoUrl: service.logoUrl,
        subscriptions: subNames
      });
    }
  }
  const inactiveServices: ServiceListModel[] = [];
  for (const service of services) {
    if (!activeServicesMap.has(service.name)) {
      inactiveServices.push({
        id: service.id,
        name: service.name,
        color: service.color,
        logoUrl: service.logoUrl
      });
    }
  }
  const activeServices: ServiceListModel[] = Array.from(activeServicesMap.values());

  function onAdd(service: Service): void {
    addService(service);
    toast.add({
      type: "success",
      description: `"${service.name}" service has been created.` 
    });

    closeModal();
  }

  function closeModal(): void {
    setIsAddModalOpen(false);
  }

  return (
    <div>
      <h1>Services</h1>
      {
        isAddModalOpen && (
          <ServiceModal isEdit={false} onSave={onAdd} closeModal={closeModal} />
        )
      }
      <Button onClick={() => {setIsAddModalOpen(true)}}>
        + Add New
      </Button>
      <div className="py-4">
        <h2>Currently Subscribed</h2>
        <div className="grid grid-cols-3 gap-4 py-4">
          {activeServices.length === 0 && (
            <p className="col-span-3">No active services.</p>
          )}
          {activeServices.map((service) => (
            <ServiceCard service={service} key={service.id} />
          ))}
        </div>
      </div>

      <div className="py-4">
        <h2>Unsubscribed</h2>
        <div className="grid grid-cols-3 gap-4 py-4">
          {inactiveServices.length === 0 && (
            <p className="col-span-3">No inactive services.</p>
          )}
          {inactiveServices.map((service) => (
            <ServiceCard service={service} key={service.id} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ServiceCard({ service }: { service: ServiceListModel }) {
  return (
    <Card key={`service_link_${service.id}`}>
      <Link to={`${service.id}`}>
        <CardContent>
          <div className="flex">
            <div className="flex-1 border-1" style={{ backgroundColor: service.color }}></div>
            <div className="flex-5">
              <h3>{service.name}</h3>
              <div className="py-2">
                {service.subscriptions && `${service.subscriptions[0]}${service.subscriptions.length > 1 ? " ..." : ""}`}
              </div>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

type ServiceListModel = {
  id: number,
  name: string,
  logoUrl?: string,
  color?: string,
  subscriptions?: string[]
}

export default Services;
