import React from 'react'
import Network from './Network/Network';
import ConsumerReload from './consumer/ConsumerReload';

const DataMediator = ({ meterId, data }) => {
  console.log(data);

  return (
    <div>
      {data?.type === "consumer" && <ConsumerReload meterId={meterId} data={data} />}
      {data?.type === "network" && <Network meterId={meterId} data={data} />}
    </div>
  )
}

export default DataMediator
