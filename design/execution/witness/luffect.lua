local E = require('luffect.Effect')
local p = E.succeed(0)
for _ = 1, 100000 do p = E.map(p, function(x) return x + 1 end) end
assert(E.runSync(p) == 100000)

local function tags(exit)
  local result = {}
  for _, reason in ipairs(exit.cause.reasons) do result[#result + 1] = reason._tag end
  return table.concat(result, ',')
end

for _, thrown in ipairs({false, true}) do
  local outer = false
  local p = E.onExit(E.interrupt, function()
    if thrown then error('close') end
    return E.die('close')
  end)
  local exit = E.runSyncExit(E.onInterrupt(p, function() outer = true end))
  assert(outer == (not thrown))
  assert(tags(exit) == (thrown and 'Die' or 'Interrupt,Die'))
  print(thrown and 'throw' or 'return die', 'outer onInterrupt:' .. tostring(outer), tags(exit))
end
