import React from "react";
import ConsumerAnalysisGraph from "./ConsumerAnalysisGraph";
import DemandViolationGraph from "./DemandViolationGraph";
import HighAndLowConsumptionGraph from "./HighAndLowConsumptionGraph";
import PowerFactorGraph from "./PowerFactorGraph";
import AbnormalConsumptionGraph from "./AbnormalConsumption";

const ConsumerAnalysisTab = ({ tabName, office, month }) => {
    console.log(tabName);
  if (tabName === "Billing Status") {
    return <ConsumerAnalysisGraph office={office} month={month}/>;
  }
 
  if (tabName === "Demand Violation") {
    return <DemandViolationGraph office={office} month={month}/>;
  }

  if (tabName === "High and Low Consumption") {
    return <HighAndLowConsumptionGraph office={office} month={month}/>;
  }

  if (tabName === "Power Factor") {
    return <PowerFactorGraph office={office} month={month}/>;
  }

  if (tabName === "Abnormal Consumption") {
    return <AbnormalConsumptionGraph office={office} month={month}/>;
  }
 
  return (
    <div>
      <h6 className="fw-bold">{tabName}</h6>
      <p>
        Content for <b>{tabName}</b> will appear here.
      </p>
    </div>
  );
};
 
export default ConsumerAnalysisTab;