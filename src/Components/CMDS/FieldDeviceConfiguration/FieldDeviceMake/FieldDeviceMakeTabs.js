import { useState } from "react";
import { Tabs } from "antd";
import FieldDeviceMakeCreationReload from "./FieldDeviceMakeCreationReload.js";
import FieldDeviceMakeReload from "./FieldDeviceMakeReload.js";
import FieldDeviceMakeUpdateReload from "./FieldDeviceMakeUpdationReload.js";

function FieldDeviceMakeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleFielDeviceMakeClick = (rowData) => {
    console.log("➡️ Meter Field Device Make:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Field Device Make requested");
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
              <FieldDeviceMakeCreationReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <FieldDeviceMakeUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <FieldDeviceMakeReload
                onFieldDeviceMake ={handleFielDeviceMakeClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default FieldDeviceMakeTabs;
