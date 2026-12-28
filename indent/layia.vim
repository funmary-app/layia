if exists('b:did_indent')
  finish
endif
let b:did_indent = 1

setlocal indentexpr=layia#indent(v:lnum)
setlocal indentkeys=0},o,O
let b:undo_indent = 'setlocal indentexpr< indentkeys<'
