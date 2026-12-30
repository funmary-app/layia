///|
/// What a suggested name stands for.
pub(all) enum SuggestionType {
  Kind
  Id
  Variable
  Warning
}

///|
/// Returns the name of the type for JavaScript.
pub fn SuggestionType::name(self : SuggestionType) -> String {
  match self {
    Kind => "kind"
    Id => "id"
    Variable => "variable"
    Warning => "warning"
  }
}

///|
/// A name that can be at the cursor.
pub(all) struct Suggestion {
  name : String
  type_ : SuggestionType
  detail : String?
}

///|
/// The names that can be at the cursor.
pub(all) struct Suggestions {
  /// How many characters before the cursor the names replace.
  length : Int32
  items : Array[Suggestion]
}

///|
/// Suggests `names`, and then those of `described` that are not among them. A name in both gets the description too.
fn suggest(
  type_ : SuggestionType,
  word : StringView,
  names : Array[String],
  described~ : Array[(String, String)] = [],
) -> Suggestions {
  let details = Map::from_array(described)
  let all = Names::new()
  for name in names {
    all.add(name)
  }
  for entry in described {
    all.add(entry.0)
  }
  let items = all.all.map(name => { name, type_, detail: details.get(name), })
  { length: word.length(), items, }
}

///|
let nothing : Suggestions = { length: 0, items: [], }

///|
/// Suggests what can follow `before`, the text of a line up to the cursor in a map, outside of its CSS.
///
/// ```mbt check
/// test {
///   let text = "[A] .hall { allow: \"cut-\" }"
///   let { length, items, } = @editor.complete_map(text, "[B] .h")
///   assert_eq(length, 1)
///   assert_eq(items.map(item => item.name), ["hall"])
///   let { length, items, } = @editor.complete_map(
///     text, "[A] .hall { allow: \"cut-",
///   )
///   assert_eq(length, 4)
///   assert_true(items.any(item => item.name == "cut-misses"))
/// }
/// ```
pub fn complete_map(text : String, before : String) -> Suggestions {
  let start = start_of_run(before, before.length(), is_kebab)
  let word = before.exact_view(start~)
  guard start > 0 else { nothing }
  let mark = start - 1
  match before.code_unit_at(mark) {
    '"' | '\'' if is_in_allow(before.exact_view(end=mark)) =>
      suggest(
        Warning,
        word,
        [],
        described=warning_codes.map(code => {
          (code.name(), describe_warning(code))
        }),
      )
    '.' if follows_space(before, mark) =>
      suggest(Kind, word, find_kinds_and_ids(text).kinds)
    '#' if follows_space(before, start_of_run(before, mark, is_label)) =>
      suggest(Id, word, find_kinds_and_ids(text).ids)
    _ => nothing
  }
}

///|
/// Returns whether the text ends inside the value of an `allow` property.
fn is_in_allow(before : StringView) -> Bool {
  let mut end = before.length()
  while end > 0 {
    let unit = before.code_unit_at(end - 1)
    if unit is ('{' | '}' | ';') {
      return false
    }
    if unit == ':' && ends_with_word(before, end - 1, "allow") {
      return true
    }
    end -= 1
  }
  false
}

///|
/// Suggests the kinds, IDs, and variables of maps in CSS for them. `before` is the text of the line up to the cursor.
///
/// ```mbt check
/// test {
///   let { items, .. } = @editor.complete_selectors(["[A] #a"], "", "#")
///   assert_eq(items.map(item => item.name), ["a"])
///   // This is a color.
///   let { items, .. } = @editor.complete_selectors(["[A] #a"], "", "fill: #")
///   assert_true(items.is_empty())
/// }
/// ```
pub fn complete_selectors(
  maps : Array[String],
  css : String,
  before : String,
) -> Suggestions {
  let start = start_of_run(before, before.length(), is_css_name)
  let word = before.exact_view(start~)
  if word.has_prefix("--") || is_after_var(before.exact_view(end=start)) {
    return suggest(
      Variable,
      word,
      [..drawing_variables.map(entry => entry.0), ..find_variables(css)],
      described=drawing_variables,
    )
  }
  guard start > 0 && !is_in_value(before) else { nothing }
  match before.code_unit_at(start - 1) {
    '.' =>
      suggest(
        Kind,
        word,
        maps.map(map => find_kinds_and_ids(map).kinds).flatten(),
        described=drawing_classes,
      )
    '#' =>
      suggest(Id, word, maps.map(map => find_kinds_and_ids(map).ids).flatten())
    _ => nothing
  }
}

///|
fn is_after_var(before : StringView) -> Bool {
  let end = start_of_run(before, before.length(), is_space)
  before.exact_view(end~).has_suffix("var(")
}

///|
/// Returns whether the text ends in the value of a property. A value can contain a color or a decimal number, which start with `#` and `.` too.
fn is_in_value(before : StringView) -> Bool {
  let declaration = start_of_run(before, before.length(), unit => {
    !(unit is ('{' | '}' | ';'))
  })
  let name = end_of_run(before, declaration, is_space)
  let end = end_of_run(before, name, is_css_name)
  let next = end_of_run(before, end, is_space)
  end > name && next < before.length() && before.code_unit_at(next) == ':'
}
