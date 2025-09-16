const globals = require('../../bin/globals');

const { mySqlQueryHandler } = require('../../utils/mysql');

async function get_limits() {
  const query = `SELECT * FROM hierarchy_app_limits_map;`;
  const resp = await mySqlQueryHandler('hf_rms', query);
  if (resp.result.length > 0) {
    await globals.ret_values.set_rms_limits_list(resp.result);
    // console.log("done data load", JSON.stringify(await globals.ret_values.get_rms_limits_list()));
  } else {
    console.log(`[XXX] ERROR no data in limits query: ${query}, data: ${JSON.stringify(resp.result)}`);
  }
  return globals.ret_values.get_rms_limits_list();
}

module.exports = get_limits;
