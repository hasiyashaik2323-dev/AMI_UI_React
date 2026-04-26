import React, { createContext, useContext, useState } from 'react';

const NetworkContext = createContext();

export const useNetwork = () => useContext(NetworkContext);

export const NetworkProvider = ({ children }) => {
  const [officeid, setOfficeid] = useState('');
  const [substation, setSubstation] = useState('');
  const [feeder, setFeeder] = useState('');
  const [dtr, setDtr] = useState('');
  const [consumerNetwork, setConsumerNetwork] = useState('');
  const [meterNumber, setMeterNumber] = useState('');

  // Function to reset all network states
  const resetNetwork = () => {
    setOfficeid('');
    setSubstation('');
    setFeeder('');
    setDtr('');
    setConsumerNetwork('');
    setMeterNumber('');
  };

  return (
    <NetworkContext.Provider
      value={{
        officeid,
        setOfficeid,
        substation,
        setSubstation,
        feeder,
        setFeeder,
        dtr,
        setDtr,
        consumerNetwork,
        setConsumerNetwork,
        meterNumber,
        setMeterNumber,
        resetNetwork // Add reset function to context
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};