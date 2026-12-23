// IMPORTS
import { Camera, CloudOff, Plus } from "lucide-react";
import { useState } from "react";

import AppButton from "@/components/common/AppButton";
import AppIcon from "@/components/common/AppIcon";
import AppLoader from "@/components/common/AppLoader";
import EmptyState from "@/components/common/EmptyState";
import ImageLightbox from "@/components/common/ImageLightbox";
import { BEFORE_PHOTOS_MAX } from "@/constants/operativeJob";
import { useGetMe } from "@/hooks/useAuthHook";
import {
  useCreateJobVisitBeforePhotos,
  useGetJobVisitBeforePhotos,
  useGetJobVisitDetails,
  useUploadJobVisitBeforePhotos,
} from "@/hooks/useJobVisitHook";
import type {
  BeforePhotosValues,
  JobBeforePhotosTabProps,
} from "@/types/operative";
import { canShowAddVisitRams, isVisitTimerActive } from "@/utils/visitTimer";

import BeforePhotosDialog from "./BeforePhotosDialog";

// The photos taken before the work. Everyone on the gang sees them, only the leader adds them.
// CMP
const JobBeforePhotosTab = ({ visitId }: JobBeforePhotosTabProps) => {
  // VARS
  const [isAddOpen, setIsAddOpen] = useState(false);
  // The photo shown in the lightbox, null while it is closed
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);
  const me = useGetMe().data?.data;
  const visit = useGetJobVisitDetails(visitId).data?.data.jobVisit;
  // NOTE: a visit has at most 20 before photos, so one page of 20 holds all of them
  const { data, isPending, isError, refetch } = useGetJobVisitBeforePhotos(
    visitId,
    { limit: BEFORE_PHOTOS_MAX },
  );
  const { mutate: uploadPhotos, isPending: isUploading } =
    useUploadJobVisitBeforePhotos();
  const { mutate: addPhotos, isPending: isAdding } =
    useCreateJobVisitBeforePhotos();
  const beforePhotos = data?.data.beforePhotos ?? [];
  const remaining = BEFORE_PHOTOS_MAX - beforePhotos.length;

  // NOTE: the server accepts photos only from the leader, on a planned visit whose timer is started and not stopped
  const canShowAdd = canShowAddVisitRams(visit, me?.isGangLeader ?? false);
  const canAdd =
    visit !== undefined && isVisitTimerActive(visit) && remaining > 0;

  // FUNCTIONS
  const handleSubmit = ({ photos }: BeforePhotosValues) => {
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

  // JSX
  if (isPending) return <AppLoader />;

  if (isError)
    return (
      <EmptyState
        icon={CloudOff}
        title="The before photos could not be loaded"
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
            Add Before Photos
          </AppButton>
          {remaining <= 0 ? (
            <p className="text-muted-foreground">
              This visit has the most photos it can have.
            </p>
          ) : (
            visit !== undefined &&
            !isVisitTimerActive(visit) && (
              <p className="text-muted-foreground">Start the timer to add.</p>
            )
          )}
        </div>
      )}

      {beforePhotos.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No before photos yet"
          description="The gang leader has not added a photo to this visit."
        />
      ) : (
        // NOTE: the photos are presigned URLs that expire after 5 minutes, so they are only shown, never stored
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {beforePhotos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              aria-label={`Enlarge before photo ${index + 1}`}
              className="cursor-zoom-in rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              onClick={() => setOpenedIndex(index)}
            >
              <img
                src={photo}
                alt={`Before photo ${index + 1}`}
                loading="lazy"
                className="aspect-square w-full rounded-md object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        open={openedIndex !== null}
        onClose={() => setOpenedIndex(null)}
        images={beforePhotos}
        startIndex={openedIndex ?? 0}
        title="Before photos"
        altPrefix="Before photo"
      />

      <BeforePhotosDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleSubmit}
        isPending={isUploading || isAdding}
        maxPhotos={remaining}
      />
    </>
  );
};

export default JobBeforePhotosTab;
