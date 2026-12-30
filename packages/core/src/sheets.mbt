///|
/// The CSS of a building.
priv struct Sheets {
  /// The texts of the CSS files, by their paths.
  files : Map[String, String]
  /// The elements with the CSS files that rooms use, by their paths. Many rooms can share a long file.
  scoped : Map[String, String]
  /// How much CSS the rooms have added to the drawings so far.
  mut scoped_size : Int32
}

///|
/// Writes each style sheet into an element of its own, so that a mistake in one of them does not reach the next.
fn Sheets::write(
  self : Sheets,
  svg : StringBuilder,
  styles : Array[Style],
) -> Unit raise LayiaError {
  for style in styles {
    write_element(svg, "style", self.css_of(style))
  }
}

///|
/// Writes style sheets that only apply inside the element around them.
fn Sheets::write_scoped(
  self : Sheets,
  svg : StringBuilder,
  styles : Array[Style],
) -> Unit raise LayiaError {
  for style in styles {
    let element = match style.source {
      File(path) =>
        self.scoped.get_or_init(path, () => self.scoped_element(style))
      Css(_) => self.scoped_element(style)
    }
    self.scoped_size += element.length()
    if self.scoped_size > MAX_DRAWINGS_SIZE {
      reject(style.line, "the drawings of this file are too large")
    }
    svg.write_string(element)
  }
}

///|
fn Sheets::scoped_element(
  self : Sheets,
  style : Style,
) -> String raise LayiaError {
  let element = StringBuilder()
  write_element(element, "style", "@scope {\n\{self.css_of(style)}\n}")
  element.to_string()
}

///|
fn Sheets::css_of(self : Sheets, style : Style) -> String raise LayiaError {
  match style.source {
    Css(css) => css
    File(path) =>
      match self.files.get(path) {
        Some(css) => {
          in_file(Some(path), () => reject_lone_surrogates(css))
          css
        }
        None => reject(style.line, missing_text(path))
      }
  }
}

///|
/// The length of all drawings together. A short file can have many floors, and each drawing has its own copy of the CSS.
const MAX_DRAWINGS_SIZE = 50_000_000

///|
/// The names of the variables are part of the specification.
const DEFAULT_CSS =
  #|.layia {
  #|  --layia-background: #ffffff;
  #|  --layia-floor: #f1ece4;
  #|  --layia-room: #fffdf9;
  #|  --layia-wall: #8a7f72;
  #|  --layia-door: #b3703f;
  #|  --layia-window: #7fb2cc;
  #|  --layia-point: #b3703f;
  #|  --layia-text: #35302a;
  #|  background: var(--layia-background);
  #|  font-family: system-ui, sans-serif;
  #|}
  #|.layia path, .layia line, .layia circle { vector-effect: non-scaling-stroke; }
  #|.layia-outline { fill: var(--layia-floor); stroke: var(--layia-wall); stroke-width: 1.5px; }
  #|.layia-room { fill: var(--layia-room); stroke: var(--layia-wall); stroke-width: 1px; }
  #|.layia-door { fill: none; stroke: var(--layia-door); stroke-width: 3px; stroke-linecap: round; }
  #|.layia-window { fill: none; stroke: var(--layia-window); stroke-width: 3px; }
  #|.layia-point { fill: var(--layia-point); stroke: var(--layia-background); stroke-width: 1px; }
  #|.layia-name { fill: var(--layia-text); stroke: none; text-anchor: middle; }
  #|.layia-point > .layia-name { stroke: var(--layia-background); stroke-width: 0.2em; stroke-linejoin: round; paint-order: stroke; }
