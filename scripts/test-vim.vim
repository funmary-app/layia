" Runs in Vim and Neovim after a build, with vim -es -Nu or nvim -es -Nu and the path of this file.
set nocompatible
let s:root = expand('<sfile>:p:h:h')
execute 'set runtimepath^=' . fnameescape(s:root)
filetype plugin indent on
syntax on
runtime plugin/layia.vim
let g:layia_command = ['node', s:root . '/packages/layia/dist/cli.mjs']

let s:folder = tempname()
call mkdir(s:folder . '/floors', 'p')

function! s:open(name, lines) abort
  call writefile(a:lines, s:folder . '/' . a:name)
  execute 'edit!' fnameescape(s:folder . '/' . a:name)
endfunction

function! s:group_of(line, text) abort
  let l:column = stridx(getline(a:line), a:text) + 1
  return synIDattr(synID(a:line, l:column, 1), 'name')
endfunction

function! s:complete(line, text) abort
  call setline(a:line, a:text)
  call cursor(a:line, 1)
  " The cursor of a completion is after the text, which normal mode cannot do.
  let l:virtual = &virtualedit
  set virtualedit=all
  call cursor(a:line, len(a:text) + 1)
  let l:start = layia#complete(1, '')
  " The editor removes the start of the word before it asks for the words.
  call setline(a:line, strpart(a:text, 0, l:start))
  let l:words = layia#complete(0, strpart(a:text, l:start))
  let &virtualedit = l:virtual
  return map(copy(l:words), 'type(v:val) == type({}) ? v:val.word : v:val')
endfunction

function! s:test_syntax() abort
  call s:open('syntax.layia', [
        \ 'level: 0',
        \ 'style {',
        \ '  .hall { fill: #cde } /* } */',
        \ '}',
        \ 'floor 1 [door] {',
        \ '  [Hall //] #hall at 0,2 8x4 .room // big',
        \ '  door at 1.5,-2 turn 30deg',
        \ '}',
        \ 'route 1#hall to 2',
        \ "floor 3 { alt: 'a // \"b' }",
        \ ])
  call assert_equal('layia', &filetype)
  call assert_equal('layiaProperty', s:group_of(1, 'level'))
  call assert_equal('layiaNumber', s:group_of(1, '0'))
  call assert_equal('layiaKeyword', s:group_of(2, 'style'))
  call assert_match('^css', s:group_of(3, 'hall'))
  call assert_match('^css', s:group_of(3, 'fill'))
  call assert_equal('layiaKeyword', s:group_of(5, 'floor'))
  call assert_equal('layiaName', s:group_of(5, 'door'))
  call assert_equal('layiaName', s:group_of(6, '//'))
  call assert_equal('layiaId', s:group_of(6, '#hall'))
  call assert_equal('layiaOperator', s:group_of(6, 'at'))
  call assert_equal('layiaNumber', s:group_of(6, '8x4'))
  call assert_equal('layiaKind', s:group_of(6, '.room'))
  call assert_equal('layiaComment', s:group_of(6, '// big'))
  call assert_equal('layiaKeyword', s:group_of(7, 'door'))
  call assert_equal('layiaNumber', s:group_of(7, '-2'))
  call assert_equal('layiaNumber', s:group_of(7, '30deg'))
  call assert_equal('layiaKeyword', s:group_of(9, 'route'))
  call assert_equal('layiaString', s:group_of(10, '//'))
  call assert_equal('Delimiter', s:group_of(10, '}'))
endfunction

function! s:test_indent() abort
  call s:open('indent.layia', ['floor 1 { // {', '[Hall] at 0,0 8x4 {', 'door at 8,2', '}', '}'])
  normal! gg=G
  call assert_equal(['floor 1 { // {', '  [Hall] at 0,0 8x4 {', '    door at 8,2', '  }', '}'], getline(1, '$'))
endfunction

function! s:test_format() abort
  call s:open('format.layia', ['floor  1{', '[図書館] at 0,0 8x4', '', '', '', '[Hall] at 9,0 8x4', '}'])
  LayiaFormat
  call assert_equal(['floor 1 {', '  [図書館] at 0,0 8x4', '', '  [Hall] at 9,0 8x4', '}'], getline(1, '$'))
  let l:wrong = ['floor  1', 'floor 2 {']
  silent %delete _
  call setline(1, l:wrong)
  LayiaFormat
  call assert_equal(l:wrong, getline(1, '$'))
