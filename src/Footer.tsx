import { useState } from "react"

import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"

import { useAppStore } from "./store"
import { deleteAllSubscriptions, deleteAllServices } from "./data"
import { getTestModeDate } from "./dateTimeService"
import { resetTestData } from "./testModeService"

function Footer() {
  const isTestMode: boolean = useAppStore((state) => state.isTestMode);
  const setTestMode: (isTestMode: boolean) => void = useAppStore((state) => state.setTestMode);

  const [isResetDialogOpen, setIsResetDialogOpen] = useState<boolean>(false);
  const [isDeleteAllDialogOpen, setIsDeleteAllDialogOpen] = useState<boolean>(false);

  function onTestModeClick(): void {
    setTestMode(!isTestMode);
    toast.add({
      type: "success",
      description: (isTestMode ? "Test mode has been deactivated." : "Test mode has been activated.") + " Please reload the page." 
    });
  }

  function onResetTestDataSubmit(): void {
    resetTestData();
    setIsResetDialogOpen(false);
    toast.add({
      type: "success",
      description: "All data has been reset to test data."
    });
  }

  function onDeleteAllSubmit(): void {
    deleteAllSubscriptions();
    deleteAllServices();
    setIsDeleteAllDialogOpen(false);
    toast.add({
      type: "success",
      description: "All data has been deleted."
    });
  }

  return (
    <div id="footer" className="mt-8 py-2 border-t w-full flex justify-between gap-2">
      <Dialog open={isDeleteAllDialogOpen} onOpenChange={(isOpen) => setIsDeleteAllDialogOpen(isOpen)}>
        <DialogTrigger render={
          <Button key="delete_all">
            Delete All Data
          </Button>
        } />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete All Data
            </DialogTitle>
            <DialogDescription>
              Delete all subscriptions and services? This cannot be reversed!
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose render={
              <Button variant="outline">
                Cancel
              </Button>
            } />
            <Button onClick={onDeleteAllSubmit}>
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div id="footer_testmode" className="flex gap-2">
        {isTestMode && (
          <div>
            <Label>
              Test Mode
            </Label>
            <Dialog open={isResetDialogOpen} onOpenChange={(isOpen) => setIsResetDialogOpen(isOpen)}>
              <DialogTrigger render={
                <Button key="reset">
                  Reset with Test Data
                </Button>
              } />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    Reset with Test Data
                  </DialogTitle>
                  <DialogDescription>
                    Delete all subscriptions and services and replace them with initial test data?
                  </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                  <DialogClose render={
                    <Button variant="outline">
                      Cancel
                    </Button>
                  } />
                  <Button onClick={onResetTestDataSubmit}>
                    Continue
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
        <Toggle key="toggle_test_date" variant="outline" title={"Switch date to: " + getTestModeDate().toDateString()} pressed={isTestMode} onClick={onTestModeClick}>
          Use Test Mode
        </Toggle>
      </div>
      
    </div>
  );
}

export default Footer;
