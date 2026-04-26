import { useState } from "react";
import { Tabs } from "antd";
import MeterMasterUpdateReload from "./MeterMasterUpdateReload";
import MeterMasterReload from "./MeterMasterReload";
import MeterMasterCreationReload from "./MeterMasterCreationReload";

function MeterMasterTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(false);
  const [newTabMode, setNewTabMode] = useState(false);

  const handleMeterMasterClick = (rowData) => {
    console.log("➡️ Row clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Meter Master requested");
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
    <MeterMasterCreationReload onCancel={handleCancel} />) :
    selectedRowData ? (
      <MeterMasterUpdateReload
        data={selectedRowData}
        onCancel={handleCancel} />
    ) : (
      <MeterMasterReload
        onMeterNumber={handleMeterMasterClick}
        onNewTab={handleNewTab}
        reloadFlag={reloadFlag}
      />
    );
}

export default MeterMasterTabs;
