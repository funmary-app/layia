/// <reference types="tree-sitter-cli/dsl" />

const label = /[A-Za-z0-9-]+/
const number = /-?(0|[1-9][0-9]{0,8})(\.[0-9]{1,6})?/

/** @param {RuleOrLiteral} rule */
const commaSeparated = (rule) => seq(rule, repeat(seq(',', rule)))

export default grammar({
  name: 'layia',

  // The scanner never returns the second token. It only tells that the parser is recovering from an error.
  externals: ($) => [$.css, $._error_recovery],

  extras: ($) => [/[ \t\r]/, $.comment],

  rules: {
    source_file: ($) => optional($._statements),

    _statements: ($) =>
      choice(
        repeat1('\n'),
        seq(
          repeat('\n'),
          $._statement,
          repeat(seq($._separator, $._statement)),
          optional($._separator),
        ),
      ),

    _separator: () => choice(seq(';', repeat('\n')), repeat1('\n')),

    block: ($) => seq('{', optional($._statements), '}'),

    _statement: ($) =>
      choice(
        $.property,
        $.floor,
        $.outline,
        $.piece,
        $.room,
        $.opening,
        $.elevation,
        $.name_place,
        $.run,
        $.ring,
        $.skip,
        $.route,
        $.style,
      ),

    property: ($) =>
      seq(
        field('key', $.word),
        token.immediate(':'),
        choice(
          field('value', $.number),
          commaSeparated(field('value', $.string)),
          seq(field('value', $.string), field('target', $.stop)),
        ),
      ),

    floor: ($) =>
      seq(
        'floor',
        field('label', $.labels),
        optional(field('name', $.name)),
        optional(choice(field('body', $.block), seq('from', field('file', $.string)))),
      ),

    labels: ($) =>
      seq($._label_or_range, repeat(seq(token.immediate(','), $._immediate_label_or_range))),

    _label_or_range: ($) =>
      seq($.label, optional(seq(token.immediate('..'), alias($._immediate_label, $.label)))),

    _immediate_label_or_range: ($) =>
      seq(
        alias($._immediate_label, $.label),
        optional(seq(token.immediate('..'), alias($._immediate_label, $.label))),
      ),

    outline: ($) => seq('outline', $._place, $._shape, optional(field('body', $.block))),

    piece: ($) => seq(choice('add', 'cut'), $._place, $._shape),

    // A room of its own has a position. In a row, a column, or a ring, it has at most a size or an angle.
    room: ($) =>
      seq(
        repeat1(field('name', $.name)),
        optional(field('id', $.id)),
        optional(choice(seq($._place, optional($._shape)), $._size, field('angle', $.angle))),
        repeat(field('kind', $.kind)),
        optional(field('body', $.block)),
      ),

    opening: ($) =>
      seq(
        choice('door', 'window'),
        'at',
        field('position', $.point),
        optional(seq('to', field('end', $.point))),
        repeat(field('kind', $.kind)),
        optional(field('body', $.block)),
      ),

    elevation: ($) =>
      seq(
        'elevation',
        $.number,
        optional(seq('at', $.point, repeat1(seq('to', $.number, 'at', $.point)))),
      ),

    name_place: ($) => seq('name', 'at', field('position', $.point), field('size', $.size)),

    run: ($) =>
      seq(
        choice('row', 'column'),
        'at',
        field('position', $.point),
        optional(seq('each', $._size)),
        repeat(field('kind', $.kind)),
        optional(field('body', $.block)),
      ),

    ring: ($) =>
      seq(
        'ring',
        'at',
        field('position', $.point),
        field('size', $.size),
        optional(seq('inner', field('inner', $.size))),
        optional(seq('each', field('angle', $.angle))),
        repeat(field('kind', $.kind)),
        optional(field('body', $.block)),
      ),

    skip: ($) => seq('skip', 'to', choice($.number, $.angle)),

    route: ($) =>
      seq(
        'route',
        field('name', $.name),
        repeat1(field('stop', $.stop)),
        repeat(field('kind', $.kind)),
        optional(field('body', $.block)),
      ),

    style: ($) =>
      seq('style', choice(seq('from', field('file', $.string)), seq('{', optional($.css), '}'))),

    _place: ($) =>
      seq('at', field('position', $.point), optional(seq('turn', field('turn', $.angle)))),

    _shape: ($) => choice($._size, $.polygon),

    _size: ($) => seq(field('size', $.size), optional('round')),

    polygon: ($) => seq('shape', repeat1(choice($.point, $.curve_point))),

    curve_point: ($) => seq('~', alias($._immediate_number, $.number), $._second_number),

    point: ($) => seq($.number, $._second_number),

    _second_number: ($) => seq(token.immediate(','), alias($._immediate_number, $.number)),

    size: ($) => seq($.number, token.immediate('x'), alias($._immediate_number, $.number)),

    angle: ($) => seq($.number, token.immediate('deg')),

    stop: ($) =>
      choice(
        field('id', $.id),
        seq(field('floor', $.label), field('id', alias(token.immediate(/#[a-z][a-z0-9-]*/), $.id))),
      ),

    name: ($) =>
      seq('[', repeat(choice($._name_text, $.escape, $.placeholder)), token.immediate(']')),
    _name_text: () => token.immediate(prec(1, /[^\]\\{\r\n]+/)),

    string: ($) =>
      choice(
        seq('"', repeat(choice($._double_text, $.escape, $.placeholder)), token.immediate('"')),
        seq("'", repeat(choice($._single_text, $.escape, $.placeholder)), token.immediate("'")),
      ),
    _double_text: () => token.immediate(prec(1, /[^"\\{\r\n]+/)),
    _single_text: () => token.immediate(prec(1, /[^'\\{\r\n]+/)),

    escape: () => token.immediate(/\\[!-/:-@\x5B-`{-~]/),
    placeholder: () => token.immediate(choice('{floor}', '{wrap}')),

    id: () => /#[a-z][a-z0-9-]*/,
    kind: () => /\.[a-z][a-z0-9-]*/,
    word: () => /[a-z][a-z0-9-]*/,
    label: () => label,
    _immediate_label: () => token.immediate(label),
    number: () => number,
    _immediate_number: () => token.immediate(number),
    comment: () => token(/\/\/[^\r\n]*/),
  },
})
