// IMPORTS
import { Camera, CloudOff, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ImageLightbox from "@/components/common/ImageLightbox";
import { AFTER_PHOTOS_MAX } from "@/constants/operativeJob";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitAfterPhotos,
  useDeleteJobVisitAfterPhotos,
  useGetJobVisitAfterPhotos,
  useGetJobVisitDetails,
  useUploadJobVisitAfterPhotos,
} from "@/hooks/useJobVisitHook";
import type {
  AfterPhotosValues,
  JobAfterPhotosTabProps,
} from "@/types/operative";
import {
  canShowAddVisitRams,
  canRecordVisitWork,
  getVisitWorkStep,
} from "@/utils/visitTimer";

import AfterPhotosDialog from "./AfterPhotosDialog";

// The photos taken after the work. Everyone on the gang sees them, only the leader adds them.
// CMP
const JobAfterPhotosTab = ({ visitId }: JobAfterPhotosTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  // The photo shown in the lightbox, null while it is closed
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);
  // The photo the leader asked to delete, waiting for the answer of the confirm dialog
  const [deleting, setDeleting] = useState<string | null>(null);
  const me = useGetMe().data?.data;
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  // NOTE: a visit has at most 20 after photos, so one page of 20 holds all of them
  const { data, isPending, isError, refetch } = useGetJobVisitAfterPhotos(
    visitId,
    { limit: AFTER_PHOTOS_MAX },
  );
  const { mutate: uploadPhotos, isPending: isUploading } =
    useUploadJobVisitAfterPhotos();
  const { mutate: addPhotos, isPending: isAdding } =
    useCreateJobVisitAfterPhotos();
  const { mutate: deletePhoto, isPending: isDeleting } =
    useDeleteJobVisitAfterPhotos();
  const afterPhotos = data?.data.afterPhotos ?? [];
  const remaining = AFTER_PHOTOS_MAX - afterPhotos.length;

  // NOTE: the server accepts photos only from the leader, on a planned visit whose timer is started and not stopped
  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd =
    visit !== undefined && canRecordVisitWork(visit) && remaining > 0;

  const canManage =
    canShowAdd && visit !== undefined && canRecordVisitWork(visit);

  // FUNCTIONS
  const handleSubmit = ({ photos }: AfterPhotosValues) => {
    // The visit takes the keys of the uploaded photos, never the files
    uploadPhotos(
      { jobVisitId: visitId, photos },
      {
        onSuccess: (keys) =>
          // After a failure the dialog stays open, so the leader can try again
          addPhotos(
            { jobVisitId: visitId, photos: keys },
            { onSuccess: () => setIsAddOpen(false) },
          ),
      },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;

    // The photo is sent as the URL the list returned
    deletePhoto(
      { jobVisitId: visitId, photos: [deleting] },
      {
        onSuccess: () => {
          setDeleting(null);
          // NOTE: the photos after the deleted one move up, so the lightbox closes
          setOpenedIndex(null);
        },
      },
    );
  };

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The after photos could not be loaded"
        description="Check your connection and try again."
        action={<AppButton onClick={() => refetch()}>Retry</AppButton>}
      />
    );

  return (
    <>
      {canShowAdd && (
        <div className="flex items-center justify-start gap-3">
          <AppButton
            disabled={!canAdd}
            leftIcon={<AppIcon icon={Plus} inheritColor />}
            onClick={() => setIsAddOpen(true)}
          >
            Add After Photos
          </AppButton>
          {remaining <= 0 ? (
            <p className="text-muted-foreground">
              This visit has the most photos it can have.
            </p>
          ) : (
            visit !== undefined &&
            !canRecordVisitWork(visit) && (
              <p className="text-muted-foreground">
                {getVisitWorkStep(visit)} to add.
              </p>
            )
          )}
        </div>
      )}

      {afterPhotos.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No after photos yet"
          description="The gang leader has not added a photo to this visit."
        />
      ) : (
        // NOTE: the photos are presigned URLs that expire after 5 minutes, so they are only shown, never stored
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {afterPhotos.map((photo, index) => (
            <div key={photo} className="relative">
              <button
                type="button"
                aria-label={`Enlarge after photo ${index + 1}`}
                className="block w-full cursor-zoom-in rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                onClick={() => setOpenedIndex(index)}
              >
                <img
                  src={photo}
                  alt={`After photo ${index + 1}`}
                  loading="lazy"
                  className="aspect-square w-full rounded-md object-cover"
                />
              </button>
              {canManage && (
                <AppButton
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Delete after photo ${index + 1}`}
                  className="absolute top-2 right-2"
                  onClick={() => setDeleting(photo)}
                >
                  <AppIcon icon={Trash2} inheritColor />
                </AppButton>
              )}
            </div>
          ))}
        </div>
      )}

      <ImageLightbox
        open={openedIndex !== null}
        onClose={() => setOpenedIndex(null)}
        images={afterPhotos}
        startIndex={openedIndex ?? 0}
        title="After photos"
        altPrefix="After photo"
        onDelete={canManage ? setDeleting : undefined}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete after photo"
        description="This photo is removed from this visit."
        message="The photo is deleted for good. It cannot be recovered."
        confirmLabel="Delete"
        variant="danger"
        icon={Trash2}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
        isPending={isDeleting}
      />

      <AfterPhotosDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleSubmit}
        isPending={isUploading || isAdding}
        maxPhotos={remaining}
      />
    </>
  );
};

export default JobAfterPhotosTab;
