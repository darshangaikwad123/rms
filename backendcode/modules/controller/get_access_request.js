const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @param {Number} params.user_id
 * @param {Number} params.status
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_access_request(params) {
    let cond = ' WHERE 1';
    if(params.user_id != undefined && params.user_id != '' && params.user_id != null) {
        cond += ' AND u.user_id = '+params.user_id;
    }
    if(params.status != undefined && params.status != '' && params.status != null) {
        cond += ' AND uar.status = '+params.status;
    }
  const query = `SELECT u.user_id, u.username, aam.id AS access_action_id, aam.action, uar.status, IF(uar.status=1,'Approved','Pending') AS status_val, CONCAT(LEFT(uar.created_date,10),' ',RIGHT(uar.created_date,8)) AS request_datetime FROM users u JOIN user_access_request uar ON u.user_id = uar.user_id JOIN access_action_master aam ON uar.access_action_id = aam.id ${cond} ORDER BY u.username ASC, aam.id ASC`; //LIMIT ${params.limit} OFFSET ${params.offset};
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

  return { status: 200, msg: "success fetch", data: resp.result };
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
  */
}

module.exports = get_access_request;