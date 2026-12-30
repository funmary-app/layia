if exists('g:loaded_layia')
  finish
endif
let g:loaded_layia = 1

augroup layia_filetype
  autocmd!
  autocmd BufNewFile,BufRead *.layia setfiletype layia
augroup END

" vim-devicons reads this variable. The icon is a flower from Nerd Fonts.
if !exists('g:WebDevIconsUnicodeDecorateFileNodesExtensionSymbols')
  let g:WebDevIconsUnicodeDecorateFileNodesExtensionSymbols = {}
endif
if !has_key(g:WebDevIconsUnicodeDecorateFileNodesExtensionSymbols, 'layia')
  let g:WebDevIconsUnicodeDecorateFileNodesExtensionSymbols['layia'] = nr2char(0xf024a)
endif

if has('nvim')
  if v:vim_did_enter
    lua require('layia').add_icon()
  else
    autocmd VimEnter * ++once lua require('layia').add_icon()
  endif
endif
