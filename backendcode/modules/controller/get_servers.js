const { mySqlQueryHandler } = require("../../utils/mysql");
/**
 * 
 * @param {Object} params
 * @returns {Promise<{status: number;msg: string;data: any;}>}
 */
async function get_servers(params) {
  const query = `SELECT * FROM servers WHERE 1 ORDER BY name ASC`;
  const resp = await mySqlQueryHandler('hf_rms', query);
  // console.log(`get_logs resp ---> ${JSON.stringify(resp)}`);
  // console.log(`get_logs resp result ---> ${JSON.stringify(resp.result)}`);

    let servers = {}; 

    //console.log('commanddata',resp.result);
    resp.result.forEach(elem => {
        //let server = {};
        servers[elem.id] = {"server_name": elem.name, "server_ip": elem.ip, "exchange": elem.exchange, "server_type": elem.type, "server_user": elem.user, "ssh_key": elem.ssh_key, "conn": {"host": elem.ip, "username": elem.user, "privateKey": elem.ssh_key}};
        //servers.push(server);
    });
    return { status: 200, msg: "succcess fetch", data: servers };
  /*
  if (resp.result.length > 0) {
    return { status: 200, msg: "succcess fetch", data: resp.result };
  } else {
    return { status: 200, msg: "succcess fetch", data: [] };
  }
    */
}

module.exports = get_servers;