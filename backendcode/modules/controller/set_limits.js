const globals = require("../../bin/globals");

const { mySqlQueryHandler } = require("../../utils/mysql");

/**
 * 
 * @param {Object} ui_params 
 * @param {String} ui_params.strategy_name strategy name for which to be updated
 * @param {Number} ui_params.margin_limit margin limit for the gien strategy name
 * @param {Number} ui_params.mtm_limit mtm limit for the gien strategy name
 * @param {Number} ui_params.position_limit position limit for the gien strategy name
 * @param {Number} ui_params.costing_limit costing limit for the gien strategy name
 * @param {Number} ui_params.exposure_limit exposure limit for the gien strategy name
 * @returns {Promise<{status: number; msg: string; data: Array;}>} 
 */
async function set_limits(ui_params) {
  const query = `UPDATE hierarchy_app_limits_map 
                  SET 
                    margin_limit= ${ui_params.margin_limit},
                    mtm_limit= ${ui_params.mtm_limit},
                    position_limit= ${ui_params.position_limit},
                    costing_limit= ${ui_params.costing_limit},
                    exposure_limit= ${ui_params.exposure_limit}
                  WHERE 
                    strategy_name = '${ui_params.strategy_name}';`;
  console.log('set_limits query --> ', query);
  const resp = await mySqlQueryHandler('hf_rms', query);
  const rms_data = Array.from(globals.final_rms_data.values());
  return ({ status: 200, msg: 'success', data: rms_data });
}

module.exports = set_limits;
