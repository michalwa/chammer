/**
 * @file Tree-sitter grammar for Hammer
 * @author michalwa <michalwa2003@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "hammer",

  rules: {
    source_file: ($) => optional($._block_body),

    _statement: ($) => choice($.bind, $.assign, $._void),
    bind: ($) => seq("let", $._pattern, "<-", $._expression, ";"),
    assign: ($) =>
      seq("let", $._pattern_or_application, "=", $._expression, ";"),
    _void: ($) => seq($._expression, ";"),

    _expression: ($) =>
      choice(
        $.binary_operation,
        $.unary_operation,
        $.application,
        $._other_expression,
      ),

    // Defined as a repeated chain so as to avoid introducing misleading
    // precedence resolution, since operators are defined dynamically
    //
    // TODO: Might want to revisit once we implement some standard operators
    binary_operation: ($) =>
      prec(
        4,
        seq($._operand, repeat1(seq(choice($.operator, $.infix), $._operand))),
      ),

    unary_operation: ($) => prec(3, seq($.operator, $._operand)),

    _operand: ($) =>
      prec(3, choice($.unary_operation, $.application, $._other_expression)),

    application: ($) =>
      prec.left(
        5,
        seq(choice($.application, $._other_expression), $._other_expression),
      ),

    _other_expression: ($) =>
      prec(
        6,
        choice(
          $.parenthesis,
          $.tuple,
          $.list,
          $.block,
          $.if,
          $.match,
          $.lambda,
          $.identifier,
          $.string,
          $.number,
        ),
      ),

    parenthesis: ($) => seq("(", $._expression, ")"),

    tuple: ($) =>
      seq(
        "(",
        optional(
          seq(
            $._list_or_tuple_item,
            ",",
            optional(
              seq(
                $._list_or_tuple_item,
                repeat(seq(",", $._list_or_tuple_item)),
                optional(","),
              ),
            ),
          ),
        ),
        ")",
      ),

    list: ($) =>
      seq(
        "[",
        optional(
          seq(
            $._list_or_tuple_item,
            repeat(seq(",", $._list_or_tuple_item)),
            optional(","),
          ),
        ),
        "]",
      ),

    _list_or_tuple_item: ($) => choice($.spread, $._expression),
    spread: ($) => seq("...", $._expression),

    block: ($) => seq("{", optional($._block_body), "}"),
    _block_body: ($) =>
      choice(
        seq(repeat1($._statement), optional($._expression)),
        $._expression,
      ),

    if: ($) =>
      seq("if", $._expression, "then", $._expression, "else", $._expression),

    match: ($) =>
      seq("match", $._expression, repeat($.match_case), optional($.match_else)),
    match_case: ($) => seq("case", $._pattern, "then", $._expression),
    match_else: ($) => seq("else", $._expression),

    lambda: ($) => seq("\\", repeat1($._pattern), "->", $._expression),

    _pattern_or_application: ($) =>
      choice($.alias_pattern, $.application_pattern, $._other_pattern),
    _pattern: ($) => choice($.alias_pattern, $._other_pattern),
    _other_pattern: ($) =>
      prec(
        2,
        choice(
          $.identifier,
          $.parenthesis_pattern,
          $.tuple_pattern,
          $.list_pattern,
          $._other_expression,
        ),
      ),

    alias_pattern: ($) => seq($.identifier, "@", $._pattern),

    application_pattern: ($) =>
      seq(optional("rec"), $.identifier, repeat1($._pattern)),

    parenthesis_pattern: ($) => seq("(", $._pattern, ")"),

    tuple_pattern: ($) =>
      prec(
        2,
        seq(
          "(",
          optional(
            seq(
              $._pattern,
              ",",
              optional(
                seq($._pattern, repeat(seq(",", $._pattern)), optional(",")),
              ),
            ),
          ),
          ")",
        ),
      ),

    list_pattern: ($) =>
      prec(
        2,
        seq(
          "[",
          optional(
            seq(
              $._list_pattern_item,
              repeat(seq(",", $._list_pattern_item)),
              optional(","),
            ),
          ),
          "]",
        ),
      ),
    _list_pattern_item: ($) => choice($.list_pattern_spread, $._pattern),
    list_pattern_spread: ($) => prec(300, seq("...", optional($.identifier))),

    identifier: ($) => /[a-zA-Z_][a-zA-Z0-9_]*/,
    infix: ($) => /`[a-zA-Z_][a-zA-Z0-9_]*/,
    operator: ($) => /[~!@#$%^&*\-+=|:<>./?]+/,
    string: ($) => /"(\\.|[^"\\])*"/,
    number: ($) => /[0-9]+(\.[0-9]+)?/,

    line_comment: ($) => token(prec(1000, /--[^\r\n]*/)),
    block_comment: ($) => token(prec(1000, /\{-([^-]|-+[^}])*-}/)),
  },

  extras: ($) => [$.line_comment, $.block_comment, /\s/],
  word: ($) => $.identifier,

  conflicts: ($) => [[$.match]],
});
