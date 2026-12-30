#include "tree_sitter/parser.h"

enum TokenType { CSS, ERROR_RECOVERY };

void *tree_sitter_layia_external_scanner_create(void) { return NULL; }

void tree_sitter_layia_external_scanner_destroy(void *payload) { (void)payload; }

unsigned tree_sitter_layia_external_scanner_serialize(void *payload, char *buffer) {
  (void)payload;
  (void)buffer;
  return 0;
}

void tree_sitter_layia_external_scanner_deserialize(void *payload, const char *buffer,
                                                    unsigned length) {
  (void)payload;
  (void)buffer;
  (void)length;
}

static void skip_string(TSLexer *lexer) {
  int32_t quote = lexer->lookahead;
  lexer->advance(lexer, false);
  while (!lexer->eof(lexer) && lexer->lookahead != '\n') {
    int32_t character = lexer->lookahead;
    lexer->advance(lexer, false);
    if (character == quote) return;
    if (character != '\\') continue;
    // A \ at the end of a line continues the string on the next one.
    if (lexer->lookahead == '\r') lexer->advance(lexer, false);
    if (!lexer->eof(lexer)) lexer->advance(lexer, false);
  }
}

/// Call it after the first slash of a comment.
static void skip_comment(TSLexer *lexer) {
  lexer->advance(lexer, false);
  while (!lexer->eof(lexer)) {
    bool is_star = lexer->lookahead == '*';
    lexer->advance(lexer, false);
    if (is_star && lexer->lookahead == '/') {
      lexer->advance(lexer, false);
      return;
    }
  }
}

/// Reads the CSS of a style up to the brace that closes it. A brace in a string, in a comment, or after a \ closes nothing.
bool tree_sitter_layia_external_scanner_scan(void *payload, TSLexer *lexer,
                                             const bool *valid_symbols) {
  (void)payload;
  if (!valid_symbols[CSS] || valid_symbols[ERROR_RECOVERY]) return false;

  unsigned depth = 0;
  bool has_content = false;
  while (!lexer->eof(lexer)) {
    switch (lexer->lookahead) {
      case '"':
      case '\'':
        skip_string(lexer);
        break;
      case '/':
        lexer->advance(lexer, false);
        if (lexer->lookahead == '*') skip_comment(lexer);
        break;
      case '\\':
        lexer->advance(lexer, false);
        if (!lexer->eof(lexer)) lexer->advance(lexer, false);
        break;
      case '{':
        depth++;
        lexer->advance(lexer, false);
        break;
      case '}':
        if (depth == 0) {
          lexer->result_symbol = CSS;
          return has_content;
        }
        depth--;
        lexer->advance(lexer, false);
        break;
      default:
        lexer->advance(lexer, false);
    }
    has_content = true;
  }
  return false;
}
