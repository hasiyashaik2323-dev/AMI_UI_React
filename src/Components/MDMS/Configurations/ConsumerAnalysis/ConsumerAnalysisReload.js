import { Fragment, useState } from 'react';
import { Row } from 'react-bootstrap';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ConsumerAnalysis from './ConsumerAnalysis';

const ConsumerAnalysisReload = () => {
  const [key, setKey] = useState(0);

  const reloadComponent = () => {
    setKey(prevKey => prevKey + 1);
  };
  return (
    <Fragment>
      
      <ConsumerAnalysis key={key} />
    </Fragment>
  );
}

export default ConsumerAnalysisReload;