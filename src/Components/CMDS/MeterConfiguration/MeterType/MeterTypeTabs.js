import { useState } from "react";
import MeterTypeReload from "./MeterTypeReload";
import MeterTypeUpdateReload from "./MeterTypeUpdateReload";
import CreateMeterTypeReload from "./MeterTypeCreationReload";

function MeterTypeTabs() {
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleCategoryClick = (rowData) => {
  console.log("➡️ Meter  type:", rowData);
        setSelectedRowData(rowData);
        setNewTabMode(false);
    };

    const handleNewTab = () => {
        console.log("➕ New Meter type requested");
        setSelectedRowData(null);
        setNewTabMode(true);
    };

    const handleCancel = () => {
        console.log("❌ Cancel update/new");
        setSelectedRowData(null);
        setNewTabMode(false);
        setReloadFlag((prev) => !prev);
    };


  return newTabMode ? (
        <CreateMeterTypeReload onCancel={handleCancel} />
    ) :selectedRowData ? (
    <MeterTypeUpdateReload
      data={selectedRowData}
      onCancel={handleCancel}
    />
  ) : (
    <MeterTypeReload
      onMeterType={handleCategoryClick}
      onNewTab={handleNewTab}
      reloadFlag={reloadFlag}
      
    />
  );
}

export default MeterTypeTabs;
