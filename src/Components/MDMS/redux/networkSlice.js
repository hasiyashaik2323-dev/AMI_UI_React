// redux/networkSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  officeid: '100-0',
  substation: '',
  feeder: '',
  dtr: '',
  consumerNetwork: '',
  meterNumber: '',
  viewType: 'office', // 👈 Default value
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setOfficeid: (state, action) => { state.officeid = action.payload; },
    setSubstation: (state, action) => { state.substation = action.payload; },
    setFeeder: (state, action) => { state.feeder = action.payload; },
    setDtr: (state, action) => { state.dtr = action.payload; },
    setConsumerNetwork: (state, action) => { state.consumerNetwork = action.payload; },
    setMeterNumber: (state, action) => { state.meterNumber = action.payload; },
    setViewType: (state, action) => { state.viewType = action.payload; }, // 👈 Added
    resetNetwork: () => initialState,
  },
});

export const {
  setOfficeid,
  setSubstation,
  setFeeder,
  setDtr,
  setConsumerNetwork,
  setMeterNumber,
  setViewType,      // 👈 Exported
  resetNetwork,
} = networkSlice.actions;

export default networkSlice.reducer;
