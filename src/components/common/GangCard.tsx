// IMPORTS
import { CircleArrowOutUpRight, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import GangRoster from "@/components/common/GangRoster";
import StatusBadge from "@/components/common/StatusBadge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDeleteGang } from "@/hooks/gangHooks";
import type { GangCardProps } from "@/types/gang";

// One gang: its code, company and status, with the whole crew in one roster. Deleting is confirmed first.
// CMP
const GangCard = ({ gang, gangDetailsBasePath }: GangCardProps) => {
  // VARS
  const {
    _id: id,
    gangCode,
    gangLeader,
    gangMembers,
    totalMembers,
    isUnderstaffed,
    companyDetails,
    status,
  } = gang;
  const isActive = status === "active";
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: deleteGang, isPending: isDeleting } = useDeleteGang();

  // FUNCTIONS
  const handleOpenDelete = () => setIsDeleteOpen(true);
  const handleCloseDelete = () => setIsDeleteOpen(false);

  // After a failure the dialog stays open, with the reason shown as an error message
  const handleDelete = () => {
    deleteGang(id, { onSuccess: handleCloseDelete });
  };

  // JSX
  return (
    <>
      <Card className="rounded-sm">
        <CardHeader className="gap-x-3">
          <div className="flex min-w-0 items-center gap-3">
            <CardTitle className="flex h-12 max-w-32 min-w-12 shrink-0 items-center justify-center rounded-sm bg-primary px-2 text-lg font-bold text-primary-foreground">
              <span className="truncate">{gangCode}</span>
            </CardTitle>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-semibold">
                {companyDetails?.registeredBusinessName ?? "–"}
              </span>
              <CardDescription>
                {totalMembers} {totalMembers === 1 ? "person" : "people"}
              </CardDescription>
            </div>
          </div>
          <CardAction className="flex flex-col items-end gap-1.5">
            <StatusBadge
              label={isActive ? "Active" : "Inactive"}
              tone={isActive ? "success" : "danger"}
            />
            {isUnderstaffed && (
              <StatusBadge label="Understaffed" tone="warning" />
            )}
          </CardAction>
        </CardHeader>

        {/* Takes the spare height, so the buttons of one row line up */}
        <CardContent className="grow">
          <GangRoster leader={gangLeader} members={gangMembers} />
        </CardContent>

        <CardFooter className="justify-end gap-2 rounded-b-sm">
          <AppButton
            variant="destructive"
            leftIcon={<AppIcon icon={Trash2} inheritColor />}
            loading={isDeleting}
            onClick={handleOpenDelete}
          >
            Delete
          </AppButton>
          <AppButton
            to={`${gangDetailsBasePath}/${id}`}
            variant="outline"
            leftIcon={<AppIcon icon={CircleArrowOutUpRight} inheritColor />}
          >
            View details
          </AppButton>
        </CardFooter>
      </Card>

      {/* NOTE: it stays on screen while the request runs */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        variant="danger"
        icon={Trash2}
        title="Delete this gang?"
        description="This cannot be undone."
        message={`Gang ${gangCode} will be permanently deleted. A gang with job visits or cover history cannot be deleted, so make it inactive instead.`}
        confirmLabel="Delete gang"
        onConfirm={handleDelete}
        isPending={isDeleting}
      />
    </>
  );
};

export default GangCard;
