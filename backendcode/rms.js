const express = require('express');
const app = express();
const http = require('http');

const config = require("./bin/config");
const env = config.ENV;
const globals = require("./bin/globals");
const services = require(`./environments/${env}.env`);

const { MysqlDatabase } = require("./utils/mysql")
const modules = require("./modules/routes");

const ret_values = require("./modules/controller/ret_values");
const controller = require("./modules/controller");

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, x-access-token, Authorization',
  );
  res.header(
    'Access-Control-Expose-Headers',
    'Content-Disposition, x-access-token',
  );
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    // console.log("requested api --> ", req.originalUrl)
    next();
  }
});
app.use(express.json({ limit: '10MB' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.end(`welcome to ${config.APP_NAME}`);
});

app.use("/rms", modules);

async function startServer() {
  try {
    app.set('port', config.PORT);
    app.set('hostname', config.HOST);
    const server = http.createServer(app);
    server.listen(app.get('port'), app.get('hostname'));

    //server.timeout = 2000;
    console.log(`listening on: ${config.PORT}, ${config.HOST}`);
    await MysqlDatabase(services('mysqlDatabases'));
    console.log('databases loaded');
    // await controller.load_db_connections();
    globals.ret_values = new ret_values();
    //await controller.fin_rms_data();
    // for creating local data only // await controller.update_rms_insert();
  } catch (error) {
    console.log('FATAL: server failed to start');
    console.log(error);
  }
}

process.on('uncaughtException', function (err) {
  console.log("uncaughtException", err);
});

const rms = startServer();

module.exports = rms;

// start command // pm2 start rms.js --name rms_test_1 --namespace rms_test_1 --log-date-format 'YYYY-MM-DD HH:mm:ss.SSS'