const resolve_strategy_action_on_mode =
  [
    [false, false, false, false],
    [true, false, true, true],
    [true, false, false, false],
    [true, false, true, false]
  ]
console.log("mode -->", resolve_strategy_action_on_mode);
const current_mode = 0
const requested_mode = 0
console.log("mode -->", resolve_strategy_action_on_mode[current_mode][requested_mode]);