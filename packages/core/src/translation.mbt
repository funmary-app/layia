///|
/// Collects one text in other languages, such as the properties `name-en` and `name-fr`.
priv struct Translations {
  /// The first part of the keys.
  text : String
  found : Array[Translation]
}

///|
priv struct Translation {
  language : String
  text : String
  pieces : Array[String]
  line : Int32
}

///|
fn Translations::new(text : String) -> Translations {
  { text, found: [], }
}

///|
/// Returns whether the key belongs to this text.
fn Translations::read(
  self : Translations,
  property : Property,
) -> Bool raise LayiaError {
  let { key, line, .. } = property
  guard key.strip_prefix("\{self.text}-") is Some(language) else {
    return false
  }
  if !is_language(language) {
    reject(
      line,
      "write a language tag after \{self.text}-, such as \{self.text}-en, \{self.text}-ja, or \{self.text}-zh-hant",
    )
  }
  let { text, pieces, } = if self.text == "name" {
    property.wrapped_text()
  } else {
    { text: property.filled_text(), pieces: [], }
  }
  self.found.push({ language: language.to_owned(), text, pieces, line, })
  true
}

///|
/// Call it when the whole block and the header of the file are known.
fn Translations::finish(
  self : Translations,
  original : String?,
  file_language : String?,
) -> Array[(String, String)] raise LayiaError {
  self.found.map(translation => {
    let { language, text, line, .. } = translation
    if original is (None | Some("")) {
      reject(
        line,
        "\{self.text}-\{language} is a translation; write the \{self.text} itself as well",
      )
    }
    if file_language == Some(language) {
      reject(
        line,
        "leave out \{self.text}-\{language}, because language says that the \{self.text} itself is in \{language}",
      )
    }
    (language, text)
  })
}

///|
/// Returns the pieces of every text with a `{wrap}`.
fn Translations::pieces(self : Translations) -> Array[(String, Array[String])] {
  self.found
  .filter(translation => !translation.pieces.is_empty())
  .map(translation => (translation.language, translation.pieces))
}

///|
/// Collects a text that is a property itself, such as `alt`, together with its translations.
priv struct TranslatedText {
  mut original : String?
  translations : Translations
}

///|
fn TranslatedText::new(key : String) -> TranslatedText {
  { original: None, translations: Translations::new(key), }
}

///|
/// Returns whether the key belongs to this text.
fn TranslatedText::read(
  self : TranslatedText,
  property : Property,
) -> Bool raise LayiaError {
  guard property.key == self.translations.text else {
    return self.translations.read(property)
  }
  self.original = Some(property.filled_text())
  true
}

///|
/// Returns the text and its translations. Call it when the header of the file is known.
fn TranslatedText::finish(
  self : TranslatedText,
  file_language : String?,
) -> (String?, Array[(String, String)]) raise LayiaError {
  (self.original, self.translations.finish(self.original, file_language))
}

///|
fn Property::language(self : Property) -> String raise LayiaError {
  let language = self.text()
  if !is_language(language) {
    reject(
      self.line,
      "language takes a language tag in lowercase, such as \"en\", \"ja\", or \"zh-hant\"",
    )
  }
  language
}

///|
/// Checks the form of a tag, but not whether the language exists.
fn is_language(text : StringView) -> Bool {
  let (first, rest) = match split(text, '-') {
    Some((first, rest)) => (first, Some(rest))
    None => (text, None)
  }
  if !(first
    is (['a'..<='z', 'a'..<='z'] | ['a'..<='z', 'a'..<='z', 'a'..<='z'])) {
    return false
  }
  for rest = rest {
    guard rest is Some(rest) else { break true }
    let (subtag, rest) = match split(rest, '-') {
      Some((subtag, rest)) => (subtag, Some(rest))
      None => (rest, None)
    }
    if subtag.is_empty() ||
      subtag.length() > 8 ||
      !subtag.iter().all(c => c is ('a'..<='z' | '0'..<='9')) {
      break false
    }
    continue rest
  }
}
