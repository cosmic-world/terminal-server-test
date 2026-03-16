const express = require("express");
const net = require("net");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

app.post("/api/send-command", async (req, res) => {
  const { ip, port, command, mode } = req.body;
  console.log("server", ip, port, command, mode);

  try {
    if (mode === "socket") {
      const client = new net.Socket();

      client.connect(port, ip, () => {
        console.log("Connected to MOXA");
        client.write(command + "\r\n");
      });

      client.on("data", (data) => {
        console.log("Response:", data.toString());
        res.json({
          response: data.toString(),
        });
        client.destroy();
      });

      client.on("error", (err) => {
        console.log("Connection error:", err.message);
        res.status(500).json({
          status: "error",
          response: "MOXA not reachable",
        });
      });

      client.setTimeout(3000);

      client.on("timeout", () => {
        console.log("Connection timeout");
        client.destroy();
        res.status(500).json({
          status: "error",
          response: "MOXA connection timeout",
        });
      });
    } else if (mode === "device") {
      // Example HTTP device control request
      const response = await axios.get(`http://${ip}/goform/device_control`, {
        params: {
          cmd: command,
        },
        timeout: 3000   // important to avoid hanging
      });
      console.log("response", response);

      res.json({
        status: "connected",
        response: response.data
      });
    } else {
      res.status(400).json({
        error: "Invalid mode",
      });
    }
  } catch (err) {
        // Network / timeout / device unreachable
    if (err.code === "ECONNREFUSED" || err.code === "ETIMEDOUT") {
      return res.status(500).json({
        status: "error",
        response: "MOXA HTTP interface not reachable"
      });
    }

    // Device returned HTTP error
    if (err.response) {
      return res.status(err.response.status).json({
        status: "error",
        response: "MOXA returned error response"
      });
    }
    res.status(500).json({
      error: err.message,
    });
  }
});
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`MOXA bridge server running on port ${PORT}`);
});

app.get("/", (req, res) => {
  res.send("Server is running");
});