endfunction

function! s:test_check() abort
  call s:open('check.layia', ['floor 1 {', '  [A] at 0,0 8x4', '  [B] at 0,0 8x4', '}'])
  write
  let l:warnings = getloclist(0)
  call assert_equal([[3, 'w']], map(copy(l:warnings), '[v:val.lnum, tolower(v:val.type)]'))
  call setline(2, '  [A] at 0,0 0x4')
  write
  call assert_equal([[2, 'e']], map(getloclist(0), '[v:val.lnum, tolower(v:val.type)]'))
  if has('nvim')
    call assert_equal([[1, 1]], map(luaeval('vim.diagnostic.get(0)'), '[v:val.lnum, v:val.severity]'))
  endif
  call setline(2, '  [A] at 9,0 8x4')
  write
  call assert_equal([], getloclist(0))
endfunction

function! s:test_check_of_a_missing_floor() abort
  call s:open('missing.layia', ['// A map', 'floor 1 from "no-such-floor.layia"'])
  write
  call assert_equal([[2, 'e']], map(getloclist(0), '[v:val.lnum, tolower(v:val.type)]'))
endfunction

function! s:lines_of_diagnostics(buffer) abort
  return map(luaeval('vim.diagnostic.get(_A)', a:buffer), 'v:val.lnum + 1')
endfunction

function! s:test_diagnostics_of_several_files() abort
  if !has('nvim')
    return
  endif
  call s:open('wrong.layia', ['floor 1 {', '  [A] at 0,0 0x4', '}'])
  write
  let l:wrong = bufnr('%')
  call s:open('correct.layia', ['floor 1'])
  write
  call assert_equal([2], s:lines_of_diagnostics(l:wrong))

  " The building and the file of the floor both know about the same mistake.
  call s:open('floors/9.layia', ['// A floor', '[A] at 0,0 0x4'])
  let l:floor = bufnr('%')
  call s:open('building.layia', ['floor 9 from "floors/9.layia"'])
  write
  call assert_equal([2], s:lines_of_diagnostics(l:floor))
  execute 'buffer' l:floor
  write
  call assert_equal([2], s:lines_of_diagnostics(l:floor))
  buffer building.layia
  write
  call assert_equal([2], s:lines_of_diagnostics(l:floor))
  execute 'buffer' l:floor
  call setline(2, '[A] at 0,0 4x4')
  write
  call assert_equal([], s:lines_of_diagnostics(l:floor))
endfunction

