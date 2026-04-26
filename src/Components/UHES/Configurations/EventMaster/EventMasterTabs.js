import { useState, useCallback, useRef } from "react";
import { Tabs } from "antd";
import EventMaster from "./EventMaster.js";
import NewEvent from "./NewEvent.js";
import EventUpdate from "./EventUpdate.js";

function EventMasterTabs(){
    const[activekey,setActiveKey]=useState("1")
    const tabHistory = useRef(["1"]);
    const[tabs,setTabs]=useState([
        {
            key:"1",
            label:"Event Master Data",
            closable:false,
        },
    ]);
    const[isDialogOpen,setIsDialogOpen] = useState(false);
    const [newTabCounter, setNewTabCounter] = useState(1);
    

    const handleTabChange = (key) => {
    tabHistory.current.push(key); // Add the current tab to history
    setActiveKey(key);
  };


    const handleEventNameClick = useCallback(
        (rowData)=>{
            const newkey = `event-${rowData.evenName}`;
            const existingTab = tabs.find((tab)=>tab.key == newkey);
            if (!existingTab) {
                if (tabs.length < 7) {
                  setTabs((prevTabs) => [
                    ...prevTabs,
                    {
                      key: newkey,
                      label: "Event Master Update",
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

    //ActivityCalendar Config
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
      const newKey = `event-new-${newTabCounter}`;

      if (tabs.length < 7) {
          setTabs((prevTabs) => [
              ...prevTabs,
              {
                  key: newKey,
                  label: 'New Event',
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
          <EventMaster onEventName={handleEventNameClick} onNewTab={handleNewTab} />
        ) : tab.key.startsWith("event-new") ? (
          <NewEvent onCancel={handleCancel} />
        ) :(
          <EventUpdate data={tab.data} onCancel={handleCancel} />
        ),
        closable: tab.closable,
      }))}
  />
</div>
);
}
export default EventMasterTabs;