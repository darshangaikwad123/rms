const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @param {Number} params.limit
 * @param {Number} params.offset
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function killapp(params) {
    console.log("killparams", params);


    /*
  const query = `SELECT server, process FROM server_process ORDER BY server ASC`; //LIMIT ${log_params.limit} OFFSET ${log_params.offset};
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

  return { status: 200, msg: "succcess fetch", data: resp.result };
  */
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
    */
}

module.exports = get_server_process;
