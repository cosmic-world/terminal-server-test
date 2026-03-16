import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState, useRef } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import "./App.css";
import { useDispatch, useSelector } from "react-redux";
import {
  PushCmdType,
  SelectedIPAddress,
  SelectedPort,
  SelectedMode,
} from "./action/userSlice";
import {
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  InputLabel,
  Input,
  InputBase,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

function App() {
  const dispatch = useDispatch();
  const { pushCmdType, selectedIPAddress, selectedPort, selectedMode } =
    useSelector((state) => state.myApp);
  const [ipAddress, SetIpAddress] = useState("");
  const [port, SetPort] = useState("");
  const [command, SetCommand] = useState("");
  const [txLog, setTxLog] = useState("");
  const [rxLog, setRxLog] = useState("");
  const [clicked, SetClicked] = useState(false);
  const [cmd_sent, SetCmd_sent] = useState(false);
  const ts_address = ipAddress != "" ? ipAddress : selectedIPAddress;
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function isValidIP(ip) {
    const regex =
      /^(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}$/;

    return regex.test(ip);
  }
  const handleClick = async () => {
    setTxLog((prev) => prev + command + "\n");
    try {
      const res = await fetch("http://localhost:5000/api/send-command", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ip: ts_address,
          port: selectedPort,
          command: command,
          mode: selectedMode,
        }),
      });
      const data = await res.json();
      setRxLog((prev) => prev + data.response + "\n");
    } catch (err) {
      setRxLog((prev) => prev + "Error: " + "\n");
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (cmd_sent && pushCmdType === "continuous") {
        handleClick();
      }
    }, 1000);
    return () => clearInterval(interval); // cleanup
  }, [pushCmdType, cmd_sent]);
  5000;
  return (
    <div className="App d-flex vh-100 vw-100 p-4">
      <div
        className="h-100 me-3 d-flex flex-column align-items-center justify-content-start bg-white border border-dark p-3"
        style={{ width: "30%" }}
      >
        <FormControl className="d-flex align-items-center justify-content-center">
          <FormLabel
            id="demo-row-radio-buttons-group-label"
            style={{ fontSize: "1.3rem", textDecoration: "underline" }}
          >
            Command Transmission Type
          </FormLabel>
          <RadioGroup
            row
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="row-radio-buttons-group"
            value={pushCmdType}
            onChange={(event) => dispatch(PushCmdType(event.target.value))}
          >
            <FormControlLabel
              value="continuous"
              control={<Radio />}
              label="Continuous (Repeated)"
            />
            <FormControlLabel
              value="discrete"
              control={<Radio />}
              label="Send Once"
            />
          </RadioGroup>
        </FormControl>

        <FormControl className="d-flex align-items-center justify-content-center">
          <FormLabel
            id="demo-row-radio-buttons-group-label"
            style={{ fontSize: "1.3rem", textDecoration: "underline" }}
          >
            Command Transmission Mode
          </FormLabel>
          <RadioGroup
            row
            aria-labelledby="demo-row-radio-buttons-group-label"
            name="row-radio-buttons-group"
            value={selectedMode}
            onChange={(event) => dispatch(SelectedMode(event.target.value))}
          >
            <FormControlLabel
              value="socket"
              control={<Radio />}
              label="Socket"
            />
            <FormControlLabel
              value="device"
              control={<Radio />}
              label="Device Control"
            />
          </RadioGroup>
        </FormControl>

        <div className="d-flex align-items-center justify-content-center w-100">
          <label className="fw-bold">Command:</label>
          <TextField
            id="ip_address"
            variant="outlined"
            size="large"
            value={command}
            sx={{
              marginLeft: 1,
              marginRight: 1,
              "& .MuiInputBase-input": {
                fontSize: "20px",
                fontFamily: "Lucida Sans",
                textTransform: "uppercase",
              },
            }}
            onChange={(e) => {
              SetCommand(
                e.target.value !== ""
                  ? e.target.value.toUpperCase()
                  : e.target.value,
              );
            }}
            InputProps={{ inputProps: { autoComplete: "off" } }}
          />
          <Button
            variant="contained"
            endIcon={<SendIcon />}
            style={{ width: 120, marginRight: 5 }}
            onClick={() => {
              pushCmdType == "continuous" ? SetCmd_sent(true) : handleClick();
            }}
            disabled={
              selectedIPAddress == "" ||
              selectedPort == "" ||
              selectedMode == "" ||
              command == ""
            }
          >
            Send
          </Button>
          <Button
            variant="contained"
            color="error"
            style={{ width: 120 }}
            onClick={() => {
              SetCmd_sent(false);
              setTxLog("");
              setRxLog("");
            }}
          >
            Stop
          </Button>
        </div>
        <div
          id="commnad-box"
          className="w-100 h-100 d-flex mt-3 align-items-start justify-content-evenly"
        >
          <div className="w-100 h-100 d-flex flex-column align-items-center justify-content-start">
            <label>TX Command</label>
            <TextField
              id="tx"
              multiline
              fullWidth
              value={txLog}
              sx={{
                height: "100%",
                marginRight: "0.5rem",
                "& .MuiInputBase-root": {
                  height: "100%",
                },
                "& textarea": {
                  height: "100% !important",
                },
              }}
            />
          </div>
          <div className="w-100 h-100 d-flex flex-column align-items-center justify-content-start">
            <label>RX Response</label>
            <TextField
              id="rx"
              multiline
              fullWidth
              value={rxLog}
              sx={{
                height: "100%",
                "& .MuiInputBase-root": {
                  height: "100%",
                },
                "& textarea": {
                  height: "100% !important",
                },
              }}
            />
          </div>
        </div>
      </div>
      <div
        className="h-100 d-flex flex-column align-items-center justify-content-center"
        style={{ border: "1px solid", backgroundColor: "white", width: "70%" }}
      >
        <div
          className="p-3 d-flex align-items-center justify-content-center w-100"
          style={{
            height: "fit-content",
            borderBottom: "1px solid",
            fontFamily: "Lucida Sans",
          }}
        >
          <label className="fw-bold" style={{ fontSize: 20 }}>
            IP Address:
          </label>
          <TextField
            id="ip_address"
            variant="outlined"
            size="large"
            value={ts_address}
            error={!(isValidIP(ipAddress) || ipAddress == "")}
            sx={{
              marginLeft: 2,
              width: 300,
              "& .MuiInputBase-input": {
                fontSize: "20px",
                fontFamily: "Lucida Sans",
              },
            }}
            onChange={(e) => {
              SetIpAddress(e.target.value);
              if (isValidIP(e.target.value) || e.target.value == "") {
                dispatch(SelectedIPAddress(e.target.value));
              }
            }}
            InputProps={{ inputProps: { autoComplete: "off" } }}
            label={"Enter IP Address"}
          />
          <TextField
            id="port"
            variant="outlined"
            size="large"
            value={port != "" ? port : selectedPort}
            sx={{
              marginLeft: 2,
              marginRight: 2,
              width: 200,
              "& .MuiInputBase-input": {
                fontSize: "20px",
                fontFamily: "Lucida Sans",
              },
            }}
            onChange={(e) => {
              SetPort(e.target.value);
              dispatch(SelectedPort(e.target.value));
            }}
            InputProps={{ inputProps: { autoComplete: "off" } }}
            label={"Enter Port No"}
          />
          <Button
            size="small"
            variant="contained"
            color="success"
            style={{ height: 40, width: 120, marginRight: 10 }}
            onClick={() => SetClicked(true)}
            disabled={selectedIPAddress == ""}
          >
            Submit
          </Button>
          <Button
            size="small"
            variant="contained"
            color="secondary"
            style={{ height: 40, width: 120 }}
            onClick={() => {
              dispatch(SelectedIPAddress(""));
              SetIpAddress("");
              SetClicked(false);
            }}
          >
            Reset
          </Button>
        </div>
        <iframe
          src={!clicked ? "/test.html" : `http://${ts_address}/`}
          width="100%"
          title="TS-Test" // Title for accessibility
          className="iframe-style"
          allowFullScreen
        />
      </div>
    </div>
  );
}

export default React.memo(App);
