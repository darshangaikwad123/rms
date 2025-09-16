/**
 * @description:- check1 for stop trading, check2 for squareoff, check3 for kill app
 */
export const formulaMap = new Map();
formulaMap.set("Margin", {
  check1: "Math.min(1.2*limit,limit+100000000)",
  check2: "Math.min(1.35*limit,limit+100000000)",
  check3: "Math.min(1.5*limit,limit+100000000)",
});
formulaMap.set("Mtm", {
  check1: "1.2*limit",
  check2: "1.35*limit",
  check3: "1.5*limit",
});
formulaMap.set("Costing", {
  check1: "1.2*limit",
  check2: "1.35*limit",
  check3: "1.5*limit",
});
formulaMap.set("Exposure", {
  check1: "1.2*limit",
  check2: "1.35*limit",
  check3: "1.5*limit",
});
formulaMap.set("Position", {
  check1: "1.2*limit",
  check2: "1.35*limit",
  check3: "1.5*limit",
});

export const defaultWidthMap = new Map();
defaultWidthMap.set("total_margin", 150);
defaultWidthMap.set("strategy_name", 150);
defaultWidthMap.set("platform_status", 150);
defaultWidthMap.set("daily_net_quantity", 150);
defaultWidthMap.set("daily_mtm_ltp", 150);
defaultWidthMap.set("max_margin", 150);
defaultWidthMap.set("sumofcosting", 150);
defaultWidthMap.set("total_exposure", 150);
defaultWidthMap.set("position", 150);
defaultWidthMap.set("KILL_APP", 150);
defaultWidthMap.set("DEACTIVATE", 150);
defaultWidthMap.set("LIQUIDATE", 150);
defaultWidthMap.set("SQUAREOFF", 150);
defaultWidthMap.set("RISK_REDUCTION", 150);
defaultWidthMap.set("START_APP", 150);
defaultWidthMap.set("user_name", 150);
defaultWidthMap.set("tap_ip", 150);
defaultWidthMap.set("nnf", 150);
defaultWidthMap.set("ctcl", 150);
defaultWidthMap.set("connect_status", 150);
defaultWidthMap.set("mtm_limit", 150);
defaultWidthMap.set("margin_limit", 150);
defaultWidthMap.set("position_limit", 150);
defaultWidthMap.set("costing_limit", 150);
defaultWidthMap.set("exposure_limit", 150);
defaultWidthMap.set("SET", 150);
defaultWidthMap.set("action_source", 150);
defaultWidthMap.set("client_ip", 150);
defaultWidthMap.set("id", 30);
defaultWidthMap.set("log_level", 150);
defaultWidthMap.set("message_type", 150);
defaultWidthMap.set("time", 150);
defaultWidthMap.set("log_message", 1000);

export const colorScheme = {
  KILL_APP: "#ffa8a3",
  DEACTIVATE: "#fbf9b3",
  SET: "#267abe",
  LIQUIDATE: "#90c5f5",
  SQUAREOFF: "#ffbd7b",
  RISK_REDUCTION: "#e5a9ff",
  START_APP: "#B0D9B1",
};

export const colorSchemeNew = {
  SQUAREOFF_START: "#F5CBA7",
  SQUAREOFF_STOP: "#EB984E",
  RISK_REDUCTION: "#e5a9ff",
  LIQUIDATE: "#90c5f5",
  STOP_TRADING: "#fbf9b3",
  START: "#B0D9B1",
  START_ALL: "#78b378",
  STOP: "#ffa8a3",
  STOP_ALL: "#e07167"
};

export const modes = {
  SQUAREOFF: 4,
  RISK_REDUCTION: 5,
  LIQUIDATE: 3,
  STOP_TRADING: 2,
  START_APP: 1,
  KILL_APP: 0
};

export const urls = {
  SQUAREOFF: 'squareoff',
  RISK_REDUCTION: 'riskReduction',
  LIQUIDATE: 'liquidate',
  STOP_TRADING: 'stopTrading',
  START_APP: 'killApp',
  KILL_APP: 'killApp'
};


export const positionWidthMap = {
  id: 30,
  segment: 100,
  instrument_name: 120,
  symbol: 120,
  expiry_date: 120,
  option_type: 80,
  strike_price: 80,
  price: 80,
  qty: 80,
  disclosed_qty: 80,
  trigger_price: 80,
  buy_sell: 100,
  order_type: 80,
  pro_cli: 80,
  client_id: 100,
  p_type: 100,
  validity: 80,
  validity_date: 100,
  participant_code: 120,
  mrkt_protection: 80,
  ltp: 80,
  slbm_trans_type: 80,
};
export const getPositionWidthMap = new Map(Object.entries(positionWidthMap));
