import { useState } from "react"

import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"

import { useAppStore } from "./store"
import { getTestModeDate } from "./dateTimeService"
import { resetTestData } from "./testModeService"

function Footer() {
  const isTestMode: boolean = useAppStore((state) => state.isTestMode);
  const setTestMode: (isTestMode: boolean) => void = useAppStore((state) => state.setTestMode);

  const [isResetDialogOpen, setIsResetDialogOpen] = useState<boolean>(false);

  function onTestModeClick(): void {
    setTestMode(!isTestMode);
    toast.add({
      type: "success",
      description: (isTestMode ? "Test mode has been deactivated." : "Test mode has been activated.") + " Please reload the page." 
    });
  }

  function onResetSubmit(): void {
    resetTestData();
    setIsResetDialogOpen(false);
    toast.add({
      type: "success",
      description: "Test data has been reset."
    });
  }

  return (
    <div id="footer" className="mt-8 py-2 border-t flex w-full gap-2">
      <Toggle key="toggle_test_date" variant="outline" title={getTestModeDate().toDateString()} pressed={isTestMode} onClick={onTestModeClick}>
        Use Test Mode
      </Toggle>
      {isTestMode && (
        <Dialog open={isResetDialogOpen} onOpenChange={(isOpen) => setIsResetDialogOpen(isOpen)}>
          <DialogTrigger render={
            <Button key="reset">
              Reset Test Data
            </Button>
          } />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Reset Test Data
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
              <Button onClick={onResetSubmit}>
                Continue
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default Footer;
