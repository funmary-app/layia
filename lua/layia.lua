local M = {}

local namespace = vim.api.nvim_create_namespace('layia')

--- Shows the entries of a location list as diagnostics of the files that they are in.
function M.show(items)
  vim.diagnostic.reset(namespace)
  local found = {}
  for _, item in ipairs(items) do
    if item.valid == 1 and item.bufnr > 0 then
      found[item.bufnr] = found[item.bufnr] or {}
      table.insert(found[item.bufnr], {
        lnum = item.lnum - 1,
        col = 0,
        message = item.text,
        severity = item.type:lower() == 'w' and vim.diagnostic.severity.WARN or vim.diagnostic.severity.ERROR,
        source = 'layia',
      })
    end
  end
  for buffer, diagnostics in pairs(found) do
    vim.diagnostic.set(namespace, buffer, diagnostics)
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
