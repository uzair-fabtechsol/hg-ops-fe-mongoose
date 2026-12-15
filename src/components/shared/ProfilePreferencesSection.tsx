// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { SlidersHorizontal } from "lucide-react";
import { useForm } from "react-hook-form";

import FormSelectField from "@/components/common/FormSelectField";
import KeyValueList from "@/components/common/KeyValueList";
import SectionCard from "@/components/common/SectionCard";
import { toast } from "@/components/ui/toast";
import { PROFILE_PREFERENCES_SCHEMA } from "@/constants/profile";
import type { ProfileData, ProfilePreferencesValues } from "@/types/shared";

// TYPES
type ProfilePreferencesSectionProps = {
  profile: ProfileData;
};

// Default view of the dashboard (when the role has one), plus the language and regional settings
// CMP CMP CMP
const ProfilePreferencesSection = ({
  profile,
}: ProfilePreferencesSectionProps) => {
  // VARS
  const { defaultView, viewOptions, language, regionalSettings } = profile;
  const { control } = useForm<ProfilePreferencesValues>({
    resolver: zodResolver(PROFILE_PREFERENCES_SCHEMA),
    defaultValues: { defaultView: defaultView ?? "" },
  });

  // FUNCTIONS
  // TODO: save the preference through the API once the backend is available
  const handleViewChange = () => {
    toast.add({ type: "success", title: "Default view saved" });
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Preferences" icon={SlidersHorizontal}>
      <div className="flex flex-col gap-4">
        {viewOptions && (
          <FormSelectField
            control={control}
            name="defaultView"
            label="Default view"
            options={viewOptions}
            onChange={handleViewChange}
          />
        )}

        <KeyValueList
          items={[
            { label: "Language", value: language },
            { label: "Dates and currency", value: regionalSettings },
          ]}
        />
      </div>
    </SectionCard>
  );
};

export default ProfilePreferencesSection;
