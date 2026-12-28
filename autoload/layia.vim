let s:cpo = &cpo
set cpo&vim

let s:is_windows = has('win32')

" Returns the command as a list: the setting, the one of the project, or the one in the PATH.
function! layia#command() abort
  if exists('g:layia_command')
    return type(g:layia_command) == type([]) ? copy(g:layia_command) : [g:layia_command]
  endif
  let l:name = 'node_modules/.bin/layia' . (s:is_windows ? '.cmd' : '')
  let l:local = findfile(l:name, fnameescape(expand('%:p:h')) . ';')
  return [l:local ==# '' ? 'layia' : fnamemodify(l:local, ':p')]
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
    call luaeval('require("layia").show(_A)', getloclist(0))
  endif
endfunction

function! layia#written() abort
  if !s:is_installed()
    return
  endif
  if get(g:, 'layia_check_on_save', 1)
    call s:check()
  endif
  if exists('b:layia_preview')
    call s:draw()
  endif
endfunction

" The page asks for new drawings by loading this script again, because a page from a file cannot read other files.
let s:page = [
      \ '<!doctype html>',
      \ '<html lang="en">',
      \ '<meta charset="utf-8">',
      \ '<meta name="viewport" content="width=device-width">',
      \ '<title>Layia preview</title>',
      \ '<style>',
      \ ':root { color-scheme: light dark }',
      \ 'body { margin: 16px; font-family: system-ui, sans-serif }',
      \ 'img { display: block; width: 100%; max-height: 90vh; margin-bottom: 24px }',
      \ '#problem { padding: 8px 12px; border-left: 4px solid #c0392b; white-space: pre-wrap }',
      \ '</style>',
      \ '<p id="problem" role="status" hidden></p>',
      \ '<main></main>',
      \ '<script>',
      \ 'let shown',
      \ 'const show = ({ version, floors, problem }) => {',
      \ '  if (version === shown) return',
      \ '  shown = version',
      \ '  const place = document.querySelector("#problem")',
      \ '  place.hidden = problem === ""',
      \ '  place.textContent = problem',
      \ '  if (problem !== "") return',
      \ '  document.querySelector("main").replaceChildren(...floors.map((name) => {',
      \ '    const image = new Image()',
      \ '    image.src = `${encodeURIComponent(name)}?${version}`',
      \ '    image.alt = name.replace(/\.svg$/, "")',
      \ '    return image',
      \ '  }))',
      \ '}',
      \ 'const load = () => {',
      \ '  const script = document.createElement("script")',
      \ '  script.src = `floors.js?${Date.now()}`',
      \ '  script.onload = script.onerror = () => { script.remove(); setTimeout(load, 500) }',
      \ '  document.head.append(script)',
      \ '}',
      \ 'load()',
      \ '</script>',
      \ '</html>',
      \ ]

" Shows the drawings of the saved file in the browser. They change when the file is saved.
function! layia#preview() abort
  if !s:require_command()
    return
  endif
  if !filereadable(expand('%:p'))
    call s:warn('save the file first')
    return
  endif
  if !exists('b:layia_preview')
    let l:folder = tempname()
    call mkdir(l:folder, 'p')
    let b:layia_preview = {'folder': l:folder, 'version': 0}
    call writefile(s:page, l:folder . '/index.html')
  endif
  call s:draw()
  call s:open(b:layia_preview.folder . '/index.html')
endfunction

function! s:draw() abort
  let l:preview = b:layia_preview
  let l:preview.version += 1
  let l:output = s:run(['draw', '--output', l:preview.folder, expand('%:p')])
  let l:problem = v:shell_error ? join(l:output, "\n") : ''
  " The command prints the names of the drawings in the order of the floors.
  let l:drawn = filter(l:output, 'v:val =~# ": drawn$"')
  let l:floors = map(l:drawn, 'matchstr(v:val, "[^\\/]*\\ze: drawn$")')
  let l:state = {'version': l:preview.version, 'floors': l:floors, 'problem': l:problem}
  call writefile(['show(' . json_encode(l:state) . ')'], l:preview.folder . '/floors.js')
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
