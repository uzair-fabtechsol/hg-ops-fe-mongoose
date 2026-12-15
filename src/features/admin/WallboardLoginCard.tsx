// IMPORTS
import { Check, Flag, Key, Shield } from "lucide-react";
import { useState } from "react";

import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { WALLBOARD_LOGIN } from "@/dummy-data/admin/wallboard";

// The wallboard account with its actions, and the note about what the wallboard never shows
// CMP CMP CMP
const WallboardLoginCard = () => {
  // VARS
  const [isPasswordReset, setIsPasswordReset] = useState(false);

  // FUNCTIONS
  // TODO: reset the password through the API once the backend is available
  const handleResetPassword = () => setIsPasswordReset(true);

  // TODO: sign the device out through the API once the backend is available
  const handleSignOut = () => {
    toast.add({
      type: "success",
      title: "Wallboard signed out on all devices",
    });
  };

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-4">
      <SectionCard title="Wallboard login" icon={Key}>
        <div className="flex flex-col gap-4">
          <KeyValueList items={WALLBOARD_LOGIN} />

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              leftIcon={<Flag />}
              onClick={handleResetPassword}
            >
              Reset password
            </Button>
            <Button variant="destructive" onClick={handleSignOut}>
              Sign out device
            </Button>
          </div>

          {isPasswordReset && (
            <Alert variant="success">
              <Check />
              <AlertDescription>
                New password emailed to the office address. Existing session
                signed out.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Never shown" icon={Shield}>
        <p className="text-muted-foreground">
          Pay and hourly rates, invoice values, CIS, personal contact details.
          The wallboard shows job and gang status only.
        </p>
      </SectionCard>
    </div>
  );
};

export default WallboardLoginCard;
