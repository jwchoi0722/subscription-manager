import { useState } from 'react';

import { Link, useParams, useNavigate } from 'react-router';
import { Button } from "@/components/ui/button"
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { ArrowLeft } from 'lucide-react';

import { getService, getSubscriptionsByService, updateService, deleteService, SubscriptionStatus } from './data'
import type { Service, Subscription } from './data'

import ServiceModal from './ServiceModal'
import ServiceDialog from './ServiceDialog'

import { cn } from "@/lib/utils"

const listDateTimeFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" });

function ServiceDetails() {
  const { id } = useParams();
  const navigator = useNavigate();

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);

  const serviceResult: Service | undefined = getService(Number(id));
  if (serviceResult === undefined) {
    return (<></>);
  }
  const service: Service = serviceResult;

  let subscriptions: Subscription[] = getSubscriptionsByService(service.name);
  subscriptions.sort((a, b) => b.start.getTime() - a.start.getTime());

  function onEditSubmit(updatedService: Service): void {
    updateService(service.id, updatedService);
    toast.add({
      type: "success",
      description: `"${updatedService.name}" service has been updated.` 
    });

    setIsEditMode(false);
  }

  function onDeleteSubmit(service: Service): void {
    deleteService(service.id);
    toast.add({
      type: "success",
      description: `"${service.name}" service has been deleted.` 
    });

    setIsDeleteDialogOpen(false);
    navigator("/services");
  }

  return (
    <div className="relative">
      <Button variant="outline" className="absolute top-0 left-0">
        <Link to="/Services" className="flex gap-2">
          <ArrowLeft className="my-auto" />
          To Services
        </Link>
      </Button>

      <h1>{service.name}</h1>
      <Button onClick={() => setIsEditMode(true)}>
        EDIT
      </Button>
      <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
        DELETE
      </Button>
      {
        isDeleteDialogOpen &&
        <ServiceDialog
          service={service}
          subscriptionCount={subscriptions.length}
          onSubmit={onDeleteSubmit} 
          close={() => setIsDeleteDialogOpen(false)} 
        />
      }
      {
        isEditMode &&
        <ServiceModal isEdit={true} initService={service} closeModal={() => setIsEditMode(false)} onSave={onEditSubmit} />
      }
      <div className="py-4">
        <h2>Info</h2>
        <div className="py-1">
          <span>Color: </span>
          <span className="p-2" style={{ backgroundColor: service.color }}>{service.color}</span>
        </div>
        <div className="py-1">
          <span>Website: </span>
          <Link className="underline" to={service.homeUrl ?? ""} target="_blank">
            {service.homeUrl}
          </Link>
        </div>
        <div className="py-1">
          <span>Manage Account: </span>
          <Link className="underline" to={service.accountUrl ?? ""} target="_blank">
            {service.accountUrl}
          </Link>
        </div>
      </div>
      
      <div className="py-4">
        <h2>Subscriptions</h2>
        {subscriptions.length === 0 ? 
          (
            <p>No subscriptions yet.</p>
          ) : 
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-left">
              {subscriptions.map((sub) => (
                <TableRow key={sub.id} className={cn(
                  "list-subscription-entry", 
                  (sub.status === SubscriptionStatus.Subscribed && "font-bold"),
                  (sub.status === SubscriptionStatus.Upcoming && "italic")
                )}>
                  <TableCell>
                    {sub.status}
                  </TableCell>
                  <TableCell className="list-subscription-date">
                    {listDateTimeFormat.format(sub.start)} - {listDateTimeFormat.format(sub.end)}
                  </TableCell>
                  <TableCell className="list-subscription-plan">
                    {sub.servicePlan}
                  </TableCell>
                  <TableCell className="list-subscription-duration">
                    {sub.durationLength} {sub.durationUnit.toLowerCase()}{sub.durationLength > 1 ? "s" : ""}
                  </TableCell>
                  <TableCell className="list-subscription-price text-right">{sub.priceAmount} {sub.priceCurrency}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </div>
    </div>
  );
}

export default ServiceDetails;
