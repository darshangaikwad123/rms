const express = require('express');
const router = express.Router();
const fs = require('fs');

const multer = require('multer');
const archiver = require('archiver');

const config = require("../../bin/config");
const globals = require("../../bin/globals");

const set_limits = require("../controller/set_limits");
const resolve_strategy_action = require("../controller/kill_app");
const login = require("../controller/login");
const logout = require("../controller/logout");
const set_logs = require("../controller/set_logs");
const get_logs = require("../controller/get_logs");
const set_log_mode = require("../controller/set_log_mode");
const postionsData = require("../controller/get_posiitons");
const get_server_process = require("../controller/get_server_process");
const event_action = require("../controller/event_action");
const get_commands = require('../controller/get_commands');
const access_request = require('../controller/access_request');
const get_access_request = require('../controller/get_access_request');
const process_entry = require('../controller/process_entry');
const get_open_pos = require('../controller/get_open_pos');

router.post("/login", async (req, res) => {
  console.time("login");
  console.log(`attempted login from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const login_status = await login(req.body, req.socket.remoteAddress);
  console.log(`LOGIN RESP on attempt from ${req.socket.remoteAddress} --> ${JSON.stringify(login_status)}`);
  console.timeEnd("login");
  res.status(200).send(login_status);
});

router.post("/logout", async (req, res) => {
  console.time("logout");
  //console.log('token ', req.headers.authorization);
  console.log(`requested logout from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}, token: ${req.headers.authorization}`);
  const logout_status = await logout(req.headers.authorization.split(" ")[1]);
  console.log(`logout RESP on attempt from  ${req.socket.remoteAddress} --> ${JSON.stringify(logout_status)}`);
  console.timeEnd("logout");
  res.status(200).send(logout_status);
});

router.post("/getRMSData", async (req, res) => {
  // console.time("loadRMSData");
  const tmp_map = await globals.ret_values.get_ui_data();
  const data = {
    status: 200,
    msg: 'rms data',
    data: tmp_map,
  };
  //console.log('-----> ', data);
  // console.timeEnd("loadRMSData");
  res.status(data.status).send(data);
});

router.post("/setLimits", async (req, res) => {
  console.time("setLimits");
  //console.log(`requested setLimits strategy --> ${JSON.stringify(req.body)}`);
  const updated_limits = await set_limits(req.body);
  console.timeEnd("setLimits");
  res.status(updated_limits.status).send(updated_limits);
});

router.post("/killApp", async (req, res) => {
  console.time("killApp");
  //console.log(`requested resolve_strategy_action from ${req.socket.remoteAddress} strategy --> ${JSON.stringify(req.body)}`);
  const resolve_engine_action_resp = await resolve_strategy_action(req.body);
  //console.log(`KILL RESP for ${req.socket.remoteAddress} --> ${JSON.stringify(resolve_engine_action_resp)}`);
  console.timeEnd("killApp");
  res.status(200).send(resolve_engine_action_resp);
});

router.post("/stopTrading", async (req, res) => {
  console.time("stopTrading");
  //console.log(`requested resolve_strategy_action from ${req.socket.remoteAddress} strategy --> ${JSON.stringify(req.body)}`);
  const resolve_engine_action_resp = await resolve_strategy_action(req.body);
  //console.log(`stopTrading RESP for ${req.socket.remoteAddress} --> ${JSON.stringify(resolve_engine_action_resp)}`);
  console.timeEnd("stopTrading");
  res.status(200).send(resolve_engine_action_resp);
});

router.post("/riskReduction", async (req, res) => {
  console.time("riskReduction");
  //console.log(`requested resolve_strategy_action from ${req.socket.remoteAddress} strategy --> ${JSON.stringify(req.body)}`);
  const resolve_engine_action_resp = await resolve_strategy_action(req.body);
  //console.log(`riskReduction RESP for ${req.socket.remoteAddress} --> ${JSON.stringify(resolve_engine_action_resp)}`);
  console.timeEnd("riskReduction");
  res.status(200).send(resolve_engine_action_resp);
});

router.post("/setLogs", async (req, res) => {
  // console.time("setLogs");
  // console.log(`requested set_logs from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const set_logs_status = await set_logs(req.body, req.socket.remoteAddress);
  // console.log(`resp set_logs from  ${req.socket.remoteAddress} --> ${JSON.stringify(set_logs_status)}`);
  // console.timeEnd("setLogs");
  res.status(200).send(set_logs_status);
});

