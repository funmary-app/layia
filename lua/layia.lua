local M = {}

local namespaces = {}

--- Returns whether another check has already found the same problem.
local function is_known(buffer, entry)
  for _, known in ipairs(vim.diagnostic.get(buffer, { lnum = entry.lnum })) do
    if known.source == 'layia' and known.message == entry.message then
      return true
    end
  end
  return false
end

--- Shows the entries of a location list as diagnostics of the files that they are in.
--- They replace those of the last check of the buffer, and all others in this buffer.
function M.show(checked, items)
  namespaces[checked] = namespaces[checked] or vim.api.nvim_create_namespace('layia/' .. checked)
  vim.diagnostic.reset(namespaces[checked])
  for _, namespace in pairs(namespaces) do
    vim.diagnostic.reset(namespace, checked)
  end
  local found = {}
  for _, item in ipairs(items) do
    if item.valid == 1 and item.bufnr > 0 then
      local entry = {
        lnum = item.lnum - 1,
        col = 0,
        message = item.text,
        severity = item.type:lower() == 'w' and vim.diagnostic.severity.WARN or vim.diagnostic.severity.ERROR,
        source = 'layia',
      }
      if not is_known(item.bufnr, entry) then
        found[item.bufnr] = found[item.bufnr] or {}
        table.insert(found[item.bufnr], entry)
      end
    end
  end
  for buffer, diagnostics in pairs(found) do
    vim.diagnostic.set(namespaces[checked], buffer, diagnostics)
  end
end

--- Adds the icon to nvim-web-devicons, if it is installed.
function M.add_icon()
  local found, icons = pcall(require, 'nvim-web-devicons')
  if found then
    icons.set_icon({ layia = { icon = vim.fn.nr2char(0xf024a), color = '#b3703f', cterm_color = '131', name = 'Layia' } })
  end
end

return M
