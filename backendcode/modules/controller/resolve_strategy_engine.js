const config = require("../../bin/config");
const formulaMap = config.limits_breach_formula;

const resolve_strategy_action = require("./kill_app");

async function setStrategyLimitMap(element) {
  let strategyLimitMap = new Map();
  let platformStatus = element.limits.platform_status;

  let riskReduction_result = await evaluateLimitCondition("riskReduction", element, platformStatus);
  let squareOff_result = await evaluateLimitCondition("squareOff", element, platformStatus);
  let liquidate_result = await evaluateLimitCondition("liquidate", element, platformStatus);
  let stopTrading_result = await evaluateLimitCondition("stopTrading", element, platformStatus);
  let killApp_result = await evaluateLimitCondition("killApp", element, platformStatus);

  strategyLimitMap.set(element.limits.strategy_name, {
    riskReduction: riskReduction_result,
    squareOff: squareOff_result,
    liquidate: liquidate_result,
    stopTrading: stopTrading_result,
    killApp: killApp_result,
    platformStatus: platformStatus,
  });
}

function getLimitDetails(choice, row) {
  let result = [];
  switch (choice) {
    case 0:
      result = ["margin", row.used.total_margin, row.limits.margin_limit];
      break;
    case 1:
      result = ["mtm", row.used.daily_mtm_ltp, row.limits.mtm_limit];
      break;
    case 2:
      result = ["costing", row.used.sumofcosting, row.limits.costing_limit];
      break;
    case 3:
      result = ["exposure", row.used.total_exposure, row.limits.exposure_limit];
      break;
    case 4:
      result = ["positions", row.used.position, row.limits.position_limit];
      break;
    default:
      result = ["", 0, 0];
      break;
  }
  return result;
}

async function evaluateLimitCondition(type, row, mode) {
  let marginCheck = evaluate("margin", type, row.limits.margin_limit, Math.abs(row.used.total_margin));
  let mtmCheck = false;
  if (row.used.daily_mtm_ltp < 0) {
    mtmCheck = evaluate("mtm", type, row.limits.mtm_limit, Math.abs(row.used.daily_mtm_ltp));
  }
  let costingCheck = evaluate("costing", type, row.limits.costing_limit, Math.abs(row.used.sumofcosting));
  let exposureCheck = evaluate("exposure", type, row.limits.exposure_limit, Math.abs(row.used.total_exposure));
  let positionCheck = evaluate("position", type, row.limits.position_limit, Math.abs(row.used.position));

  if (marginCheck || mtmCheck || costingCheck || exposureCheck || positionCheck) {
    let limitIndex = [marginCheck, mtmCheck, costingCheck, exposureCheck, positionCheck].findIndex((item) => item === true);
    let result = getLimitDetails(limitIndex, row);
    const resolve_strategy_params = {
      strategy_name: row.limits.strategy_name,
      state: type,
    }
    if (type == 'killApp') {
      resolve_strategy_params['mode'] = 0;
    } else if (type == "stopTrading") {
      resolve_strategy_params['mode'] = 2;
    } else if (type == "liquidate") {
      resolve_strategy_params['mode'] = 3;
    } else if (type == "squareOff") {
      resolve_strategy_params['mode'] = 4;
    } else if (type == "riskReduction") {
      resolve_strategy_params['mode'] = 5;
    }

    // console.log("row dat -------> ", JSON.stringify(row))
    let breach_string = `Breached data: `;
    if (marginCheck) {
      breach_string += `Margin breached::true:: limit: ${row.limits.margin_limit}, used: ${row.used.total_margin}, action: ${type} `;
    }
    if (mtmCheck) {
      breach_string += `Mtm breached::true:: limit: ${row.limits.mtm_limit}, used: ${row.used.daily_mtm_ltp}, action: ${type} `;
    }
    // if (costingCheck) { // curently not hard checking (only soft check)
    //   breach_string += `Costing breached::true:: limit: ${row.limits.costing_limit}, used: ${row.used.sumofcosting}, action: ${type} `;
    // }
    if (exposureCheck) {
      breach_string += `Costing breached::true:: limit: ${row.limits.exposure_limit}, used: ${row.used.total_exposure}, action: ${type} `;
    }
    if (positionCheck) {
      breach_string += `Position breached::true:: limit: ${row.limits.position_limit}, used: ${row.used.position}, action: ${type} `;
    }
    const log_data = {
      strategyName: row.limits.strategy_name,
      limitName: result[0],
      limitValue: result[1],
      limitThreshold: result[2],
      state: type,
      mode: resolve_strategy_params.mode,
      platformStatus: mode,
      breach_message: breach_string,
    }
    // console.log("breach_string -----> ", breach_string);
    await resolve_strategy_action(resolve_strategy_params, log_data); // kill

    return true;
  }
  return false;
}

function evaluate(limitName, type, limit, value) {
  if (limitName == 'costing') {
    // console.log("[XXX] costing not checking ");
    return false;
  }
  let formula_obj = formulaMap.get(limitName);
  const formula = formula_obj[type];
  let minimum = eval(formula);
  return minimum <= value;
}

module.exports = setStrategyLimitMap;
