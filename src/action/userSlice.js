import { createSlice } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
export const userSlice = createSlice({
  name: "itas_redux",
  initialState: {
    // These variables are used to store initial sates and to be used in anywhere in the programmed like global variable.
    pushCmdType: "continuous",
    selectedIPAddress: "",
    selectedPort: "",
    selectedMode: "",
  },
  reducers: {
    PushCmdType: (state, action) => {
      state.pushCmdType = action.payload;
    },
    SelectedIPAddress: (state, action) => {
      state.selectedIPAddress = action.payload;
    },
    SelectedPort: (state, action) => {
      state.selectedPort = action.payload;
    },
    SelectedMode: (state, action) => {
      state.selectedMode = action.payload;
    },
  },
});

// Action creators are generated for each case reducer function
export const { PushCmdType, SelectedIPAddress, SelectedPort, SelectedMode } =
  userSlice.actions;

export default userSlice.reducer;
