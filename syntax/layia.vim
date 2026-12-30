if exists('b:current_syntax')
  finish
endif

" The text between the braces of a style is CSS.
syntax include @layiaCss syntax/css.vim
unlet! b:current_syntax
" The syntax of CSS in Vim does not know the properties of SVG.
syntax match cssBorderProp contained /\<\%(fill\|stroke\)\%(-\%(opacity\|rule\|width\|dasharray\|dashoffset\|linecap\|linejoin\)\)\?\>/

syntax case match
syntax sync fromstart

syntax cluster layiaStatement contains=layiaComment,layiaStyle,layiaBlock,layiaKeyword,layiaProperty,layiaOperator,layiaName,layiaString,layiaId,layiaKind,layiaNumber

syntax match layiaKeyword /\%(\%(^\|[{;]\)\s*\)\@<=\%(floor\|outline\|door\|window\|row\|column\|ring\|add\|cut\|skip\|elevation\|name\|route\|style\)\ze\%(\s\|$\)/
syntax match layiaProperty /\%(\%(^\|[{;]\)\s*\)\@<=[a-z][a-z0-9-]*\ze:/
syntax match layiaOperator /\s\@1<=\%(at\|to\|turn\|each\|inner\|from\|shape\|round\)\ze\%([ \t{;]\|$\)/
syntax match layiaNumber /[[:alnum:]_.#-]\@1<!-\?\d\+\%(\.\d\+\)\?\%([x,]-\?\d\+\%(\.\d\+\)\?\)\?\%(deg\)\?\ze\%([^[:alnum:]_.]\|$\)/
syntax match layiaId /\s\@1<=[A-Za-z0-9-]*#[a-z][a-z0-9-]*/
syntax match layiaKind /\s\@1<=\.[a-z][a-z0-9-]*/
syntax match layiaEscape /\\./ contained
syntax match layiaPlaceholder /{\%(floor\|wrap\)}/ contained
syntax region layiaName matchgroup=Delimiter start=/\[/ skip=/\\./ end=/\]/ oneline contains=layiaEscape,layiaPlaceholder
syntax region layiaString start=/"/ skip=/\\./ end=/"/ oneline contains=layiaEscape,layiaPlaceholder
syntax region layiaString start=/'/ skip=/\\./ end=/'/ oneline contains=layiaEscape,layiaPlaceholder
syntax match layiaComment /\/\/.*$/ contains=@Spell,layiaTodo
syntax keyword layiaTodo TODO FIXME NOTE contained
syntax region layiaBlock matchgroup=Delimiter start=/{/ end=/}/ transparent fold contains=@layiaStatement
syntax region layiaStyle matchgroup=layiaKeyword start=/\%(\%(^\|[{;]\)\s*\)\@<=style\s*{/ matchgroup=Delimiter end=/}/ fold contains=@layiaCss

highlight default link layiaKeyword Keyword
highlight default link layiaProperty Identifier
highlight default link layiaOperator Statement
highlight default link layiaNumber Number
highlight default link layiaId Constant
highlight default link layiaKind Type
highlight default link layiaName Title
highlight default link layiaString String
highlight default link layiaEscape SpecialChar
highlight default link layiaPlaceholder Special
highlight default link layiaComment Comment
highlight default link layiaTodo Todo

let b:current_syntax = 'layia'
