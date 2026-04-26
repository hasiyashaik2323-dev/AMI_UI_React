import React from "react";
import MeterLocation from "./MeterLocation";
import InventoryDetailsReload from "./InventoryDetailsReload";
import EventOutageReload from "./EventOutageReload";
import PeerConsumption from "./PeerConsumption";
import MonthlyUsage from "./MonthlyUsage";
import DailyUsage from "./DailyUsage";
import VoltageCurrent from "./VoltageCurrent";
import LoadForecasting from "./LoadForecasting";
const ConsumerTabContent = ({ meterId, tabName }) => {
    console.log(tabName);
  if (tabName === "Meter Location") {
    return <MeterLocation meterId={meterId} />;
  }

  if(tabName === "Monthly Usage Pattern"){
    return <MonthlyUsage meterId={meterId} />;
  }

  if(tabName === "Daily Usage Pattern"){
    return <DailyUsage meterId={meterId} />;
  }

  if (tabName === "Inventory Details") {
    return <InventoryDetailsReload meterId={meterId} />;
  }

  if(tabName === "Voltage And Current"){
    return <VoltageCurrent meterId={meterId} />;
  }

  if(tabName === "Load Forecasting"){
    return <LoadForecasting meterId={meterId} />;
  }

  if(tabName === "Outages And Events"){
    return <EventOutageReload meterId={meterId}/>
  }

  if(tabName === "Peer Consumption"){
    return <PeerConsumption meterId={meterId}/>
  }

  return (
    <div>
      <h6 className="fw-bold">{tabName}</h6>
      <p>
        Content for <b>{tabName}</b> (Meter ID: {meterId}) will appear here.
      </p>
    </div>
  );
};

export default ConsumerTabContent;
