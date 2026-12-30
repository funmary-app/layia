let s:cpo = &cpo
set cpo&vim

let s:is_windows = has('win32')

" Returns the command as a list: the setting, the one of the project, or the one in the PATH.
function! layia#command() abort
  if exists('g:layia_command')
    return type(g:layia_command) == type([]) ? copy(g:layia_command) : [g:layia_command]
  endif
  let l:command = s:find_in_project()
  return empty(l:command) ? s:without_shim('layia', fnamemodify(exepath('layia'), ':h')) : l:command
endfunction

function! s:find_in_project() abort
  let l:shim = '/node_modules/.bin/layia' . (s:is_windows ? '.cmd' : '')
  let l:folder = expand('%:p:h')
  " findfile() cannot search in a folder with a character such as a comma in its name.
  while !filereadable(l:folder . l:shim)
    let l:parent = fnamemodify(l:folder, ':h')
    if l:parent ==# l:folder
      return []
    endif
    let l:folder = l:parent
  endwhile
  return s:without_shim(l:folder . l:shim, l:folder)
endfunction

" On Windows, the shim is a batch file. It cannot be started with arguments if its path contains a space or an &.
function! s:without_shim(shim, folder) abort
  let l:script = a:folder . '/node_modules/layia/dist/cli.mjs'
  return s:is_windows && filereadable(l:script) ? ['node', l:script] : [a:shim]
endfunction

function! layia#errorformat() abort
  return '%f:%l: %trror: %m,%f:%l: %tarning: %m'
endfunction

function! s:warn(message) abort
  echohl WarningMsg
  echomsg 'layia: ' . a:message
  echohl None
endfunction

