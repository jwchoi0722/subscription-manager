import { Link } from "react-router"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { SquareArrowOutUpRightIcon } from "lucide-react"

import { TimeUnit, SubscriptionStatus, type Subscription } from "./data";

const dateFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }); // en-CA format returns YYYY-MM-DD

function SubscriptionDetails({ sub, serviceProps, closeModal, openEditModal, openDeleteDialog, openAddModal }: 
  {
    sub: Subscription | null,
    serviceProps?: { color: string, link: string },
    closeModal: () => void,
    openEditModal: () => void,
    openDeleteDialog: () => void,
    openAddModal: (initValues: Subscription) => void
  }) {
  const durationText: string = sub ? `${sub.durationLength} ${sub.durationUnit.toLowerCase()}${sub.durationLength > 1 ? "s" : ""}` : "";
  
  // TODO pause/skip a month - with renewal date property

  function onRenewClick(): void {
    if (!!!sub) {
      return;
    }

    let renewedSub: Subscription = { ...sub, id: -1 };
    let renewedStart: Date = new Date(sub.end);
    renewedStart.setDate(renewedStart.getDate() + 1);
    let renewedEnd: Date = new Date(renewedStart);
    switch (sub.durationUnit) {
      case TimeUnit.Day:
        renewedEnd.setDate(renewedEnd.getDate() + sub.durationLength);
        break;
      case TimeUnit.Week:
        renewedEnd.setDate(renewedEnd.getDate() + (sub.durationLength * 7));
        break;
      case TimeUnit.Month:
        renewedEnd.setMonth(renewedEnd.getMonth() + sub.durationLength);
        break;
      case TimeUnit.Year:
        renewedEnd.setFullYear(renewedEnd.getFullYear() + sub.durationLength);
        break;
      default:
        break;
    }
    renewedEnd.setDate(renewedEnd.getDate() - 1);
    
    renewedSub.start = renewedStart;
    renewedSub.end = renewedEnd;
    renewedSub.status = SubscriptionStatus.Upcoming;

    openAddModal(renewedSub);
  }

  return (
    sub &&
    <Dialog open={true}
      onOpenChange={(open) => {
        if (!open) {
          closeModal();
        }
      }}
      modal={false}
      disablePointerDismissal={true}
    >
      <DialogContent showOverlay={false}>
        <DialogHeader>
          <DialogTitle>
            {!sub.name ? `${sub.service} subscription` : sub.name}
          </DialogTitle>
        </DialogHeader>

        <div id={"sub-details-" + sub.id} className="grid grid-flow-row gap-4">
          <div className="pb-3">
            <Button className="modal-edit-button" onClick={() => openEditModal()}>EDIT</Button>
            <Button className="modal-delete-button" onClick={() => openDeleteDialog()}>DEL</Button>
            <Button id="sub_details_renew_button" onClick={() => onRenewClick()}>RENEW</Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Label>Service: </Label>
            <span>{sub.service}</span>
            {serviceProps && <Link to={serviceProps.link} target="_blank"><SquareArrowOutUpRightIcon className="w-3/4" /></Link>}
          </div>
          <div className="flex items-center gap-2">
            <Label>Plan: </Label>
            <span>{sub.servicePlan}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label>Start Date: </Label>
            <span>{dateFormat.format(sub.start)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label>End Date: </Label>
            <span>{dateFormat.format(sub.end)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label>Plan Duration: </Label>
            <span>{durationText}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label>Status: </Label>
            <span>{sub.status}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label>Auto-renew? </Label>
            <span>{sub.isAutoRenew ? "Yes" : "No"}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SubscriptionDetails;
