// 
import { useState } from "react";
import ObjectsCreationReload from "./ObjectsCreationReload";
import ObjectsReload from "./ObjectsReload";

function ObjectsTabs() {
  const [isCreating, setIsCreating] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleObjectsClick = (rowData) => {
    console.log("➡️ Update Object clicked:", rowData);
    setIsCreating(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Object requested");
    setIsCreating(true);
  };

  // ✅ Called when creation is done (save or cancel)
  const handleCancel = (shouldReload = false) => {
    console.log("❌ Cancel or Save completed");
    setIsCreating(false);
    if (shouldReload) setReloadFlag((prev) => !prev); // reload list only if save successful
  };

  return isCreating ? (
    <ObjectsCreationReload onCancel={handleCancel} />
  ) : (
    <ObjectsReload
      onObjectsClick={handleObjectsClick}
      onNewTab={handleNewTab}
      reloadFlag={reloadFlag}
    />
  );
}

export default ObjectsTabs;
