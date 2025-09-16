const mysql = require('mysql');
const config = require("../bin/config");
const env = config.ENV;
const services = require(`../environments/${env}.env`);
const sqlConnectedDbs = {};
let shutdownRegistered = false;

function registerCloseEvents() {
  if (shutdownRegistered) return;
  shutdownRegistered = true;

  const shutdown = () => {
    console.log('Application terminating, closing SQL connections...');
    const closePromises = Object.entries(sqlConnectedDbs).map(([dbName, conn]) => {
      return new Promise((resolve) => {
        conn.end((err) => {
          if (err) {
            console.error(`Error closing connection for ${dbName}:`, err);
          } else {
            console.log(`Closed connection for ${dbName}`);
          }
          resolve();
        });
      });
    });

    Promise.all(closePromises).then(() => {
      console.log("All connections closed. Exiting now.");
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

function connect(config) {
  return new Promise((resolve, reject) => {
    if (sqlConnectedDbs[config.name]) {
      console.log("Connection already present:", config.name);
      return resolve('Done');
    }

    const conn = mysql.createConnection({
      host: config.host,
      user: config.user,
      password: config.password,
      database: config.database,
      port: config.port,
    });

    console.log(`Connecting to database: ${config.name} (${config.host}:${config.port})`);

    conn.connect((err) => {
      if (err) {
        console.error("Connection failed:", config.name, err);
        return reject(err);
      }

      console.log("Connection successful:", config.name);
      sqlConnectedDbs[config.name] = conn;
      registerCloseEvents();
      resolve('Done');
    });
  });
}

async function MysqlDatabase(configs) {
  for (const config of configs) {
    await connect(config);
  }
  return 'Connected to all databases.';
}

async function mySqlQueryHandler(dbName, query) {
  console.log(Object.keys(sqlConnectedDbs).length);
  let conn = sqlConnectedDbs[dbName];
  if (!conn) {
    console.log(`Database connection not found: ${dbName}`," retyring");
    await MysqlDatabase(services('mysqlDatabases'));
    if(!sqlConnectedDbs[dbName])
    {
      throw new Error(`Database connection not found: ${dbName}`);
    }
    console.log("db connection retry sucessfull");
    conn=sqlConnectedDbs[dbName];
  }

  return new Promise((resolve) => {
    conn.query(query, (err, result, fields) => {
      console.log("running query=",query);
      console.log("query result=",result);
      if (err) {
        return resolve({ err, err_code: err.code });
      }
      resolve({ result, fields });
    });
  });
}

async function load_app_dbs(engine_db_configs) {
  await MysqlDatabase(engine_db_configs);
  console.log("Apps loaded, connections:", Object.keys(sqlConnectedDbs));
}

module.exports = { MysqlDatabase, sqlConnectedDbs, mySqlQueryHandler, load_app_dbs };
