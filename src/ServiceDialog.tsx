import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

import type { Service } from "./data";

function ServiceDialog({ service, subscriptionCount, onSubmit, close }: 
  { 
    service: Service,
    subscriptionCount: number,
    onSubmit: (service: Service) => void, 
    close: () => void 
  }) 
{
  return (
    <Dialog open={true}
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Delete Service
          </DialogTitle>
          <DialogDescription>
            Delete {service.name}? {(subscriptionCount > 0 ? `${subscriptionCount} subscriptions will also be deleted.` : "")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={
            <Button variant="outline">
              Cancel
            </Button>
          } />
          <Button variant="destructive" 
            onClick={() => {
              onSubmit(service);
              close();
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    
    
  );
}

export default ServiceDialog;
