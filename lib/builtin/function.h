#ifndef HAMMER_BUILTIN_FUNCTION_H_
#define HAMMER_BUILTIN_FUNCTION_H_

#include "../value.h"

extern hnative_meta HNATIVE_META_ID;
extern hnative_meta HNATIVE_META_CONST;
extern hnative_meta HNATIVE_META_PIPE;

HValue hnative_make_id(void);
HValue hnative_make_const(void);
HValue hnative_make_pipe(void);

#endif // HAMMER_BUILTIN_FUNCTION_H_
