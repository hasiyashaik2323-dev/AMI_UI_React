import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";
import AlarmMaster from "./AlarmMaster.js"
import AlarmUpdate from "./AlarmUpdate.js";
import NewAlarm from "./NewAlarm.js";

function AlarmMasterTabs(){
    const[activekey,setActiveKey]=useState("1")
    const tabHistory = useRef(["1"]);
    const[tabs,setTabs]=useState([
        {
            key:"1",
            label:"Alarm Master Data",
            closable:false,
        },
    ]);
    const[isDialogOpen,setIsDialogOpen] = useState(false);
    const [newTabCounter, setNewTabCounter] = useState(1);
    

    const handleTabChange = (key) => {
    tabHistory.current.push(key); 
    setActiveKey(key);
  };

    const handleAlarmNameClick = useCallback(
        (rowData)=>{
            const newkey = `alarm-${rowData.alaramName}`;
            const existingTab = tabs.find((tab)=>tab.key == newkey);
            if (!existingTab) {
                if (tabs.length < 7) {
                  setTabs((prevTabs) => [
                    ...prevTabs,
                    {
                      key: newkey,
                      label: "Alarm Master Update",
                      closable: true,
                      data: rowData,
                    },
                  ]);
                  handleTabChange(newkey); 
                } else {
                  setIsDialogOpen(true); 
                }
              } else {
                handleTabChange(newkey); 
              }
        },
        [tabs]
    )

    const handleCancel = () => {
      setTabs((prevTabs) => prevTabs.filter((tab) => tab.key !== activekey));
      tabHistory.current.pop(); 
      const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
      setActiveKey(previousKey); 
    };

    const onEdit = (targetKey, action) => {
        if (action === "remove") {
          const newTabs = tabs.filter((tab) => tab.key !== targetKey);
          setTabs(newTabs);
        }
        
      if (targetKey === activekey) {
        tabHistory.current.pop();
        const previousKey = tabHistory.current[tabHistory.current.length - 1] || "1";
        setActiveKey(previousKey);
      }
    }

    const handleNewTab = () => {
      const newKey = `alarm-new-${newTabCounter}`;

      if (tabs.length < 7) {
          setTabs((prevTabs) => [
              ...prevTabs,
              {
                  key: newKey,
                  label: 'New Alarm',
                  closable: true,
                  data: {}, 
              },
          ]);
          setNewTabCounter(newTabCounter + 1);
          handleTabChange(newKey);
      }
  };

  return (
  <div>
  <Tabs
      type="editable-card"
      hideAdd
      activeKey={activekey}
      onChange={handleTabChange}
      onEdit={onEdit}
      items={tabs.map((tab) => ({
        key: tab.key,
        label: tab.label,
        children: tab.key === "1" ? (
          <AlarmMaster onAlarmName={handleAlarmNameClick} onNewTab={handleNewTab} />
        ) : tab.key.startsWith("alarm-new") ? (
          <NewAlarm onCancel={handleCancel} />
        ) :(
          <AlarmUpdate data={tab.data} onCancel={handleCancel} />
        ),
        closable: tab.closable,
      }))}
  />
</div>
);
}
export default AlarmMasterTabs;