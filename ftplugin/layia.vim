if exists('b:did_ftplugin')
  finish
endif
let b:did_ftplugin = 1

let s:cpo = &cpo
set cpo&vim

setlocal commentstring=//\ %s
setlocal comments=://
setlocal expandtab shiftwidth=2 softtabstop=2
" Names such as #main-hall and .meeting-room are one word.
setlocal iskeyword+=-
setlocal suffixesadd=.layia
setlocal omnifunc=layia#complete
setlocal indentexpr=layia#indent(v:lnum) indentkeys=0},o,O
" :make replaces a % or a # in the path of the command.
let &l:makeprg = escape(join(map(layia#command() + ['check'], 'shellescape(v:val)')), '%#') . ' %:S'
let &l:errorformat = layia#errorformat()

command! -buffer -bar LayiaFormat call layia#format()
command! -buffer -bar LayiaCheck call layia#check()
command! -buffer -bar LayiaPreview call layia#preview()

augroup layia_buffer
  autocmd! * <buffer>
  autocmd BufWritePre <buffer> if get(g:, 'layia_format_on_save', 0) | call layia#format() | endif
  autocmd BufWritePost <buffer> call layia#written()
  autocmd TextChanged,TextChangedI,TextChangedP <buffer> call layia#changed()
augroup END

let b:undo_ftplugin = 'setlocal commentstring< comments< expandtab< shiftwidth< softtabstop< iskeyword<'
      \ . ' indentexpr< indentkeys< suffixesadd< omnifunc< makeprg< errorformat<'
      \ . '| delcommand LayiaFormat | delcommand LayiaCheck | delcommand LayiaPreview'
      \ . '| execute "autocmd! layia_buffer * <buffer>"'

let &cpo = s:cpo
unlet s:cpo