router.post("/getLogs", async (req, res) => {
  // console.time("getLogs");
  // console.log(`requested get_logs from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  // const get_logs_status = await get_logs(req.body, req.socket.remoteAddress);
  // console.log(`resp get_logs from  ${req.socket.remoteAddress}`); //  --> ${JSON.stringify(get_logs_status)}`);
  // console.timeEnd("getLogs");
  res.status(200).send(get_logs_status);
});

router.post("/getLogSize", async (req, res) => {
  console.time("getLogSize");
  //console.log(`requested get_logs from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  // const get_logs_status = await get_logs(req.body, req.socket.remoteAddress);
  //console.log(`resp get_logs from  ${req.socket.remoteAddress} --> ${JSON.stringify(get_logs_status)}`);
  console.timeEnd("getLogSize");
  res.status(200).send(get_logs_status);
});

// user_obj
router.post("/setLogMode", async (req, res) => {
  console.time("setLogMode");
  //console.log(`requested setLogMode from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const set_log_mode_status = await set_log_mode(req.body, req.socket.remoteAddress);
  //console.log(`resp setLogMode from  ${req.socket.remoteAddress} --> ${JSON.stringify(set_log_mode_status)}`);
  console.timeEnd("setLogMode");
  res.status(200).send(set_log_mode_status);
});

router.get("/getPlatformStatusHeader", async (req, res) => {
  console.time("getPlatformStatusHeader");
  //console.log(`requested getPlatformStatusHeader from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const getPlatformStatusHeader = config.platform_status_header;
  //console.log(`resp getPlatformStatusHeader from  ${req.socket.remoteAddress} --> ${getPlatformStatusHeader}`);
  console.timeEnd("getPlatformStatusHeader");
  res.status(200).send(getPlatformStatusHeader);
});

router.get("/getLimitFormulas", async (req, res) => {
  console.time("getLimitFormulas");
  //console.log(`requested getLimitFormulas from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const getLimitFormulas = Object.fromEntries(config.limits_breach_formula);
  //console.log(`resp getLimitFormulas from  ${req.socket.remoteAddress} --> ${getLimitFormulas}`);
  console.timeEnd("getLimitFormulas");
  res.status(200).send(getLimitFormulas);
});

router.get("/getBreachAction", async (req, res) => {
  console.time("getBreachAction");
  //console.log(`requested getBreachAction from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const getBreachAction = config.resolve_strategy_action_on_mode;
  //console.log(`resp getBreachAction from  ${req.socket.remoteAddress} --> ${getBreachAction}`);
  console.timeEnd("getBreachAction");
  res.status(200).send(getBreachAction);
});

router.post("/generate-positions-multi-files", async (req, res) => {
  // console.time("getPositions");
  console.time("generate-positionsall");
  //console.log(`requested getPositions from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const position_path_data = await postionsData(req.body.strategy_names);
  //console.log(`responce  getPositions from  ${req.socket.remoteAddress} --> ${JSON.stringify(position_path_data)}`);
  const all_file_path_list = [];
  for (let i = 0; i < position_path_data.length; i++) {
    const path_data = position_path_data[i];
    if (path_data.value.status == 200) {
      let path_tmp = path_data.value.data;
      let tmp_file_path = path_tmp.replace(/\s+/g, "");
      all_file_path_list.push(tmp_file_path);
    }

  }
  //console.log("path list -----> ", all_file_path_list);
  res.setHeader('Content-Type', 'multipart/x-mixed-replace; boundary=--boundary');
  const resp_tmp = [];

  function sendFile(index) {
    if (index >= all_file_path_list.length) {
      // All files have been sent
      res.end();
      console.timeEnd("generate-positionsall");
      return;
    }

    // Read the file
    const fileStream = fs.createReadStream(all_file_path_list[index]);

    // Send the file with a boundary marker
    res.write(`--boundary\r\n`);
    res.write(`Content-Type: text/plain\r\n\r\n`);
    fileStream.pipe(res, { end: false });

    // When the file stream ends, send the next file
    fileStream.on('end', () => {
      sendFile(index + 1);
    });
  }
  sendFile(0);
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/home/jayanth/hf_rms_v0.3/upload_files');
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage: storage });


