const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} log_params
 * @param {Number} log_params.limit
 * @param {Number} log_params.offset
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_logs(log_params) {
  const query = `SELECT l.*, CONCAT(LEFT(l.timestamp, 10),' ',RIGHT(l.timestamp, 8)) AS logtime, u.username, (SELECT COUNT(*) FROM logs) AS total_row_count FROM logs l JOIN users u ON l.user_id = u.user_id ORDER BY l.id DESC LIMIT ${log_params.limit} OFFSET ${log_params.offset};`;
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess log fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess log fetch", data: [] };
  }
}

module.exports = get_logs;
