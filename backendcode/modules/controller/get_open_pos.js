const fs = require('fs');
/**
 * 
 * @param {Object} params
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_open_pos(params) {
  
    let open_pos = fs.readFileSync('/home/monit/hfrms/logs/openPosition.log').toString();

    return { status: 200, msg: "success fetch", data: open_pos };
  
}

module.exports = get_open_pos;