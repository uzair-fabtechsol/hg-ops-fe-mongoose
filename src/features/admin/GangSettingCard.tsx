// IMPORTS
import { Pencil } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import KeyValueList from "@/components/common/KeyValueList";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { GangSettingCardProps } from "@/types/admin";
import type { SaveGangSettingBody } from "@/types/gang";
import { formatDate } from "@/utils/format";

import GangSettingDialog from "./GangSettingDialog";

// One gang type with the most members a gang of it can have and the number below which it is understaffed, and the action to change them
// CMP
const GangSettingCard = ({
  title,
  setting,
  isLoading,
  isSaving,
  onSave,
}: GangSettingCardProps) => {
  // VARS
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const understaffedThreshold = setting?.understaffedThreshold;
  const maxMembers = setting?.maxMembersPerGang;

  // FUNCTIONS
  const handleCloseDialog = () => setIsDialogOpen(false);

  const handleSave = (body: SaveGangSettingBody) =>
    onSave(body, handleCloseDialog);

  // JSX
  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle className="font-semibold">{title}</CardTitle>
      </CardHeader>

      {/* Takes the spare height, so the buttons of one row line up */}
      <CardContent className="grow">
        <KeyValueList
          items={[
            {
              label: "Understaffed threshold",
              value: isLoading
                ? "Loading…"
                : (understaffedThreshold ?? "Not set"),
            },
            {
              label: "Most members per gang (leader included)",
              value: isLoading ? "Loading…" : (maxMembers ?? "Not set"),
            },
            {
              label: "Last updated",
              value: setting ? formatDate(setting.updatedAt) : "–",
            },
          ]}
        />
      </CardContent>

      <CardFooter className="justify-end rounded-b-lg">
        <AppButton
          variant="outline"
          disabled={isLoading}
          leftIcon={<AppIcon icon={Pencil} inheritColor />}
          onClick={() => setIsDialogOpen(true)}
        >
          Change
        </AppButton>
      </CardFooter>

      <GangSettingDialog
        open={isDialogOpen}
        title={title}
        setting={setting}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={handleCloseDialog}
      />
    </Card>
  );
};

export default GangSettingCard;
