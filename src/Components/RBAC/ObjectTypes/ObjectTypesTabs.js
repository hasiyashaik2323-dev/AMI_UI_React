import { useState } from "react";
import ObjectTypesCreationReload from "./ObjectTypesCreationReload";
import ObjectTypesReload from "./ObjectTypesReload";
import ObjectTypesUpdateReload from "./ObjectTypesUpdateReload";

function ObjectTypesTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleObjectTypesClick = (rowData) => {
    console.log("Update Object Types clicked:", rowData);
    setSelectedRowData(rowData);
    setIsCreating(false);
  };

  const handleNewTab = () => {
    console.log("New Object Types requested");
    setIsCreating(true);
    setSelectedRowData(null);
  };

  // ✅ Reusable cancel handler (used for cancel & after successful save)
  const handleCancel = () => {
    console.log("Cancel or Save completed");
    setSelectedRowData(null);
    setIsCreating(false);
  };

  return isCreating ? (
    <ObjectTypesCreationReload onCancel={handleCancel} />
  ) : selectedRowData ? (
    <ObjectTypesUpdateReload data={selectedRowData} onCancel={handleCancel} />
  ) : (
    <ObjectTypesReload
      onObjectTypesClick={handleObjectTypesClick}
      onNewTab={handleNewTab}
      reloadFlag={reloadFlag}
    />
  );
}

export default ObjectTypesTabs;
