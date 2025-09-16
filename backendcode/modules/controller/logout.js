const jwt = require("jsonwebtoken");

const config = require("../../bin/config");
const { mySqlQueryHandler } = require("../../utils/mysql");

async function validate_token(token) {
  return new Promise((resolve, reject) => {
    try {
      jwt.verify(token, config.private_key, function (err, decoded) {
        if (err) {
          console.log("validation err --> ", err);
          resolve({ status: 401, msg: "token expired login again", data: decoded });
        } else {
          //console.log("success logout --> 200");
          resolve({ status: 200, msg: "token valid", data: decoded });
        }
      });
    } catch (error) {
      console.log("token validation throws error --> ", error);
      resolve({ status: 401, msg: "token expired login again", data: {} });
    }
  })
}

/**
 * 
 * @param {String} token jwt token
 * @returns {Promise<{status: number; msg: string; data: String;}>} 
 */
async function logout(token) {
  const token_valid = await validate_token(token);
  console.log("token_valid:",token_valid)
  if (token_valid.status != 200) {
    return {
      status: 400,
      msg: "user logout failed",
      data: token,
    }
  } else {
  	const query = `UPDATE users SET is_logged_in = 'FALSE' WHERE username = '${token_valid.data.username}';`;
  	await mySqlQueryHandler('hf_rms', query);
  	return {
    		status: 200,
    		msg: "user logout success",
    		data: "",
  	}
  }
}

module.exports = logout;
