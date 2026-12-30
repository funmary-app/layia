(comment) @comment

[
  "floor"
  "outline"
  "add"
  "cut"
  "door"
  "window"
  "elevation"
  "name"
  "row"
  "column"
  "ring"
  "skip"
  "route"
  "style"
] @keyword

[
  "at"
  "to"
  "turn"
  "shape"
  "round"
  "each"
  "inner"
  "from"
] @keyword.operator

(property
  key: (word) @property)

(name) @markup.heading
(string) @string
(escape) @string.escape
(placeholder) @constant.builtin

(id) @constant
(kind) @type
(label) @number

[
  (number)
  "x"
  "deg"
] @number

"~" @operator

[
  "{"
  "}"
] @punctuation.bracket

[
  ":"
  ","
  ";"
  ".."
] @punctuation.delimiter
