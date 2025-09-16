const { mySqlQueryHandler } = require("../../utils/mysql");

/**
 * 
 * @param {Object} log_params
 * @param {String} log_params.user_id
 * * @param {String} log_params.action 
 * @param {String} log_params.action_source
 * * @param {String} log_params.type
 * @param {String} log_params.message
 * @param {String} log_params.response
 * @param {String} client_ip client ip
 * @returns {Promise<{status: number;msg: string;data: any;}>} 
 */
async function set_logs(log_params, client_ip) {
  //console.log(`requested set logs from client_ip: ${client_ip} with data --> ${JSON.stringify(log_params)}`);
  const query = `INSERT INTO 
                  logs (user_id, action, client_ip, type, action_source, message, response) 
                  VALUES ('${log_params.user_id}', '${log_params.action}', '${client_ip}', '${log_params.type}', '${log_params.action_source}', '${log_params.message}', '${log_params.response}');`;
  //console.log("set log to db query ----------------------------> ", query);
  const resp = await mySqlQueryHandler('hf_rms', query);
  return { status: 200, msg: "succcess log fetch", data: "" }; // resp.result };
}

module.exports = set_logs;
