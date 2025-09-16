const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function access_request(params) {
    //console.log('paramsdata', params.access_request);

    for (const [access_action_id, flag] of Object.entries(params.access_request)) {
        const query = `INSERT INTO user_access_request (user_id, user_access_id, access_action_id) VALUES (${params.user_id}, 1, ${access_action_id})`;
        const resp = await mySqlQueryHandler('hf_rms', query);
    }   
  
    return { status: 200, msg: "Access request submitted successfully", data: params };
}

module.exports = access_request;