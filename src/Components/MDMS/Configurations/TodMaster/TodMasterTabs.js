import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";

import TodMasterCreationReload from "./TodMasterCreationReload";
import TodMasterReload from "./TodMasterReload";
import TodMasterUpdateReload from "./TodMasterUpdateReload";


function TodMasterTabs() {
  const [activeKey, setActiveKey] = useState("1");
  const tabHistory = useRef(["1"]);
  const [tabs, setTabs] = useState([
    {
      key: "1",
      label: "", // Label is no longer needed
      closable: false,
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTabCounter, setNewTabCounter] = useState(1);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleTabChange = (key) => {
    tabHistory.current.push(key);
    setActiveKey(key);
  };

  const handleTodClick = useCallback(
    (rowData) => {
      const newKey = `TodMaster-${rowData}`;
      const existingTab = tabs.find((tab) => tab.key === newKey);

      if (!existingTab) {
        if (tabs.length < 7) {
          setTabs((prev) => [
            ...prev,
            {
              key: newKey,
              label: "",
              closable: true,
              data: rowData,
            },
          ]);
          handleTabChange(newKey);
        } else {
          setIsDialogOpen(true);
        }
      } else {
        handleTabChange(newKey);
      }
    },
    [tabs]
  );

  const handleCancel = () => {
    setTabs((prevTabs) => prevTabs.filter((tab) => tab.key !== activeKey));
    tabHistory.current.pop();
    const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
    setActiveKey(previousKey);
    setReloadFlag((prev) => !prev);
  };

  const onEdit = (targetKey, action) => {
    if (action === "remove") {
      const newTabs = tabs.filter((tab) => tab.key !== targetKey);
      setTabs(newTabs);

      if (targetKey === activeKey) {
        tabHistory.current.pop();
        const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
        setActiveKey(previousKey);
      }
    }
  };

  const handleNewTab = () => {
    setNewTabCounter((prev) => {
      const newCounter = prev + 1;
      const newKey = `TodMaster-new-${newCounter}`;

      if (tabs.length < 7) {
        setTabs((prevTabs) => [
          ...prevTabs,
          {
            key: newKey,
            label: "",
            closable: true,
            data: {},
          },
        ]);
        handleTabChange(newKey);
      } else {
        setIsDialogOpen(true);
      }

      return newCounter;
    });
  };

  return (
    <div>
      <Tabs
        className="hide-tab-header" //  Apply class to hide nav
        type="editable-card"
        hideAdd
        activeKey={activeKey}
        onChange={handleTabChange}
        onEdit={onEdit}
        items={tabs.map((tab) => ({
          key: tab.key,
          label: tab.label,
          closable: tab.closable,
          children:
            tab.key === "1" ? (
              <TodMasterReload
                ontodName={handleTodClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            ) : tab.key.startsWith("TodMaster-new") ? (
              <TodMasterCreationReload onCancel={handleCancel} />
            ) : (
              <TodMasterUpdateReload data={tab.data} onCancel={handleCancel} />
            ),
        }))}
      />

      {isDialogOpen && (
        <div style={{ color: "red", marginTop: 10 }}>
           Maximum tab limit (7) reached. Please close a tab to continue.
        </div>
      )}
    </div>
  );
}

export default TodMasterTabs;