router.post("/generate-positions", async (req, res) => {
  // console.time("getPositions");
  // console.time("generate-positionsall");
  //console.log(`requested getPositions from ${req.socket.remoteAddress} details --> ${JSON.stringify(req.body)}`);
  const position_path_data = await postionsData(req.body.strategy_names);
  //console.log(`responce  getPositions from  ${req.socket.remoteAddress} --> ${JSON.stringify(position_path_data)}`);
  const all_file_path_list = [];
  for (let i = 0; i < position_path_data.length; i++) {
    const path_data = position_path_data[i];
    if (path_data.value.status == 200) {
      let path_tmp = path_data.value.data;
      let tmp_file_path = path_tmp.replace(/\s+/g, "");
      all_file_path_list.push(tmp_file_path);
    }
  }

  if (!all_file_path_list || all_file_path_list.length === 0) {
    //console.log("failes ----> ", all_file_path_list);
    return res.status(400).json({ error: 'No files were uploaded.' });
  }

  const zip_path = `/home/jayanth/hf_rms_v0.3/upload_files/${new Date().getTime()}.zip`;
  //console.log("here ---> ", zip_path);
  const output = fs.createWriteStream(zip_path);
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', () => {
    console.log(archive.pointer() + ' total bytes');
    console.log('archiver has been finalized and the output file descriptor has closed.');
  });

  archive.on('error', (err) => {
    console.log("archive error ---->", err);
    throw err;
  });

  archive.pipe(output);

  //console.log("-----> ", all_file_path_list);
  all_file_path_list.forEach((file) => {
    //console.log("running each file --- ", file);
    archive.append(fs.createReadStream(file), { name: file });
  });

  archive.finalize();

  // // Send the zip file as a response
  // res.download(zip_path, 'files.zip', (err) => {
  //   if (err) {
  //     console.error('Error sending the file:', err);
  //     res.status(500).json({ error: 'Failed to send the zip file.' });
  //   } else {
  //     console.log("sending files");
  //     // Clean up the uploaded files and the zip file
  //     all_file_path_list.forEach((file) => {
  //       // console.log("file path ----> ", path);
  //       fs.unlinkSync(file);
  //     });
  //     fs.unlinkSync(zip_path);
  //   }
  // });
  const fileStream = fs.createReadStream(zip_path);


  const readStream = fs.createReadStream(zip_path);
  readStream.pipe(res);
  fileStream.on('end', () => {
    res.end();
  });
});

router.post("/getServerProcess", async (req, res) => {//console.log(req);
  const server_process = await get_server_process(req.body, req.socket.remoteAddress);
  res.status(200).send(server_process);
});

router.post("/eventAction", async (req, res) => {//console.log(req);
  const resp = await event_action(req.body);
  res.status(200).send(resp);
});

router.post("/getCommands", async (req, res) => {
  const resp = await get_commands(req.body);
  res.status(200).send(resp);
});

router.post("/accessRequest", async (req, res) => {
  const resp = await access_request(req.body);
  res.status(200).send(resp);
});

router.post("/getAccessRequest", async (req, res) => {
  const resp = await get_access_request(req.body);
  res.status(200).send(resp);
});

router.post("/processEntry", async (req, res) => {
  const resp = await process_entry(req.body);
  res.status(200).send(resp);
});

router.post("/getOpenPos", async (req, res) => {
  const resp = await get_open_pos(req.body);
  res.status(200).send(resp);
});

module.exports = router;
