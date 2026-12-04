import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"

import { useAppStore } from "./store"
import { getTestModeDate } from "./dateTimeService"
import { resetTestData } from "./testModeService.ts"

function Footer() {
  const isTestMode: boolean = useAppStore((state) => state.isTestMode);
  const setTestMode: (isTestMode: boolean) => void = useAppStore((state) => state.setTestMode);

  return (
    <div id="footer" className="mt-8 py-2 border-t flex w-full gap-2">
      <Toggle key="toggle_test_date" variant="outline" title={getTestModeDate().toDateString()} pressed={isTestMode} onClick={() => setTestMode(!isTestMode)}>
        Use Test Mode
      </Toggle>
      {isTestMode && (
        <Button key="reset" onClick={resetTestData}>
          Reset Test Data
        </Button>
      )}
    </div>
  );
}

export default Footer;
