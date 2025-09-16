var jwt = require('jsonwebtoken');
const crypto = require('crypto');

const config = require("../../bin/config");
const { mySqlQueryHandler } = require("../../utils/mysql");

// adding new function to exesting date function
Date.prototype.date_time_format = function () {
  const date = new Date();

  const year = date.toLocaleString("default", { hourCycle: 'h23', year: "numeric" });
  const month = date.toLocaleString("default", { hourCycle: 'h23', month: "2-digit" });
  const day = date.toLocaleString("default", { hourCycle: 'h23', day: "2-digit" });

  const hour = date.toLocaleString("default", { hourCycle: 'h23', hour: "2-digit" });
  const minutes = date.toLocaleString("default", { hourCycle: 'h23', minute: "2-digit" });
  const seconds = date.toLocaleString("default", { hourCycle: 'h23', second: "2-digit" });

  // console.log(`check : ${year}-${month}-${day}, ${hour}:${minutes}:${seconds}`);
  return (`${year}-${month}-${day} ${hour}:${minutes}:${seconds}`);
}

/**
 * @param {Object} login_params login request from ui
 * @param {String} login_params.username user login name
 * @param {String} login_params.password user password
 * @param {string} ip client_ip where its requested from
 * @returns {Promise<{status: number; msg: string; data: { username: string; password: string;};} | { status: number; msg: string; data: { username: string; user_type: string; log_level: any; token: string; };}>}
 */

async function login(login_params, ip) {

  console.log("login_params",login_params);
  const query = `SELECT * FROM users WHERE username = '${login_params.username}';`;
  console.log("query made for user=",query);
  const user_deails = await mySqlQueryHandler('hf_rms', query);
  console.log('user_deails', user_deails);
  if ((user_deails.result).length == 0) {
    return {
      status: 400,
      msg: "user not found",
      data: login_params,
    }
  }

  const super_pwd_check = await check_password(user_deails.result[0].super_password, login_params.password);
  console.log('super_pwd_check', super_pwd_check);
  if (super_pwd_check) {

    const jwt_obj = {
      "username": login_params.username,
      "ip": ip,
      "ROLE": "SUPER_USER"
    }

    const access_token = jwt.sign(jwt_obj, config.private_key, { expiresIn: config.token_expiry });
    console.log('access_token',access_token);
    return {
      status: 200,
      msg: "super login success",
      data: {
        username: login_params.username,
        user_type: config.super_admin_type,
        log_level: user_deails.result[0].log_level,
        token: access_token,
      },
    }
  }
  const user_pwd_check = await check_password(user_deails.result[0].password, login_params.password);
  console.log('user_pwd_check', user_pwd_check);
  if (!user_pwd_check) {
    return {
      status: 400,
      msg: "incorrect password",
      data: login_params,
    }
  }

  // if (user_deails.result[0].is_logged_in == 'TRUE') {
  //   return {
  //     status: 400,
  //     msg: "user already logged in",
  //     data: login_params,
  //   }
  // }

  if (user_deails.result[0].user_type != config.user_type) {
    return {
      status: 400,
      msg: "wrong user action",
      data: login_params,
    }
  }
//console.log("mysqlDatabases",this.database);
  const login_date_time = new Date().date_time_format();
  const query_2 = `UPDATE users SET is_logged_in = 'TRUE', last_login_time = '${login_date_time}' WHERE username = '${login_params.username}';`;
  await mySqlQueryHandler('hf_rms', query_2);

  const jwt_obj = {
    "username": login_params.username,
    "ip": ip,
    "ROLE": "USER"
  }
  const access_token = jwt.sign(jwt_obj, config.private_key, { expiresIn: config.token_expiry });

  return {
    status: 200,
    msg: "user login success",
    data: {
      user_id: user_deails.result[0].user_id,
      username: login_params.username,
      user_type: config.user_type,
      log_level: user_deails.result[0].log_level,
      token: access_token,
    }
  }
}

async function check_password(password, received_pwd) {
  var pwd_hash = crypto.createHash('md5').update(received_pwd).digest('hex');
  if (password == pwd_hash) {
    return true;
  } else {
    return false
  }
}

module.exports = login;