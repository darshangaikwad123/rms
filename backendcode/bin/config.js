/**
 * @description:- check1 for stop_trading, check2 for squareoff, check3 for kill_app
 */

const formulaMap = new Map();

formulaMap.set("margin", {
  riskReduction: "Math.min(0.95*limit,limit+100000000)",
  squareOff: "Math.min(1*limit,limit+100000000)",
  liquidate: "Math.min(1.1*limit,limit+100000000)",
  stopTrading: "Math.min(1.2*limit,limit+100000000)",
  killApp: "Math.min(1.35*limit,limit+100000000)",
});
// var condition = x + " >= limit * 0.95 && " + x + " <= limit * 1.11";

formulaMap.set("mtm", {
  riskReduction: "0.95*limit",
  squareOff: "1*limit",
  liquidate: "1.1*limit",
  stopTrading: "1.2*limit",
  killApp: "1.35*limit",
});

// CONDITION NOT checking currently // no action will be taken
formulaMap.set("costing", {
  riskReduction: "0.95*limit",
  squareOff: "1*limit",
  liquidate: "1.1*limit",
  stopTrading: "1.2*limit",
  killApp: "1.35*limit",
});

formulaMap.set("exposure", {
  riskReduction: "0.95*limit",
  squareOff: "1*limit",
  liquidate: "1.1*limit",
  stopTrading: "1.2*limit",
  killApp: "1.35*limit",
});

formulaMap.set("position", {
  riskReduction: "0.95*limit",
  squareOff: "1*limit",
  liquidate: "1.1*limit",
  stopTrading: "1.2*limit",
  killApp: "1.35*limit",
});

module.exports = {
  APP_NAME: "RMS",
  ENV: "prod", // ("local" | "prod")
  HOST: "192.168.111.8", //"0.0.0.0",
  PORT: 1024,

  refresh_interval: 5000, // 1000ms = 1sec

  // user login type
  user_type: 'HF_RMS_ADMIN',
  super_admin_type: 'SUPER_ADMIN',

  private_key: "#noPeeking",
  token_expiry: "12h", // 12 hours,

  // resolve_strategy_action_on_mode: [
  //   [false, false, false, false],
  //   [true, false, false, false],
  //   [true, false, false, false],
  //   [true, false, false, false]
  // ], // use as matrix index -> resolve_strategy_action_on_mode[current_mode][requested_mode];
  resolve_strategy_action_on_mode: [
    [false, false, false, false, false, false],
    [true, false, true, true, true, true],
    [true, false, false, false, false, false],
    [true, false, true, false, false, false],
    [true, false, true, true, false, false],
    [true, false, true, true, true, false]
  ], // use as matrix index -> resolve_strategy_action_on_mode[current_mode][requested_mode];
  limits_breach_formula: formulaMap,
  keys_to_total: ["daily_mtm_ltp", "sumofcosting"], // ["position", "daily_mtm_ltp", "total_margin", "total_exposure", "sumofcosting", "daily_net_quantity", "max_margin", "platform_status", "connect_status"]
  exchange_segment: {
    CM: 'NSE_CM',
    FNO: 'NSE_FNO',
    CDS: 'NSE_CDS',
  },
  command_keys: [
    "inactive",
    "active",
    "stop_trading_thrift_cmd",
    "liquidate_thrift_cmd",
    "squareoff_thrift_cmd",
    "risk_reduction_thrift_cmd",
  ], // db column name
  platform_status_header: [
    "Inactive",
    "Active",
    "Stop Trading",
    "Liquidate",
    "Squareoff",
    "Risk reduction",
  ], // ui display name
}

/*
 truth table original old

 0 = inactive
 1 = active
 2 = stop trading 
 3 = risk reduction
 F = false - no action
 T = true - take action

   0 1 2 3 --> requested mode (cannot ask for mode = 1 currently)
 0 F F F F
 1 T F T T
 2 T F F F
 3 T F T F
 ^-- current platform status
*/

/*
-------------------------------------------------------------------------
 Truth Table NEW 
-------------------------------------------------------------------------
 0 = inactive | kill app // command present
 1 = active // no action
 2 = stop trading // thrift command // but for not all engines
 3 = liquidate // no command
 4 = squareoff // no command
 5 = risk reduction // thrift command // but not for all engines
 ------------------------------------------------------------------------
 F = false - no action
 T = true - take action
-------------------------------------------------------------------------
   0 1 2 3 4 5 --> requested mode (cannot ask for mode = 1 currently)
 0 F F F F F F
 1 T F T T T T
 2 T F F F F F
 3 T F T F F F
 4 T F T T F F
 5 T F T T T F
 ^-- current platform status
-------------------------------------------------------------------------
 [
   [false, false, false, false, false, false],
   [true, false, true, true, true, true],
   [true, false, false, false, false, false],
   [true, false, true, false, false, false],
   [true, false, true, true, false, false],
   [true, false, true, true, true, false]
 ]
-------------------------------------------------------------------------
*/