function! s:is_installed() abort
  return executable(layia#command()[0])
endfunction

function! s:require_command() abort
  if s:is_installed()
    return 1
  endif
  call s:warn('the command is missing. Run "npm install --save-dev layia" in your project, or set g:layia_command.')
  return 0
endfunction

" Returns the lines that the command prints, with its errors. v:shell_error has its status.
function! s:run(arguments, ...) abort
  let l:command = layia#command() + a:arguments
  " Neovim takes a list, which does not depend on the settings of the shell.
  if !has('nvim')
    let l:command = join(map(l:command, 'shellescape(v:val)')) . ' 2>&1'
  endif
  let l:output = a:0 ? system(l:command, a:1) : system(l:command)
  return split(substitute(l:output, '\r', '', 'g'), "\n", 1)
endfunction

function! layia#format() abort
  if !s:require_command()
    return
  endif
  let l:before = getline(1, '$')
  let l:after = s:run(['format', '-'], join(l:before, "\n") . "\n")
  if v:shell_error
    call s:warn(substitute(l:after[0], '^-:', 'line ', ''))
    return
  endif
  if l:after[-1] ==# ''
    call remove(l:after, -1)
  endif
  if l:after ==# l:before
    return
  endif
  let l:view = winsaveview()
  if len(l:after) < len(l:before)
    silent execute 'keepjumps' (len(l:after) + 1) . ',$delete _'
  endif
  call setline(1, l:after)
  call winrestview(l:view)
endfunction

" Puts the errors and warnings of the saved file in the location list, and in Neovim also next to the lines.
function! layia#check() abort
  if s:require_command()
    call s:check()
    if empty(getloclist(0))
      echo 'layia: no problems'
    else
      lwindow
    endif
  endif
endfunction

function! s:check() abort
  let l:lines = filter(s:run(['check', expand('%:p')]), 'v:val !=# ""')
  call setloclist(0, [], ' ', {'title': 'layia check', 'lines': l:lines, 'efm': layia#errorformat()})
  if has('nvim')
    call luaeval('require("layia").show(_A[1], _A[2])', [bufnr('%'), getloclist(0)])
  endif
endfunction

function! layia#written() abort
  if !s:is_installed()
    return
  endif
  if get(g:, 'layia_check_on_save', 1)
    call s:check()
  endif
  call s:draw_all()
endfunction

let s:page = expand('<sfile>:p:h') . '/layia/preview.html'

" Shows the drawings of the buffer in the browser. They change with its text.
function! layia#preview() abort
  if !s:require_command()
    return
  endif
  if !exists('b:layia_preview')
    let l:folder = tempname()
    call mkdir(l:folder, 'p')
    call writefile(readfile(s:page), l:folder . '/index.html')
    let b:layia_preview = {'folder': l:folder, 'version': 0, 'timer': -1, 'is_drawing': 0, 'is_outdated': 0}
    " The buffer may not be the current one when it is drawn again, so its command is looked up now.
    let b:layia_preview.command = layia#command()
  endif
  call s:draw(bufnr('%'))
  call s:open(b:layia_preview.folder . '/index.html')
endfunction

" Draws the current buffer after a pause in the typing if it has a preview.
function! layia#changed() abort
  if !exists('b:layia_preview')
    return
  endif
  let l:buffer = bufnr('%')
  call timer_stop(b:layia_preview.timer)
  let b:layia_preview.timer = timer_start(150, {-> s:draw(l:buffer)})
endfunction

" A file that belongs to a building changes the preview of the building when it is saved.
function! s:draw_all() abort
  for l:buffer in getbufinfo({'bufloaded': 1})
    if has_key(l:buffer.variables, 'layia_preview')
      call s:draw(l:buffer.bufnr)
    endif
  endfor
endfunction

" Draws the text of the buffer without waiting for the result, so that typing stays smooth.
function! s:draw(buffer) abort
  let l:preview = getbufvar(a:buffer, 'layia_preview')
  if type(l:preview) != type({}) || !bufloaded(a:buffer)
    return
  endif
  if l:preview.is_drawing
    let l:preview.is_outdated = 1
    return
  endif
  let l:preview.is_drawing = 1
  let l:name = bufname(a:buffer)
  let l:path = l:name ==# '' ? getcwd() . '/map.layia' : fnamemodify(l:name, ':p')
  let l:command = l:preview.command + ['draw', '--json', '--stdin-path', l:path, '-']
  let l:text = join(getbufline(a:buffer, 1, '$'), "\n") . "\n"
  call s:start(l:command, l:text, {output, errors -> s:show(a:buffer, fnamemodify(l:path, ':t'), output, errors)})
endfunction

" The shell of Windows reports its errors in another encoding, which json_encode() refuses.
function! s:to_utf8(text) abort
  try
    call json_encode(a:text)
    return a:text
  catch /^Vim\%((\a\+)\)\=:E474:/
    return substitute(a:text, '[^\x01-\x7f]', '?', 'g')
  endtry
endfunction

function! s:show(buffer, title, drawings, errors) abort
  let l:preview = getbufvar(a:buffer, 'layia_preview')
  if type(l:preview) != type({})
    return
  endif
  let l:preview.is_drawing = 0
  let l:preview.version += 1
  let l:has_drawings = a:drawings =~# '^\['
  let l:problem = l:has_drawings || a:errors !=# '' ? s:to_utf8(a:errors) : 'layia printed nothing'
  let l:state = json_encode({'version': l:preview.version, 'title': a:title, 'problem': l:problem})
  let l:script = 'show({ ...' . l:state . ', drawings: ' . (l:has_drawings ? a:drawings : '[]') . ' })'
  call writefile(split(l:script, "\n"), l:preview.folder . '/drawings.js')
  " The page loads the drawings after this, so they have to be complete.
  call writefile(['announce(' . l:preview.version . ')'], l:preview.folder . '/version.js')
  if l:preview.is_outdated
    let l:preview.is_outdated = 0
    call s:draw(a:buffer)
  endif
endfunction

" Runs a command with a text as its input, and calls Done with its output and its errors.
function! s:start(command, input, Done) abort
  if has('nvim')
    let l:job = jobstart(a:command, {
          \ 'stdout_buffered': 1,
          \ 'stderr_buffered': 1,
          \ 'on_stdout': {id, lines -> extend(s:results[id], {'output': join(lines, "\n")})},
          \ 'on_stderr': {id, lines -> extend(s:results[id], {'errors': join(lines, "\n")})},
          \ 'on_exit': {id -> s:finish(id, a:Done)},
          \ })
    if l:job <= 0
      call a:Done('', 'cannot run ' . a:command[0])
      return
    endif
    let s:results[l:job] = {'output': '', 'errors': ''}
    call chansend(l:job, a:input)
    call chanclose(l:job, 'stdin')
    return
  endif
  let l:result = {'output': '', 'errors': ''}
  let l:job = job_start(a:command, {
        \ 'mode': 'raw',
        \ 'out_cb': {_, text -> extend(l:result, {'output': l:result.output . text})},
        \ 'err_cb': {_, text -> extend(l:result, {'errors': l:result.errors . text})},
        \ 'close_cb': {_ -> a:Done(l:result.output, l:result.errors)},
        \ })
  if job_status(l:job) ==# 'fail'
    call a:Done('', 'cannot run ' . a:command[0])
    return
  endif
  call ch_sendraw(l:job, a:input)
  call ch_close_in(l:job)
endfunction

let s:results = {}

function! s:finish(job, Done) abort
  let l:result = remove(s:results, a:job)
  call a:Done(l:result.output, l:result.errors)
endfunction

function! s:open(path) abort
  if exists('g:layia_browser')
    let l:command = [g:layia_browser]
  elseif has('nvim')
    call luaeval('vim.ui.open(_A) and nil', a:path)
    return
  elseif s:is_windows
    silent execute '!start "" ' . shellescape(a:path, 1)
    return
  else
    let l:command = [has('mac') ? 'open' : executable('wslview') ? 'wslview' : 'xdg-open']
  endif
  if executable(l:command[0])
    call system(join(map(l:command + [a:path], 'shellescape(v:val)')) . (s:is_windows ? '' : ' >/dev/null 2>&1 &'))
  else
    echo 'layia: open ' . a:path
  endif
endfunction

function! layia#indent(line) abort
  let l:previous = prevnonblank(a:line - 1)
  if l:previous == 0
    return 0
  endif
  let l:text = substitute(getline(l:previous), '\s//.*$', '', '')
  let l:indent = indent(l:previous)
  if l:text =~# '{\s*$'
    let l:indent += shiftwidth()
  endif
  if getline(a:line) =~# '^\s*}'
    let l:indent -= shiftwidth()
  endif
  return max([l:indent, 0])
endfunction

let s:classes = ['layia', 'layia-outline', 'layia-room', 'layia-point', 'layia-door', 'layia-window', 'layia-name']
let s:variables = map(['background', 'floor', 'room', 'wall', 'door', 'window', 'point', 'text'], '"--layia-" . v:val')

function! s:is_in_css() abort
  let l:column = max([col('.') - 1, 1])
  return indexof(synstack(line('.'), l:column), {_, id -> synIDattr(id, 'name') ==# 'layiaStyle'}) >= 0
endfunction

" Returns the words that follow a mark such as # in the statements of the file.
function! s:find_words(mark) abort
  let l:words = {}
  for l:line in getline(1, '$')
    call substitute(l:line, '\s[A-Za-z0-9-]*' . a:mark . '\zs[a-z][a-z0-9-]*\ze\%([ \t;}]\|$\)', '\=len(extend(l:words, {submatch(0): 1}))', 'g')
  endfor
  return sort(keys(l:words))
endfunction

function! layia#complete(findstart, base) abort
  let l:before = strpart(getline('.'), 0, col('.') - 1)
  if a:findstart
    let s:in_css = s:is_in_css()
    let l:start = match(l:before, '[a-z0-9-]*$')
    let s:mark = l:start > 0 ? l:before[l:start - 1] : ''
    let s:is_variable = s:in_css && (l:before[l:start :] =~# '^--' || l:before =~# 'var(\s*[a-z0-9-]*$')
    let s:uses_css = s:in_css && !s:is_variable && s:mark !~# '[.#]'
    return s:uses_css ? csscomplete#CompleteCSS(1, '') : l:start
  endif
  if s:uses_css
    return csscomplete#CompleteCSS(0, a:base)
  endif
  let l:words = []
  if s:is_variable
    let l:words = copy(s:variables)
  elseif s:mark ==# '.'
    let l:words = s:find_words('\s\@1<=\.') + (s:in_css ? s:classes : [])
  elseif s:mark ==# '#'
    let l:words = s:find_words('#')
  endif
  return filter(l:words, 'stridx(v:val, a:base) == 0')
endfunction

let &cpo = s:cpo
unlet s:cpo
