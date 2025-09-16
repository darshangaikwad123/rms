const config = require("../../bin/config");
const globals = require("../../bin/globals");
const { mySqlQueryHandler } = require("../../utils/mysql");
const set_logs = require("./set_logs");

async function set_log_mode(log_params, client_ip) {
  const data_obj = {};
  remote_ip = client_ip;
  if (log_params.username == globals.user_obj.username) {
    console.log(`BE_log_mode change from ${globals.user_obj.log_level} to ${log_params.log_level}`);
    globals.user_obj.log_level = log_params.log_level;
    data_obj.client_ip
  } else {
    const query = `UPDATE users SET log_level = ${log_params.log_level}`;
    await mySqlQueryHandler('hf_rms', query);
  }
  await set_logs(data_obj, remote_ip);
  return {
    status: 200,
    msg: "user mode updated",
    data: "",
  }

}

module.exports = set_log_mode;
