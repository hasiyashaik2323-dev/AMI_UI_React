import { useState } from "react";
import { Tabs } from "antd";
import CreateConsumerReload from "./ConsumerCreationReload.js";
import ConsumerMasterListReload from "./ConsumerListReload.js";
import ConsumerUpdateReload from "./ConsumerUpdateReload.js";

function ConsumerTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleConsumeryClick = (rowData) => {
    console.log("➡️ Consumer sub category:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Consumer Sub Category");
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
              <CreateConsumerReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <ConsumerUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <ConsumerMasterListReload
                onConsumerId  ={handleConsumeryClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default ConsumerTabs;