" Installs the command line in a project like a package manager does.
function! s:test_command_of_a_project() abort
  " Git Bash does not translate such a path for Node.js.
  if has('win32unix')
    return
  endif
  let l:project = s:folder . "/it's [my] {map}, #1 & 50% (new) a! $5"
  call mkdir(l:project . '/node_modules/.bin', 'p')
  call mkdir(l:project . '/node_modules/layia/dist', 'p')
  call mkdir(l:project . '/maps', 'p')
  let l:cli = 'file://' . (has('win32') ? '/' : '') . substitute(g:layia_command[1], '\\', '/', 'g')
  call writefile(['import ' . json_encode(l:cli)], l:project . '/node_modules/layia/dist/cli.mjs')
  if has('win32')
    call writefile(['@node "%~dp0\..\layia\dist\cli.mjs" %*'], l:project . '/node_modules/.bin/layia.cmd')
  else
    let l:script = l:project . '/node_modules/.bin/layia'
    call writefile(['#!/bin/sh', 'exec node "$(dirname "$0")/../layia/dist/cli.mjs" "$@"'], l:script)
    call setfperm(l:script, 'rwxr-xr-x')
  endif
  let l:command = g:layia_command
  unlet g:layia_command
  try
    call writefile(['floor  1 {', '  [A] at 0,0 8x4', '  [B] at 0,0 8x4', '}'], l:project . '/maps/map.layia')
    execute 'edit!' fnameescape(l:project . '/maps/map.layia')
    call assert_notequal(['layia'], layia#command())
    write
    call assert_equal([3], map(getloclist(0), 'v:val.lnum'))
    silent make!
    call assert_equal([3], map(filter(getqflist(), 'v:val.valid'), 'v:val.lnum'))
    LayiaFormat
    call assert_equal('floor 1 {', getline(1))
    let g:layia_browser = 'no-such-browser'
    LayiaPreview
    call s:wait_for_preview(b:layia_preview.folder, '<svg')
  finally
    let g:layia_command = l:command
  endtry
endfunction

" Waits until the page of the preview gets a text.
function! s:wait_for_preview(folder, pattern) abort
  let l:file = a:folder . '/drawings.js'
  for l:attempt in range(500)
    if filereadable(l:file) && join(readfile(l:file), "\n") =~# a:pattern
      break
    endif
    sleep 20m
  endfor
  call assert_match(a:pattern, join(readfile(l:file), "\n"))
endfunction

function! s:test_preview() abort
  let g:layia_browser = 'no-such-browser'
  call writefile(['[Lobby] at 0,0 8x4'], s:folder . '/floors/1.layia')
  call s:open('map.layia', ['// A map', 'floor 2 [Upper]', 'floor 1 from "floors/1.layia"'])
  LayiaPreview
  let l:folder = b:layia_preview.folder
  call assert_true(filereadable(l:folder . '/index.html'))
  call s:wait_for_preview(l:folder, '"label": "2",\_s*"name": "Upper"\_.*"label": "1"\_.*Lobby')

  " Tests do not wait for keys, so the editor does not notice the change by itself.
  call setline(2, 'floor 3')
  doautocmd TextChanged
  call s:wait_for_preview(l:folder, '"label": "3"')
  call assert_equal('floor 2 [Upper]', readfile(expand('%:p'))[1])

  call setline(3, 'floor')
  doautocmd TextChanged
  call s:wait_for_preview(l:folder, 'map\.layia:3: error: ')
  silent undo
  write
  call s:wait_for_preview(l:folder, 'Lobby')

  split
  execute 'edit' fnameescape(s:folder . '/floors/1.layia')
  call setline(1, '[Library] at 0,0 8x4')
  write
  call s:wait_for_preview(l:folder, 'Library')
  only!
endfunction

function! s:test_preview_without_a_name() abort
  enew!
  setfiletype layia
  call setline(1, 'floor 7')
  LayiaPreview
  call s:wait_for_preview(b:layia_preview.folder, '"label": "7"')
endfunction

function! s:test_preview_of_a_command_that_fails() abort
  let l:command = g:layia_command
  let g:layia_command = ['node', '-e', 'process.stderr.write(Buffer.from([0x78, 0x82, 0x79])); process.exit(1)', '--']
  try
    call s:open('fails.layia', ['floor 1'])
    LayiaPreview
    " A shell answers in the encoding of the system.
    call s:wait_for_preview(b:layia_preview.folder, '"problem": *"x.\{-}y"')
  finally
    let g:layia_command = l:command
  endtry
endfunction

function! s:test_completion() abort
  call s:open('complete.layia', [
        \ '// A map',
        \ 'style {',
        \ '  ',
        \ '}',
        \ 'floor 1 {',
        \ '  [A] #main-hall at 0,0 8x4 .hall .big',
        \ '  ',
        \ '}',
        \ ])
  call assert_equal(['big', 'hall'], s:complete(7, '  [B] at 9,0 8x4 .'))
  call assert_equal(['main-hall'], s:complete(7, '  door at 8,2 to 1#ma'))
  call setline(7, '')
  call assert_equal(['main-hall'], s:complete(3, '  #'))
  call assert_equal(['hall'], s:complete(3, '  .ha'))
  call assert_equal(['layia-room'], s:complete(3, '  .layia-r'))
  call assert_equal(['--layia-room'], s:complete(3, '  .hall { fill: var(--layia-r'))
  call assert_true(index(s:complete(3, '  .hall { fill-op'), 'fill-opacity: ') >= 0 || !empty(s:complete(3, '  .hall { col')))
endfunction

for s:test in [
      \ 'syntax',
      \ 'indent',
      \ 'format',
      \ 'check',
      \ 'check_of_a_missing_floor',
      \ 'diagnostics_of_several_files',
      \ 'command_of_a_project',
      \ 'preview',
      \ 'preview_without_a_name',
      \ 'preview_of_a_command_that_fails',
      \ 'completion',
      \ ]
  try
    call call('s:test_' . s:test, [])
  catch
    call add(v:errors, s:test . ': ' . v:exception . ' at ' . v:throwpoint)
  endtry
endfor

call delete(s:folder, 'rf')
enew!
call setline(1, empty(v:errors) ? ['all tests passed'] : v:errors)
%print
execute empty(v:errors) ? 'qall!' : 'cquit!'
