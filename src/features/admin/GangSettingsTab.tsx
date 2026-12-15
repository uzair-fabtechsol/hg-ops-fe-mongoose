// IMPORTS
import CardGrid from "@/components/common/CardGrid";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import {
  useGetRoofingGangSetting,
  useSaveRoofingGangSetting,
  useUpdateRoofingGangSetting,
} from "@/hooks/useRoofingGangSettingHook";
import {
  useGetScaffoldingGangSetting,
  useSaveScaffoldingGangSetting,
  useUpdateScaffoldingGangSetting,
} from "@/hooks/useScaffoldingGangSettingHook";
import type { SaveGangSettingBody } from "@/types/admin";

import GangSettingCard from "./GangSettingCard";

// CMP
const GangSettingsTab = () => {
  // VARS
  const roofing = useGetRoofingGangSetting();
  const scaffolding = useGetScaffoldingGangSetting();
  const { mutate: saveRoofing, isPending: isSavingRoofing } =
    useSaveRoofingGangSetting();
  const { mutate: updateRoofing, isPending: isUpdatingRoofing } =
    useUpdateRoofingGangSetting();
  const { mutate: saveScaffolding, isPending: isSavingScaffolding } =
    useSaveScaffoldingGangSetting();
  const { mutate: updateScaffolding, isPending: isUpdatingScaffolding } =
    useUpdateScaffoldingGangSetting();

  // NOTE: the data is null until the first save
  const roofingSetting = roofing.data?.data?.roofingGangSetting;
  const scaffoldingSetting = scaffolding.data?.data?.scaffoldingGangSetting;

  // FUNCTIONS
  // The first save creates the setting. After that, a save updates it.
  const handleSaveRoofing = (
    body: SaveGangSettingBody,
    onSaved: () => void,
  ) => {
    const save = roofingSetting ? updateRoofing : saveRoofing;
    save(body, { onSuccess: onSaved });
  };

  const handleSaveScaffolding = (
    body: SaveGangSettingBody,
    onSaved: () => void,
  ) => {
    const save = scaffoldingSetting ? updateScaffolding : saveScaffolding;
    save(body, { onSuccess: onSaved });
  };

  // JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Gang settings"
        pageDescription="Set the most members a gang can have and its understaffed threshold."
      />

      <CardGrid columns={2}>
        <GangSettingCard
          title="Roofing gangs"
          setting={roofingSetting}
          isLoading={roofing.isLoading}
          isSaving={isSavingRoofing || isUpdatingRoofing}
          onSave={handleSaveRoofing}
        />

        <GangSettingCard
          title="Scaffolding gangs"
          setting={scaffoldingSetting}
          isLoading={scaffolding.isLoading}
          isSaving={isSavingScaffolding || isUpdatingScaffolding}
          onSave={handleSaveScaffolding}
        />
      </CardGrid>
    </PageFlexCol>
  );
};

export default GangSettingsTab;
