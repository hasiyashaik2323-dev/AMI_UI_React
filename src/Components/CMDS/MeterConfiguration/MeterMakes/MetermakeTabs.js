import { useState } from "react";
import { Tabs } from "antd";
import MetermakeCreationReload from "./MetermakeCreationReload.js";
import MeterMakeReload from "./MetermakeReload.js";
import MeterMakeUpdateReload from "./MetermakeUpdateReload.js";

function MeterMakeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleMeterManufacturerClick = (rowData) => {
    console.log("➡️ Meter manufacturer clicked:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Meter Make requested");
    setSelectedRowData(null);
    setNewTabMode(true);
  };

  const handleCancel = () => {
    console.log("❌ Cancel update/new");
    setSelectedRowData(null);
    setNewTabMode(false);
    setReloadFlag((prev) => !prev);
  };

  return  newTabMode ? (
              <MetermakeCreationReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <MeterMakeUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <MeterMakeReload
                onMeterManfacuturer={handleMeterManufacturerClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default MeterMakeTabs;
