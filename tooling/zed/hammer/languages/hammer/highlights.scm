[
    "let"
    "if"
    "then"
    "else"
    "match"
    "case"
    "rec"
] @keyword

["(" ")" "[" "]" "{" "}"] @punctuation.bracket
[
    "@"
    "="
    "<-"
    "->"
    "..."
    "\\"
    ","
    ";"
] @punctuation

(application_pattern . (identifier) @function)
(application . (identifier) @function)

(operator) @operator
(string) @string
(number) @number

[(line_comment) (block_comment)] @comment
