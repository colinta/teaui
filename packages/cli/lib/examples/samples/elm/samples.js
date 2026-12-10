(function(scope){
'use strict';

function F(arity, fun, wrapper) {
  wrapper.a = arity;
  wrapper.f = fun;
  return wrapper;
}

function F2(fun) {
  return F(2, fun, function(a) { return function(b) { return fun(a,b); }; })
}
function F3(fun) {
  return F(3, fun, function(a) {
    return function(b) { return function(c) { return fun(a, b, c); }; };
  });
}
function F4(fun) {
  return F(4, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return fun(a, b, c, d); }; }; };
  });
}
function F5(fun) {
  return F(5, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return fun(a, b, c, d, e); }; }; }; };
  });
}
function F6(fun) {
  return F(6, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return fun(a, b, c, d, e, f); }; }; }; }; };
  });
}
function F7(fun) {
  return F(7, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return fun(a, b, c, d, e, f, g); }; }; }; }; }; };
  });
}
function F8(fun) {
  return F(8, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) {
    return fun(a, b, c, d, e, f, g, h); }; }; }; }; }; }; };
  });
}
function F9(fun) {
  return F(9, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) { return function(i) {
    return fun(a, b, c, d, e, f, g, h, i); }; }; }; }; }; }; }; };
  });
}

function A2(fun, a, b) {
  return fun.a === 2 ? fun.f(a, b) : fun(a)(b);
}
function A3(fun, a, b, c) {
  return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c);
}
function A4(fun, a, b, c, d) {
  return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d);
}
function A5(fun, a, b, c, d, e) {
  return fun.a === 5 ? fun.f(a, b, c, d, e) : fun(a)(b)(c)(d)(e);
}
function A6(fun, a, b, c, d, e, f) {
  return fun.a === 6 ? fun.f(a, b, c, d, e, f) : fun(a)(b)(c)(d)(e)(f);
}
function A7(fun, a, b, c, d, e, f, g) {
  return fun.a === 7 ? fun.f(a, b, c, d, e, f, g) : fun(a)(b)(c)(d)(e)(f)(g);
}
function A8(fun, a, b, c, d, e, f, g, h) {
  return fun.a === 8 ? fun.f(a, b, c, d, e, f, g, h) : fun(a)(b)(c)(d)(e)(f)(g)(h);
}
function A9(fun, a, b, c, d, e, f, g, h, i) {
  return fun.a === 9 ? fun.f(a, b, c, d, e, f, g, h, i) : fun(a)(b)(c)(d)(e)(f)(g)(h)(i);
}




var _List_Nil = { $: 0 };
var _List_Nil_UNUSED = { $: '[]' };

function _List_Cons(hd, tl) { return { $: 1, a: hd, b: tl }; }
function _List_Cons_UNUSED(hd, tl) { return { $: '::', a: hd, b: tl }; }


var _List_cons = F2(_List_Cons);

function _List_fromArray(arr)
{
	var out = _List_Nil;
	for (var i = arr.length; i--; )
	{
		out = _List_Cons(arr[i], out);
	}
	return out;
}

function _List_toArray(xs)
{
	for (var out = []; xs.b; xs = xs.b) // WHILE_CONS
	{
		out.push(xs.a);
	}
	return out;
}

var _List_map2 = F3(function(f, xs, ys)
{
	for (var arr = []; xs.b && ys.b; xs = xs.b, ys = ys.b) // WHILE_CONSES
	{
		arr.push(A2(f, xs.a, ys.a));
	}
	return _List_fromArray(arr);
});

var _List_map3 = F4(function(f, xs, ys, zs)
{
	for (var arr = []; xs.b && ys.b && zs.b; xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A3(f, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map4 = F5(function(f, ws, xs, ys, zs)
{
	for (var arr = []; ws.b && xs.b && ys.b && zs.b; ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A4(f, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map5 = F6(function(f, vs, ws, xs, ys, zs)
{
	for (var arr = []; vs.b && ws.b && xs.b && ys.b && zs.b; vs = vs.b, ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A5(f, vs.a, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_sortBy = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		return _Utils_cmp(f(a), f(b));
	}));
});

var _List_sortWith = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		var ord = A2(f, a, b);
		return ord === $elm$core$Basics$EQ ? 0 : ord === $elm$core$Basics$LT ? -1 : 1;
	}));
});



var _JsArray_empty = [];

function _JsArray_singleton(value)
{
    return [value];
}

function _JsArray_length(array)
{
    return array.length;
}

var _JsArray_initialize = F3(function(size, offset, func)
{
    var result = new Array(size);

    for (var i = 0; i < size; i++)
    {
        result[i] = func(offset + i);
    }

    return result;
});

var _JsArray_initializeFromList = F2(function (max, ls)
{
    var result = new Array(max);

    for (var i = 0; i < max && ls.b; i++)
    {
        result[i] = ls.a;
        ls = ls.b;
    }

    result.length = i;
    return _Utils_Tuple2(result, ls);
});

var _JsArray_unsafeGet = F2(function(index, array)
{
    return array[index];
});

var _JsArray_unsafeSet = F3(function(index, value, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[index] = value;
    return result;
});

var _JsArray_push = F2(function(value, array)
{
    var length = array.length;
    var result = new Array(length + 1);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[length] = value;
    return result;
});

var _JsArray_foldl = F3(function(func, acc, array)
{
    var length = array.length;

    for (var i = 0; i < length; i++)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_foldr = F3(function(func, acc, array)
{
    for (var i = array.length - 1; i >= 0; i--)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_map = F2(function(func, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = func(array[i]);
    }

    return result;
});

var _JsArray_indexedMap = F3(function(func, offset, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = A2(func, offset + i, array[i]);
    }

    return result;
});

var _JsArray_slice = F3(function(from, to, array)
{
    return array.slice(from, to);
});

var _JsArray_appendN = F3(function(n, dest, source)
{
    var destLen = dest.length;
    var itemsToCopy = n - destLen;

    if (itemsToCopy > source.length)
    {
        itemsToCopy = source.length;
    }

    var size = destLen + itemsToCopy;
    var result = new Array(size);

    for (var i = 0; i < destLen; i++)
    {
        result[i] = dest[i];
    }

    for (var i = 0; i < itemsToCopy; i++)
    {
        result[i + destLen] = source[i];
    }

    return result;
});



// LOG

var _Debug_log = F2(function(tag, value)
{
	return value;
});

var _Debug_log_UNUSED = F2(function(tag, value)
{
	console.log(tag + ': ' + _Debug_toString(value));
	return value;
});


// TODOS

function _Debug_todo(moduleName, region)
{
	return function(message) {
		_Debug_crash(8, moduleName, region, message);
	};
}

function _Debug_todoCase(moduleName, region, value)
{
	return function(message) {
		_Debug_crash(9, moduleName, region, value, message);
	};
}


// TO STRING

function _Debug_toString(value)
{
	return '<internals>';
}

function _Debug_toString_UNUSED(value)
{
	return _Debug_toAnsiString(false, value);
}

function _Debug_toAnsiString(ansi, value)
{
	if (typeof value === 'function')
	{
		return _Debug_internalColor(ansi, '<function>');
	}

	if (typeof value === 'boolean')
	{
		return _Debug_ctorColor(ansi, value ? 'True' : 'False');
	}

	if (typeof value === 'number')
	{
		return _Debug_numberColor(ansi, value + '');
	}

	if (value instanceof String)
	{
		return _Debug_charColor(ansi, "'" + _Debug_addSlashes(value, true) + "'");
	}

	if (typeof value === 'string')
	{
		return _Debug_stringColor(ansi, '"' + _Debug_addSlashes(value, false) + '"');
	}

	if (typeof value === 'object' && '$' in value)
	{
		var tag = value.$;

		if (typeof tag === 'number')
		{
			return _Debug_internalColor(ansi, '<internals>');
		}

		if (tag[0] === '#')
		{
			var output = [];
			for (var k in value)
			{
				if (k === '$') continue;
				output.push(_Debug_toAnsiString(ansi, value[k]));
			}
			return '(' + output.join(',') + ')';
		}

		if (tag === 'Set_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Set')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Set$toList(value));
		}

		if (tag === 'RBNode_elm_builtin' || tag === 'RBEmpty_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Dict')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Dict$toList(value));
		}

		if (tag === 'Array_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Array')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Array$toList(value));
		}

		if (tag === '::' || tag === '[]')
		{
			var output = '[';

			value.b && (output += _Debug_toAnsiString(ansi, value.a), value = value.b)

			for (; value.b; value = value.b) // WHILE_CONS
			{
				output += ',' + _Debug_toAnsiString(ansi, value.a);
			}
			return output + ']';
		}

		var output = '';
		for (var i in value)
		{
			if (i === '$') continue;
			var str = _Debug_toAnsiString(ansi, value[i]);
			var c0 = str[0];
			var parenless = c0 === '{' || c0 === '(' || c0 === '[' || c0 === '<' || c0 === '"' || str.indexOf(' ') < 0;
			output += ' ' + (parenless ? str : '(' + str + ')');
		}
		return _Debug_ctorColor(ansi, tag) + output;
	}

	if (typeof DataView === 'function' && value instanceof DataView)
	{
		return _Debug_stringColor(ansi, '<' + value.byteLength + ' bytes>');
	}

	if (typeof File !== 'undefined' && value instanceof File)
	{
		return _Debug_internalColor(ansi, '<' + value.name + '>');
	}

	if (typeof value === 'object')
	{
		var output = [];
		for (var key in value)
		{
			var field = key[0] === '_' ? key.slice(1) : key;
			output.push(_Debug_fadeColor(ansi, field) + ' = ' + _Debug_toAnsiString(ansi, value[key]));
		}
		if (output.length === 0)
		{
			return '{}';
		}
		return '{ ' + output.join(', ') + ' }';
	}

	return _Debug_internalColor(ansi, '<internals>');
}

function _Debug_addSlashes(str, isChar)
{
	var s = str
		.replace(/\\/g, '\\\\')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')
		.replace(/\r/g, '\\r')
		.replace(/\v/g, '\\v')
		.replace(/\0/g, '\\0');

	if (isChar)
	{
		return s.replace(/\'/g, '\\\'');
	}
	else
	{
		return s.replace(/\"/g, '\\"');
	}
}

function _Debug_ctorColor(ansi, string)
{
	return ansi ? '\x1b[96m' + string + '\x1b[0m' : string;
}

function _Debug_numberColor(ansi, string)
{
	return ansi ? '\x1b[95m' + string + '\x1b[0m' : string;
}

function _Debug_stringColor(ansi, string)
{
	return ansi ? '\x1b[93m' + string + '\x1b[0m' : string;
}

function _Debug_charColor(ansi, string)
{
	return ansi ? '\x1b[92m' + string + '\x1b[0m' : string;
}

function _Debug_fadeColor(ansi, string)
{
	return ansi ? '\x1b[37m' + string + '\x1b[0m' : string;
}

function _Debug_internalColor(ansi, string)
{
	return ansi ? '\x1b[36m' + string + '\x1b[0m' : string;
}

function _Debug_toHexDigit(n)
{
	return String.fromCharCode(n < 10 ? 48 + n : 55 + n);
}


// CRASH


function _Debug_crash(identifier)
{
	throw new Error('https://github.com/elm/core/blob/1.0.0/hints/' + identifier + '.md');
}


function _Debug_crash_UNUSED(identifier, fact1, fact2, fact3, fact4)
{
	switch(identifier)
	{
		case 0:
			throw new Error('What node should I take over? In JavaScript I need something like:\n\n    Elm.Main.init({\n        node: document.getElementById("elm-node")\n    })\n\nYou need to do this with any Browser.sandbox or Browser.element program.');

		case 1:
			throw new Error('Browser.application programs cannot handle URLs like this:\n\n    ' + document.location.href + '\n\nWhat is the root? The root of your file system? Try looking at this program with `elm reactor` or some other server.');

		case 2:
			var jsonErrorString = fact1;
			throw new Error('Problem with the flags given to your Elm program on initialization.\n\n' + jsonErrorString);

		case 3:
			var portName = fact1;
			throw new Error('There can only be one port named `' + portName + '`, but your program has multiple.');

		case 4:
			var portName = fact1;
			var problem = fact2;
			throw new Error('Trying to send an unexpected type of value through port `' + portName + '`:\n' + problem);

		case 5:
			throw new Error('Trying to use `(==)` on functions.\nThere is no way to know if functions are "the same" in the Elm sense.\nRead more about this at https://package.elm-lang.org/packages/elm/core/latest/Basics#== which describes why it is this way and what the better version will look like.');

		case 6:
			var moduleName = fact1;
			throw new Error('Your page is loading multiple Elm scripts with a module named ' + moduleName + '. Maybe a duplicate script is getting loaded accidentally? If not, rename one of them so I know which is which!');

		case 8:
			var moduleName = fact1;
			var region = fact2;
			var message = fact3;
			throw new Error('TODO in module `' + moduleName + '` ' + _Debug_regionToString(region) + '\n\n' + message);

		case 9:
			var moduleName = fact1;
			var region = fact2;
			var value = fact3;
			var message = fact4;
			throw new Error(
				'TODO in module `' + moduleName + '` from the `case` expression '
				+ _Debug_regionToString(region) + '\n\nIt received the following value:\n\n    '
				+ _Debug_toString(value).replace('\n', '\n    ')
				+ '\n\nBut the branch that handles it says:\n\n    ' + message.replace('\n', '\n    ')
			);

		case 10:
			throw new Error('Bug in https://github.com/elm/virtual-dom/issues');

		case 11:
			throw new Error('Cannot perform mod 0. Division by zero error.');
	}
}

function _Debug_regionToString(region)
{
	if (region.L.n === region.V.n)
	{
		return 'on line ' + region.L.n;
	}
	return 'on lines ' + region.L.n + ' through ' + region.V.n;
}



// EQUALITY

function _Utils_eq(x, y)
{
	for (
		var pair, stack = [], isEqual = _Utils_eqHelp(x, y, 0, stack);
		isEqual && (pair = stack.pop());
		isEqual = _Utils_eqHelp(pair.a, pair.b, 0, stack)
		)
	{}

	return isEqual;
}

function _Utils_eqHelp(x, y, depth, stack)
{
	if (x === y)
	{
		return true;
	}

	if (typeof x !== 'object' || x === null || y === null)
	{
		typeof x === 'function' && _Debug_crash(5);
		return false;
	}

	if (depth > 100)
	{
		stack.push(_Utils_Tuple2(x,y));
		return true;
	}

	/**_UNUSED/
	if (x.$ === 'Set_elm_builtin')
	{
		x = $elm$core$Set$toList(x);
		y = $elm$core$Set$toList(y);
	}
	if (x.$ === 'RBNode_elm_builtin' || x.$ === 'RBEmpty_elm_builtin')
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	/**/
	if (x.$ < 0)
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	for (var key in x)
	{
		if (!_Utils_eqHelp(x[key], y[key], depth + 1, stack))
		{
			return false;
		}
	}
	return true;
}

var _Utils_equal = F2(_Utils_eq);
var _Utils_notEqual = F2(function(a, b) { return !_Utils_eq(a,b); });



// COMPARISONS

// Code in Generate/JavaScript.hs, Basics.js, and List.js depends on
// the particular integer values assigned to LT, EQ, and GT.

function _Utils_cmp(x, y, ord)
{
	if (typeof x !== 'object')
	{
		return x === y ? /*EQ*/ 0 : x < y ? /*LT*/ -1 : /*GT*/ 1;
	}

	/**_UNUSED/
	if (x instanceof String)
	{
		var a = x.valueOf();
		var b = y.valueOf();
		return a === b ? 0 : a < b ? -1 : 1;
	}
	//*/

	/**/
	if (typeof x.$ === 'undefined')
	//*/
	/**_UNUSED/
	if (x.$[0] === '#')
	//*/
	{
		return (ord = _Utils_cmp(x.a, y.a))
			? ord
			: (ord = _Utils_cmp(x.b, y.b))
				? ord
				: _Utils_cmp(x.c, y.c);
	}

	// traverse conses until end of a list or a mismatch
	for (; x.b && y.b && !(ord = _Utils_cmp(x.a, y.a)); x = x.b, y = y.b) {} // WHILE_CONSES
	return ord || (x.b ? /*GT*/ 1 : y.b ? /*LT*/ -1 : /*EQ*/ 0);
}

var _Utils_lt = F2(function(a, b) { return _Utils_cmp(a, b) < 0; });
var _Utils_le = F2(function(a, b) { return _Utils_cmp(a, b) < 1; });
var _Utils_gt = F2(function(a, b) { return _Utils_cmp(a, b) > 0; });
var _Utils_ge = F2(function(a, b) { return _Utils_cmp(a, b) >= 0; });

var _Utils_compare = F2(function(x, y)
{
	var n = _Utils_cmp(x, y);
	return n < 0 ? $elm$core$Basics$LT : n ? $elm$core$Basics$GT : $elm$core$Basics$EQ;
});


// COMMON VALUES

var _Utils_Tuple0 = 0;
var _Utils_Tuple0_UNUSED = { $: '#0' };

function _Utils_Tuple2(a, b) { return { a: a, b: b }; }
function _Utils_Tuple2_UNUSED(a, b) { return { $: '#2', a: a, b: b }; }

function _Utils_Tuple3(a, b, c) { return { a: a, b: b, c: c }; }
function _Utils_Tuple3_UNUSED(a, b, c) { return { $: '#3', a: a, b: b, c: c }; }

function _Utils_chr(c) { return c; }
function _Utils_chr_UNUSED(c) { return new String(c); }


// RECORDS

function _Utils_update(oldRecord, updatedFields)
{
	var newRecord = {};

	for (var key in oldRecord)
	{
		newRecord[key] = oldRecord[key];
	}

	for (var key in updatedFields)
	{
		newRecord[key] = updatedFields[key];
	}

	return newRecord;
}


// APPEND

var _Utils_append = F2(_Utils_ap);

function _Utils_ap(xs, ys)
{
	// append Strings
	if (typeof xs === 'string')
	{
		return xs + ys;
	}

	// append Lists
	if (!xs.b)
	{
		return ys;
	}
	var root = _List_Cons(xs.a, ys);
	xs = xs.b
	for (var curr = root; xs.b; xs = xs.b) // WHILE_CONS
	{
		curr = curr.b = _List_Cons(xs.a, ys);
	}
	return root;
}



// MATH

var _Basics_add = F2(function(a, b) { return a + b; });
var _Basics_sub = F2(function(a, b) { return a - b; });
var _Basics_mul = F2(function(a, b) { return a * b; });
var _Basics_fdiv = F2(function(a, b) { return a / b; });
var _Basics_idiv = F2(function(a, b) { return (a / b) | 0; });
var _Basics_pow = F2(Math.pow);

var _Basics_remainderBy = F2(function(b, a) { return a % b; });

// https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/divmodnote-letter.pdf
var _Basics_modBy = F2(function(modulus, x)
{
	var answer = x % modulus;
	return modulus === 0
		? _Debug_crash(11)
		:
	((answer > 0 && modulus < 0) || (answer < 0 && modulus > 0))
		? answer + modulus
		: answer;
});


// TRIGONOMETRY

var _Basics_pi = Math.PI;
var _Basics_e = Math.E;
var _Basics_cos = Math.cos;
var _Basics_sin = Math.sin;
var _Basics_tan = Math.tan;
var _Basics_acos = Math.acos;
var _Basics_asin = Math.asin;
var _Basics_atan = Math.atan;
var _Basics_atan2 = F2(Math.atan2);


// MORE MATH

function _Basics_toFloat(x) { return x; }
function _Basics_truncate(n) { return n | 0; }
function _Basics_isInfinite(n) { return n === Infinity || n === -Infinity; }

var _Basics_ceiling = Math.ceil;
var _Basics_floor = Math.floor;
var _Basics_round = Math.round;
var _Basics_sqrt = Math.sqrt;
var _Basics_log = Math.log;
var _Basics_isNaN = isNaN;


// BOOLEANS

function _Basics_not(bool) { return !bool; }
var _Basics_and = F2(function(a, b) { return a && b; });
var _Basics_or  = F2(function(a, b) { return a || b; });
var _Basics_xor = F2(function(a, b) { return a !== b; });



var _String_cons = F2(function(chr, str)
{
	return chr + str;
});

function _String_uncons(string)
{
	var word = string.charCodeAt(0);
	return !isNaN(word)
		? $elm$core$Maybe$Just(
			0xD800 <= word && word <= 0xDBFF
				? _Utils_Tuple2(_Utils_chr(string[0] + string[1]), string.slice(2))
				: _Utils_Tuple2(_Utils_chr(string[0]), string.slice(1))
		)
		: $elm$core$Maybe$Nothing;
}

var _String_append = F2(function(a, b)
{
	return a + b;
});

function _String_length(str)
{
	return str.length;
}

var _String_map = F2(function(func, string)
{
	var len = string.length;
	var array = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = string.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			array[i] = func(_Utils_chr(string[i] + string[i+1]));
			i += 2;
			continue;
		}
		array[i] = func(_Utils_chr(string[i]));
		i++;
	}
	return array.join('');
});

var _String_filter = F2(function(isGood, str)
{
	var arr = [];
	var len = str.length;
	var i = 0;
	while (i < len)
	{
		var char = str[i];
		var word = str.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += str[i];
			i++;
		}

		if (isGood(_Utils_chr(char)))
		{
			arr.push(char);
		}
	}
	return arr.join('');
});

function _String_reverse(str)
{
	var len = str.length;
	var arr = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = str.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			arr[len - i] = str[i + 1];
			i++;
			arr[len - i] = str[i - 1];
			i++;
		}
		else
		{
			arr[len - i] = str[i];
			i++;
		}
	}
	return arr.join('');
}

var _String_foldl = F3(function(func, state, string)
{
	var len = string.length;
	var i = 0;
	while (i < len)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += string[i];
			i++;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_foldr = F3(function(func, state, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_split = F2(function(sep, str)
{
	return str.split(sep);
});

var _String_join = F2(function(sep, strs)
{
	return strs.join(sep);
});

var _String_slice = F3(function(start, end, str) {
	return str.slice(start, end);
});

function _String_trim(str)
{
	return str.trim();
}

function _String_trimLeft(str)
{
	return str.replace(/^\s+/, '');
}

function _String_trimRight(str)
{
	return str.replace(/\s+$/, '');
}

function _String_words(str)
{
	return _List_fromArray(str.trim().split(/\s+/g));
}

function _String_lines(str)
{
	return _List_fromArray(str.split(/\r\n|\r|\n/g));
}

function _String_toUpper(str)
{
	return str.toUpperCase();
}

function _String_toLower(str)
{
	return str.toLowerCase();
}

var _String_any = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (isGood(_Utils_chr(char)))
		{
			return true;
		}
	}
	return false;
});

var _String_all = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (!isGood(_Utils_chr(char)))
		{
			return false;
		}
	}
	return true;
});

var _String_contains = F2(function(sub, str)
{
	return str.indexOf(sub) > -1;
});

var _String_startsWith = F2(function(sub, str)
{
	return str.indexOf(sub) === 0;
});

var _String_endsWith = F2(function(sub, str)
{
	return str.length >= sub.length &&
		str.lastIndexOf(sub) === str.length - sub.length;
});

var _String_indexes = F2(function(sub, str)
{
	var subLen = sub.length;

	if (subLen < 1)
	{
		return _List_Nil;
	}

	var i = 0;
	var is = [];

	while ((i = str.indexOf(sub, i)) > -1)
	{
		is.push(i);
		i = i + subLen;
	}

	return _List_fromArray(is);
});


// TO STRING

function _String_fromNumber(number)
{
	return number + '';
}


// INT CONVERSIONS

function _String_toInt(str)
{
	var total = 0;
	var code0 = str.charCodeAt(0);
	var start = code0 == 0x2B /* + */ || code0 == 0x2D /* - */ ? 1 : 0;

	for (var i = start; i < str.length; ++i)
	{
		var code = str.charCodeAt(i);
		if (code < 0x30 || 0x39 < code)
		{
			return $elm$core$Maybe$Nothing;
		}
		total = 10 * total + code - 0x30;
	}

	return i == start
		? $elm$core$Maybe$Nothing
		: $elm$core$Maybe$Just(code0 == 0x2D ? -total : total);
}


// FLOAT CONVERSIONS

function _String_toFloat(s)
{
	// check if it is a hex, octal, or binary number
	if (s.length === 0 || /[\sxbo]/.test(s))
	{
		return $elm$core$Maybe$Nothing;
	}
	var n = +s;
	// faster isNaN check
	return n === n ? $elm$core$Maybe$Just(n) : $elm$core$Maybe$Nothing;
}

function _String_fromList(chars)
{
	return _List_toArray(chars).join('');
}




function _Char_toCode(char)
{
	var code = char.charCodeAt(0);
	if (0xD800 <= code && code <= 0xDBFF)
	{
		return (code - 0xD800) * 0x400 + char.charCodeAt(1) - 0xDC00 + 0x10000
	}
	return code;
}

function _Char_fromCode(code)
{
	return _Utils_chr(
		(code < 0 || 0x10FFFF < code)
			? '\uFFFD'
			:
		(code <= 0xFFFF)
			? String.fromCharCode(code)
			:
		(code -= 0x10000,
			String.fromCharCode(Math.floor(code / 0x400) + 0xD800, code % 0x400 + 0xDC00)
		)
	);
}

function _Char_toUpper(char)
{
	return _Utils_chr(char.toUpperCase());
}

function _Char_toLower(char)
{
	return _Utils_chr(char.toLowerCase());
}

function _Char_toLocaleUpper(char)
{
	return _Utils_chr(char.toLocaleUpperCase());
}

function _Char_toLocaleLower(char)
{
	return _Utils_chr(char.toLocaleLowerCase());
}



/**_UNUSED/
function _Json_errorToString(error)
{
	return $elm$json$Json$Decode$errorToString(error);
}
//*/


// CORE DECODERS

function _Json_succeed(msg)
{
	return {
		$: 0,
		a: msg
	};
}

function _Json_fail(msg)
{
	return {
		$: 1,
		a: msg
	};
}

function _Json_decodePrim(decoder)
{
	return { $: 2, b: decoder };
}

var _Json_decodeInt = _Json_decodePrim(function(value) {
	return (typeof value !== 'number')
		? _Json_expecting('an INT', value)
		:
	(-2147483647 < value && value < 2147483647 && (value | 0) === value)
		? $elm$core$Result$Ok(value)
		:
	(isFinite(value) && !(value % 1))
		? $elm$core$Result$Ok(value)
		: _Json_expecting('an INT', value);
});

var _Json_decodeBool = _Json_decodePrim(function(value) {
	return (typeof value === 'boolean')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a BOOL', value);
});

var _Json_decodeFloat = _Json_decodePrim(function(value) {
	return (typeof value === 'number')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a FLOAT', value);
});

var _Json_decodeValue = _Json_decodePrim(function(value) {
	return $elm$core$Result$Ok(_Json_wrap(value));
});

var _Json_decodeString = _Json_decodePrim(function(value) {
	return (typeof value === 'string')
		? $elm$core$Result$Ok(value)
		: (value instanceof String)
			? $elm$core$Result$Ok(value + '')
			: _Json_expecting('a STRING', value);
});

function _Json_decodeList(decoder) { return { $: 3, b: decoder }; }
function _Json_decodeArray(decoder) { return { $: 4, b: decoder }; }

function _Json_decodeNull(value) { return { $: 5, c: value }; }

var _Json_decodeField = F2(function(field, decoder)
{
	return {
		$: 6,
		d: field,
		b: decoder
	};
});

var _Json_decodeIndex = F2(function(index, decoder)
{
	return {
		$: 7,
		e: index,
		b: decoder
	};
});

function _Json_decodeKeyValuePairs(decoder)
{
	return {
		$: 8,
		b: decoder
	};
}

function _Json_mapMany(f, decoders)
{
	return {
		$: 9,
		f: f,
		g: decoders
	};
}

var _Json_andThen = F2(function(callback, decoder)
{
	return {
		$: 10,
		b: decoder,
		h: callback
	};
});

function _Json_oneOf(decoders)
{
	return {
		$: 11,
		g: decoders
	};
}


// DECODING OBJECTS

var _Json_map1 = F2(function(f, d1)
{
	return _Json_mapMany(f, [d1]);
});

var _Json_map2 = F3(function(f, d1, d2)
{
	return _Json_mapMany(f, [d1, d2]);
});

var _Json_map3 = F4(function(f, d1, d2, d3)
{
	return _Json_mapMany(f, [d1, d2, d3]);
});

var _Json_map4 = F5(function(f, d1, d2, d3, d4)
{
	return _Json_mapMany(f, [d1, d2, d3, d4]);
});

var _Json_map5 = F6(function(f, d1, d2, d3, d4, d5)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5]);
});

var _Json_map6 = F7(function(f, d1, d2, d3, d4, d5, d6)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6]);
});

var _Json_map7 = F8(function(f, d1, d2, d3, d4, d5, d6, d7)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7]);
});

var _Json_map8 = F9(function(f, d1, d2, d3, d4, d5, d6, d7, d8)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7, d8]);
});


// DECODE

var _Json_runOnString = F2(function(decoder, string)
{
	try
	{
		var value = JSON.parse(string);
		return _Json_runHelp(decoder, value);
	}
	catch (e)
	{
		return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'This is not valid JSON! ' + e.message, _Json_wrap(string)));
	}
});

var _Json_run = F2(function(decoder, value)
{
	return _Json_runHelp(decoder, _Json_unwrap(value));
});

function _Json_runHelp(decoder, value)
{
	switch (decoder.$)
	{
		case 2:
			return decoder.b(value);

		case 5:
			return (value === null)
				? $elm$core$Result$Ok(decoder.c)
				: _Json_expecting('null', value);

		case 3:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('a LIST', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _List_fromArray);

		case 4:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _Json_toElmArray);

		case 6:
			var field = decoder.d;
			if (typeof value !== 'object' || value === null || !(field in value))
			{
				return _Json_expecting('an OBJECT with a field named `' + field + '`', value);
			}
			var result = _Json_runHelp(decoder.b, value[field]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, field, result.a));

		case 7:
			var index = decoder.e;
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			if (index >= value.length)
			{
				return _Json_expecting('a LONGER array. Need index ' + index + ' but only see ' + value.length + ' entries', value);
			}
			var result = _Json_runHelp(decoder.b, value[index]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, index, result.a));

		case 8:
			if (typeof value !== 'object' || value === null || _Json_isArray(value))
			{
				return _Json_expecting('an OBJECT', value);
			}

			var keyValuePairs = _List_Nil;
			// TODO test perf of Object.keys and switch when support is good enough
			for (var key in value)
			{
				if (Object.prototype.hasOwnProperty.call(value, key))
				{
					var result = _Json_runHelp(decoder.b, value[key]);
					if (!$elm$core$Result$isOk(result))
					{
						return $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, key, result.a));
					}
					keyValuePairs = _List_Cons(_Utils_Tuple2(key, result.a), keyValuePairs);
				}
			}
			return $elm$core$Result$Ok($elm$core$List$reverse(keyValuePairs));

		case 9:
			var answer = decoder.f;
			var decoders = decoder.g;
			for (var i = 0; i < decoders.length; i++)
			{
				var result = _Json_runHelp(decoders[i], value);
				if (!$elm$core$Result$isOk(result))
				{
					return result;
				}
				answer = answer(result.a);
			}
			return $elm$core$Result$Ok(answer);

		case 10:
			var result = _Json_runHelp(decoder.b, value);
			return (!$elm$core$Result$isOk(result))
				? result
				: _Json_runHelp(decoder.h(result.a), value);

		case 11:
			var errors = _List_Nil;
			for (var temp = decoder.g; temp.b; temp = temp.b) // WHILE_CONS
			{
				var result = _Json_runHelp(temp.a, value);
				if ($elm$core$Result$isOk(result))
				{
					return result;
				}
				errors = _List_Cons(result.a, errors);
			}
			return $elm$core$Result$Err($elm$json$Json$Decode$OneOf($elm$core$List$reverse(errors)));

		case 1:
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, decoder.a, _Json_wrap(value)));

		case 0:
			return $elm$core$Result$Ok(decoder.a);
	}
}

function _Json_runArrayDecoder(decoder, value, toElmValue)
{
	var len = value.length;
	var array = new Array(len);
	for (var i = 0; i < len; i++)
	{
		var result = _Json_runHelp(decoder, value[i]);
		if (!$elm$core$Result$isOk(result))
		{
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, i, result.a));
		}
		array[i] = result.a;
	}
	return $elm$core$Result$Ok(toElmValue(array));
}

function _Json_isArray(value)
{
	return Array.isArray(value) || (typeof FileList !== 'undefined' && value instanceof FileList);
}

function _Json_toElmArray(array)
{
	return A2($elm$core$Array$initialize, array.length, function(i) { return array[i]; });
}

function _Json_expecting(type, value)
{
	return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'Expecting ' + type, _Json_wrap(value)));
}


// EQUALITY

function _Json_equality(x, y)
{
	if (x === y)
	{
		return true;
	}

	if (x.$ !== y.$)
	{
		return false;
	}

	switch (x.$)
	{
		case 0:
		case 1:
			return x.a === y.a;

		case 2:
			return x.b === y.b;

		case 5:
			return x.c === y.c;

		case 3:
		case 4:
		case 8:
			return _Json_equality(x.b, y.b);

		case 6:
			return x.d === y.d && _Json_equality(x.b, y.b);

		case 7:
			return x.e === y.e && _Json_equality(x.b, y.b);

		case 9:
			return x.f === y.f && _Json_listEquality(x.g, y.g);

		case 10:
			return x.h === y.h && _Json_equality(x.b, y.b);

		case 11:
			return _Json_listEquality(x.g, y.g);
	}
}

function _Json_listEquality(aDecoders, bDecoders)
{
	var len = aDecoders.length;
	if (len !== bDecoders.length)
	{
		return false;
	}
	for (var i = 0; i < len; i++)
	{
		if (!_Json_equality(aDecoders[i], bDecoders[i]))
		{
			return false;
		}
	}
	return true;
}


// ENCODE

var _Json_encode = F2(function(indentLevel, value)
{
	return JSON.stringify(_Json_unwrap(value), null, indentLevel) + '';
});

function _Json_wrap_UNUSED(value) { return { $: 0, a: value }; }
function _Json_unwrap_UNUSED(value) { return value.a; }

function _Json_wrap(value) { return value; }
function _Json_unwrap(value) { return value; }

function _Json_emptyArray() { return []; }
function _Json_emptyObject() { return {}; }

var _Json_addField = F3(function(key, value, object)
{
	var unwrapped = _Json_unwrap(value);
	if (!(key === 'toJSON' && typeof unwrapped === 'function'))
	{
		object[key] = unwrapped;
	}
	return object;
});

function _Json_addEntry(func)
{
	return F2(function(entry, array)
	{
		array.push(_Json_unwrap(func(entry)));
		return array;
	});
}

var _Json_encodeNull = _Json_wrap(null);



// TASKS

function _Scheduler_succeed(value)
{
	return {
		$: 0,
		a: value
	};
}

function _Scheduler_fail(error)
{
	return {
		$: 1,
		a: error
	};
}

function _Scheduler_binding(callback)
{
	return {
		$: 2,
		b: callback,
		c: null
	};
}

var _Scheduler_andThen = F2(function(callback, task)
{
	return {
		$: 3,
		b: callback,
		d: task
	};
});

var _Scheduler_onError = F2(function(callback, task)
{
	return {
		$: 4,
		b: callback,
		d: task
	};
});

function _Scheduler_receive(callback)
{
	return {
		$: 5,
		b: callback
	};
}


// PROCESSES

var _Scheduler_guid = 0;

function _Scheduler_rawSpawn(task)
{
	var proc = {
		$: 0,
		e: _Scheduler_guid++,
		f: task,
		g: null,
		h: []
	};

	_Scheduler_enqueue(proc);

	return proc;
}

function _Scheduler_spawn(task)
{
	return _Scheduler_binding(function(callback) {
		callback(_Scheduler_succeed(_Scheduler_rawSpawn(task)));
	});
}

function _Scheduler_rawSend(proc, msg)
{
	proc.h.push(msg);
	_Scheduler_enqueue(proc);
}

var _Scheduler_send = F2(function(proc, msg)
{
	return _Scheduler_binding(function(callback) {
		_Scheduler_rawSend(proc, msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});

function _Scheduler_kill(proc)
{
	return _Scheduler_binding(function(callback) {
		var task = proc.f;
		if (task.$ === 2 && task.c)
		{
			task.c();
		}

		proc.f = null;

		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
}


/* STEP PROCESSES

type alias Process =
  { $ : tag
  , id : unique_id
  , root : Task
  , stack : null | { $: SUCCEED | FAIL, a: callback, b: stack }
  , mailbox : [msg]
  }

*/


var _Scheduler_working = false;
var _Scheduler_queue = [];


function _Scheduler_enqueue(proc)
{
	_Scheduler_queue.push(proc);
	if (_Scheduler_working)
	{
		return;
	}
	_Scheduler_working = true;
	while (proc = _Scheduler_queue.shift())
	{
		_Scheduler_step(proc);
	}
	_Scheduler_working = false;
}


function _Scheduler_step(proc)
{
	while (proc.f)
	{
		var rootTag = proc.f.$;
		if (rootTag === 0 || rootTag === 1)
		{
			while (proc.g && proc.g.$ !== rootTag)
			{
				proc.g = proc.g.i;
			}
			if (!proc.g)
			{
				return;
			}
			proc.f = proc.g.b(proc.f.a);
			proc.g = proc.g.i;
		}
		else if (rootTag === 2)
		{
			proc.f.c = proc.f.b(function(newRoot) {
				proc.f = newRoot;
				_Scheduler_enqueue(proc);
			});
			return;
		}
		else if (rootTag === 5)
		{
			if (proc.h.length === 0)
			{
				return;
			}
			proc.f = proc.f.b(proc.h.shift());
		}
		else // if (rootTag === 3 || rootTag === 4)
		{
			proc.g = {
				$: rootTag === 3 ? 0 : 1,
				b: proc.f.b,
				i: proc.g
			};
			proc.f = proc.f.d;
		}
	}
}



function _Process_sleep(time)
{
	return _Scheduler_binding(function(callback) {
		var id = setTimeout(function() {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}, time);

		return function() { clearTimeout(id); };
	});
}




// PROGRAMS


var _Platform_worker = F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.aq,
		impl.aG,
		impl.aB,
		function() { return function() {} }
	);
});



// INITIALIZE A PROGRAM


function _Platform_initialize(flagDecoder, args, init, update, subscriptions, stepperBuilder)
{
	var result = A2(_Json_run, flagDecoder, _Json_wrap(args ? args['flags'] : undefined));
	$elm$core$Result$isOk(result) || _Debug_crash(2 /**_UNUSED/, _Json_errorToString(result.a) /**/);
	var managers = {};
	var initPair = init(result.a);
	var model = initPair.a;
	var stepper = stepperBuilder(sendToApp, model);
	var ports = _Platform_setupEffects(managers, sendToApp);

	function sendToApp(msg, viewMetadata)
	{
		var pair = A2(update, msg, model);
		stepper(model = pair.a, viewMetadata);
		_Platform_enqueueEffects(managers, pair.b, subscriptions(model));
	}

	_Platform_enqueueEffects(managers, initPair.b, subscriptions(model));

	return ports ? { ports: ports } : {};
}



// TRACK PRELOADS
//
// This is used by code in elm/browser and elm/http
// to register any HTTP requests that are triggered by init.
//


var _Platform_preload;


function _Platform_registerPreload(url)
{
	_Platform_preload.add(url);
}



// EFFECT MANAGERS


var _Platform_effectManagers = {};


function _Platform_setupEffects(managers, sendToApp)
{
	var ports;

	// setup all necessary effect managers
	for (var key in _Platform_effectManagers)
	{
		var manager = _Platform_effectManagers[key];

		if (manager.a)
		{
			ports = ports || {};
			ports[key] = manager.a(key, sendToApp);
		}

		managers[key] = _Platform_instantiateManager(manager, sendToApp);
	}

	return ports;
}


function _Platform_createManager(init, onEffects, onSelfMsg, cmdMap, subMap)
{
	return {
		b: init,
		c: onEffects,
		d: onSelfMsg,
		e: cmdMap,
		f: subMap
	};
}


function _Platform_instantiateManager(info, sendToApp)
{
	var router = {
		g: sendToApp,
		h: undefined
	};

	var onEffects = info.c;
	var onSelfMsg = info.d;
	var cmdMap = info.e;
	var subMap = info.f;

	function loop(state)
	{
		return A2(_Scheduler_andThen, loop, _Scheduler_receive(function(msg)
		{
			var value = msg.a;

			if (msg.$ === 0)
			{
				return A3(onSelfMsg, router, value, state);
			}

			return cmdMap && subMap
				? A4(onEffects, router, value.i, value.j, state)
				: A3(onEffects, router, cmdMap ? value.i : value.j, state);
		}));
	}

	return router.h = _Scheduler_rawSpawn(A2(_Scheduler_andThen, loop, info.b));
}



// ROUTING


var _Platform_sendToApp = F2(function(router, msg)
{
	return _Scheduler_binding(function(callback)
	{
		router.g(msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


var _Platform_sendToSelf = F2(function(router, msg)
{
	return A2(_Scheduler_send, router.h, {
		$: 0,
		a: msg
	});
});



// BAGS


function _Platform_leaf(home)
{
	return function(value)
	{
		return {
			$: 1,
			k: home,
			l: value
		};
	};
}


function _Platform_batch(list)
{
	return {
		$: 2,
		m: list
	};
}


var _Platform_map = F2(function(tagger, bag)
{
	return {
		$: 3,
		n: tagger,
		o: bag
	}
});



// PIPE BAGS INTO EFFECT MANAGERS
//
// Effects must be queued!
//
// Say your init contains a synchronous command, like Time.now or Time.here
//
//   - This will produce a batch of effects (FX_1)
//   - The synchronous task triggers the subsequent `update` call
//   - This will produce a batch of effects (FX_2)
//
// If we just start dispatching FX_2, subscriptions from FX_2 can be processed
// before subscriptions from FX_1. No good! Earlier versions of this code had
// this problem, leading to these reports:
//
//   https://github.com/elm/core/issues/980
//   https://github.com/elm/core/pull/981
//   https://github.com/elm/compiler/issues/1776
//
// The queue is necessary to avoid ordering issues for synchronous commands.


// Why use true/false here? Why not just check the length of the queue?
// The goal is to detect "are we currently dispatching effects?" If we
// are, we need to bail and let the ongoing while loop handle things.
//
// Now say the queue has 1 element. When we dequeue the final element,
// the queue will be empty, but we are still actively dispatching effects.
// So you could get queue jumping in a really tricky category of cases.
//
var _Platform_effectsQueue = [];
var _Platform_effectsActive = false;


function _Platform_enqueueEffects(managers, cmdBag, subBag)
{
	_Platform_effectsQueue.push({ p: managers, q: cmdBag, r: subBag });

	if (_Platform_effectsActive) return;

	_Platform_effectsActive = true;
	for (var fx; fx = _Platform_effectsQueue.shift(); )
	{
		_Platform_dispatchEffects(fx.p, fx.q, fx.r);
	}
	_Platform_effectsActive = false;
}


function _Platform_dispatchEffects(managers, cmdBag, subBag)
{
	var effectsDict = {};
	_Platform_gatherEffects(true, cmdBag, effectsDict, null);
	_Platform_gatherEffects(false, subBag, effectsDict, null);

	for (var home in managers)
	{
		_Scheduler_rawSend(managers[home], {
			$: 'fx',
			a: effectsDict[home] || { i: _List_Nil, j: _List_Nil }
		});
	}
}


function _Platform_gatherEffects(isCmd, bag, effectsDict, taggers)
{
	switch (bag.$)
	{
		case 1:
			var home = bag.k;
			var effect = _Platform_toEffect(isCmd, home, taggers, bag.l);
			effectsDict[home] = _Platform_insert(isCmd, effect, effectsDict[home]);
			return;

		case 2:
			for (var list = bag.m; list.b; list = list.b) // WHILE_CONS
			{
				_Platform_gatherEffects(isCmd, list.a, effectsDict, taggers);
			}
			return;

		case 3:
			_Platform_gatherEffects(isCmd, bag.o, effectsDict, {
				s: bag.n,
				t: taggers
			});
			return;
	}
}


function _Platform_toEffect(isCmd, home, taggers, value)
{
	function applyTaggers(x)
	{
		for (var temp = taggers; temp; temp = temp.t)
		{
			x = temp.s(x);
		}
		return x;
	}

	var map = isCmd
		? _Platform_effectManagers[home].e
		: _Platform_effectManagers[home].f;

	return A2(map, applyTaggers, value)
}


function _Platform_insert(isCmd, newEffect, effects)
{
	effects = effects || { i: _List_Nil, j: _List_Nil };

	isCmd
		? (effects.i = _List_Cons(newEffect, effects.i))
		: (effects.j = _List_Cons(newEffect, effects.j));

	return effects;
}



// PORTS


function _Platform_checkPortName(name)
{
	if (_Platform_effectManagers[name])
	{
		_Debug_crash(3, name)
	}
}



// OUTGOING PORTS


function _Platform_outgoingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		e: _Platform_outgoingPortMap,
		u: converter,
		a: _Platform_setupOutgoingPort
	};
	return _Platform_leaf(name);
}


var _Platform_outgoingPortMap = F2(function(tagger, value) { return value; });


function _Platform_setupOutgoingPort(name)
{
	var subs = [];
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Process_sleep(0);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, cmdList, state)
	{
		for ( ; cmdList.b; cmdList = cmdList.b) // WHILE_CONS
		{
			// grab a separate reference to subs in case unsubscribe is called
			var currentSubs = subs;
			var value = _Json_unwrap(converter(cmdList.a));
			for (var i = 0; i < currentSubs.length; i++)
			{
				currentSubs[i](value);
			}
		}
		return init;
	});

	// PUBLIC API

	function subscribe(callback)
	{
		subs.push(callback);
	}

	function unsubscribe(callback)
	{
		// copy subs into a new array in case unsubscribe is called within a
		// subscribed callback
		subs = subs.slice();
		var index = subs.indexOf(callback);
		if (index >= 0)
		{
			subs.splice(index, 1);
		}
	}

	return {
		subscribe: subscribe,
		unsubscribe: unsubscribe
	};
}



// INCOMING PORTS


function _Platform_incomingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		f: _Platform_incomingPortMap,
		u: converter,
		a: _Platform_setupIncomingPort
	};
	return _Platform_leaf(name);
}


var _Platform_incomingPortMap = F2(function(tagger, finalTagger)
{
	return function(value)
	{
		return tagger(finalTagger(value));
	};
});


function _Platform_setupIncomingPort(name, sendToApp)
{
	var subs = _List_Nil;
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Scheduler_succeed(null);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, subList, state)
	{
		subs = subList;
		return init;
	});

	// PUBLIC API

	function send(incomingValue)
	{
		var result = A2(_Json_run, converter, _Json_wrap(incomingValue));

		$elm$core$Result$isOk(result) || _Debug_crash(4, name, result.a);

		var value = result.a;
		for (var temp = subs; temp.b; temp = temp.b) // WHILE_CONS
		{
			sendToApp(temp.a(value));
		}
	}

	return { send: send };
}



// EXPORT ELM MODULES
//
// Have DEBUG and PROD versions so that we can (1) give nicer errors in
// debug mode and (2) not pay for the bits needed for that in prod mode.
//


function _Platform_export(exports)
{
	scope['Elm']
		? _Platform_mergeExportsProd(scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsProd(obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6)
				: _Platform_mergeExportsProd(obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}


function _Platform_export_UNUSED(exports)
{
	scope['Elm']
		? _Platform_mergeExportsDebug('Elm', scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsDebug(moduleName, obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6, moduleName)
				: _Platform_mergeExportsDebug(moduleName + '.' + name, obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}



var _Bitwise_and = F2(function(a, b)
{
	return a & b;
});

var _Bitwise_or = F2(function(a, b)
{
	return a | b;
});

var _Bitwise_xor = F2(function(a, b)
{
	return a ^ b;
});

function _Bitwise_complement(a)
{
	return ~a;
};

var _Bitwise_shiftLeftBy = F2(function(offset, a)
{
	return a << offset;
});

var _Bitwise_shiftRightBy = F2(function(offset, a)
{
	return a >> offset;
});

var _Bitwise_shiftRightZfBy = F2(function(offset, a)
{
	return a >>> offset;
});



function _Time_now(millisToPosix)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(millisToPosix(Date.now())));
	});
}

var _Time_setInterval = F2(function(interval, task)
{
	return _Scheduler_binding(function(callback)
	{
		var id = setInterval(function() { _Scheduler_rawSpawn(task); }, interval);
		return function() { clearInterval(id); };
	});
});

function _Time_here()
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(
			A2($elm$time$Time$customZone, -(new Date().getTimezoneOffset()), _List_Nil)
		));
	});
}


function _Time_getZoneName()
{
	return _Scheduler_binding(function(callback)
	{
		try
		{
			var name = $elm$time$Time$Name(Intl.DateTimeFormat().resolvedOptions().timeZone);
		}
		catch (e)
		{
			var name = $elm$time$Time$Offset(new Date().getTimezoneOffset());
		}
		callback(_Scheduler_succeed(name));
	});
}
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$LT = 0;
var $elm$core$List$cons = _List_cons;
var $elm$core$Elm$JsArray$foldr = _JsArray_foldr;
var $elm$core$Array$foldr = F3(
	function (func, baseCase, _v0) {
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = F2(
			function (node, acc) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldr, helper, acc, subTree);
				} else {
					var values = node.a;
					return A3($elm$core$Elm$JsArray$foldr, func, acc, values);
				}
			});
		return A3(
			$elm$core$Elm$JsArray$foldr,
			helper,
			A3($elm$core$Elm$JsArray$foldr, func, baseCase, tail),
			tree);
	});
var $elm$core$Array$toList = function (array) {
	return A3($elm$core$Array$foldr, $elm$core$List$cons, _List_Nil, array);
};
var $elm$core$Dict$foldr = F3(
	function (func, acc, t) {
		foldr:
		while (true) {
			if (t.$ === -2) {
				return acc;
			} else {
				var key = t.b;
				var value = t.c;
				var left = t.d;
				var right = t.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldr, func, acc, right)),
					$temp$t = left;
				func = $temp$func;
				acc = $temp$acc;
				t = $temp$t;
				continue foldr;
			}
		}
	});
var $elm$core$Dict$toList = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, list) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(key, value),
					list);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Dict$keys = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, keyList) {
				return A2($elm$core$List$cons, key, keyList);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Set$toList = function (_v0) {
	var dict = _v0;
	return $elm$core$Dict$keys(dict);
};
var $elm$core$Basics$GT = 2;
var $elm$core$Result$Err = function (a) {
	return {$: 1, a: a};
};
var $elm$json$Json$Decode$Failure = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $elm$json$Json$Decode$Field = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$json$Json$Decode$Index = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $elm$core$Result$Ok = function (a) {
	return {$: 0, a: a};
};
var $elm$json$Json$Decode$OneOf = function (a) {
	return {$: 2, a: a};
};
var $elm$core$Basics$False = 1;
var $elm$core$Basics$add = _Basics_add;
var $elm$core$Maybe$Just = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Maybe$Nothing = {$: 1};
var $elm$core$String$all = _String_all;
var $elm$core$Basics$and = _Basics_and;
var $elm$core$Basics$append = _Utils_append;
var $elm$json$Json$Encode$encode = _Json_encode;
var $elm$core$String$fromInt = _String_fromNumber;
var $elm$core$String$join = F2(
	function (sep, chunks) {
		return A2(
			_String_join,
			sep,
			_List_toArray(chunks));
	});
var $elm$core$String$split = F2(
	function (sep, string) {
		return _List_fromArray(
			A2(_String_split, sep, string));
	});
var $elm$json$Json$Decode$indent = function (str) {
	return A2(
		$elm$core$String$join,
		'\u000A    ',
		A2($elm$core$String$split, '\u000A', str));
};
var $elm$core$List$foldl = F3(
	function (func, acc, list) {
		foldl:
		while (true) {
			if (!list.b) {
				return acc;
			} else {
				var x = list.a;
				var xs = list.b;
				var $temp$func = func,
					$temp$acc = A2(func, x, acc),
					$temp$list = xs;
				func = $temp$func;
				acc = $temp$acc;
				list = $temp$list;
				continue foldl;
			}
		}
	});
var $elm$core$List$length = function (xs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, i) {
				return i + 1;
			}),
		0,
		xs);
};
var $elm$core$List$map2 = _List_map2;
var $elm$core$Basics$le = _Utils_le;
var $elm$core$Basics$sub = _Basics_sub;
var $elm$core$List$rangeHelp = F3(
	function (lo, hi, list) {
		rangeHelp:
		while (true) {
			if (_Utils_cmp(lo, hi) < 1) {
				var $temp$lo = lo,
					$temp$hi = hi - 1,
					$temp$list = A2($elm$core$List$cons, hi, list);
				lo = $temp$lo;
				hi = $temp$hi;
				list = $temp$list;
				continue rangeHelp;
			} else {
				return list;
			}
		}
	});
var $elm$core$List$range = F2(
	function (lo, hi) {
		return A3($elm$core$List$rangeHelp, lo, hi, _List_Nil);
	});
var $elm$core$List$indexedMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$map2,
			f,
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(xs) - 1),
			xs);
	});
var $elm$core$Char$toCode = _Char_toCode;
var $elm$core$Char$isLower = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (97 <= code) && (code <= 122);
};
var $elm$core$Char$isUpper = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 90) && (65 <= code);
};
var $elm$core$Basics$or = _Basics_or;
var $elm$core$Char$isAlpha = function (_char) {
	return $elm$core$Char$isLower(_char) || $elm$core$Char$isUpper(_char);
};
var $elm$core$Char$isDigit = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 57) && (48 <= code);
};
var $elm$core$Char$isAlphaNum = function (_char) {
	return $elm$core$Char$isLower(_char) || ($elm$core$Char$isUpper(_char) || $elm$core$Char$isDigit(_char));
};
var $elm$core$List$reverse = function (list) {
	return A3($elm$core$List$foldl, $elm$core$List$cons, _List_Nil, list);
};
var $elm$core$String$uncons = _String_uncons;
var $elm$json$Json$Decode$errorOneOf = F2(
	function (i, error) {
		return '\u000A\u000A(' + ($elm$core$String$fromInt(i + 1) + (') ' + $elm$json$Json$Decode$indent(
			$elm$json$Json$Decode$errorToString(error))));
	});
var $elm$json$Json$Decode$errorToString = function (error) {
	return A2($elm$json$Json$Decode$errorToStringHelp, error, _List_Nil);
};
var $elm$json$Json$Decode$errorToStringHelp = F2(
	function (error, context) {
		errorToStringHelp:
		while (true) {
			switch (error.$) {
				case 0:
					var f = error.a;
					var err = error.b;
					var isSimple = function () {
						var _v1 = $elm$core$String$uncons(f);
						if (_v1.$ === 1) {
							return false;
						} else {
							var _v2 = _v1.a;
							var _char = _v2.a;
							var rest = _v2.b;
							return $elm$core$Char$isAlpha(_char) && A2($elm$core$String$all, $elm$core$Char$isAlphaNum, rest);
						}
					}();
					var fieldName = isSimple ? ('.' + f) : ('[\u0027' + (f + '\u0027]'));
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, fieldName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 1:
					var i = error.a;
					var err = error.b;
					var indexName = '[' + ($elm$core$String$fromInt(i) + ']');
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, indexName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 2:
					var errors = error.a;
					if (!errors.b) {
						return 'Ran into a Json.Decode.oneOf with no possibilities' + function () {
							if (!context.b) {
								return '!';
							} else {
								return ' at json' + A2(
									$elm$core$String$join,
									'',
									$elm$core$List$reverse(context));
							}
						}();
					} else {
						if (!errors.b.b) {
							var err = errors.a;
							var $temp$error = err,
								$temp$context = context;
							error = $temp$error;
							context = $temp$context;
							continue errorToStringHelp;
						} else {
							var starter = function () {
								if (!context.b) {
									return 'Json.Decode.oneOf';
								} else {
									return 'The Json.Decode.oneOf at json' + A2(
										$elm$core$String$join,
										'',
										$elm$core$List$reverse(context));
								}
							}();
							var introduction = starter + (' failed in the following ' + ($elm$core$String$fromInt(
								$elm$core$List$length(errors)) + ' ways:'));
							return A2(
								$elm$core$String$join,
								'\u000A\u000A',
								A2(
									$elm$core$List$cons,
									introduction,
									A2($elm$core$List$indexedMap, $elm$json$Json$Decode$errorOneOf, errors)));
						}
					}
				default:
					var msg = error.a;
					var json = error.b;
					var introduction = function () {
						if (!context.b) {
							return 'Problem with the given value:\u000A\u000A';
						} else {
							return 'Problem with the value at json' + (A2(
								$elm$core$String$join,
								'',
								$elm$core$List$reverse(context)) + ':\u000A\u000A    ');
						}
					}();
					return introduction + ($elm$json$Json$Decode$indent(
						A2($elm$json$Json$Encode$encode, 4, json)) + ('\u000A\u000A' + msg));
			}
		}
	});
var $elm$core$Array$branchFactor = 32;
var $elm$core$Array$Array_elm_builtin = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $elm$core$Elm$JsArray$empty = _JsArray_empty;
var $elm$core$Basics$ceiling = _Basics_ceiling;
var $elm$core$Basics$fdiv = _Basics_fdiv;
var $elm$core$Basics$logBase = F2(
	function (base, number) {
		return _Basics_log(number) / _Basics_log(base);
	});
var $elm$core$Basics$toFloat = _Basics_toFloat;
var $elm$core$Array$shiftStep = $elm$core$Basics$ceiling(
	A2($elm$core$Basics$logBase, 2, $elm$core$Array$branchFactor));
var $elm$core$Array$empty = A4($elm$core$Array$Array_elm_builtin, 0, $elm$core$Array$shiftStep, $elm$core$Elm$JsArray$empty, $elm$core$Elm$JsArray$empty);
var $elm$core$Elm$JsArray$initialize = _JsArray_initialize;
var $elm$core$Array$Leaf = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$apL = F2(
	function (f, x) {
		return f(x);
	});
var $elm$core$Basics$apR = F2(
	function (x, f) {
		return f(x);
	});
var $elm$core$Basics$eq = _Utils_equal;
var $elm$core$Basics$floor = _Basics_floor;
var $elm$core$Elm$JsArray$length = _JsArray_length;
var $elm$core$Basics$gt = _Utils_gt;
var $elm$core$Basics$max = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) > 0) ? x : y;
	});
var $elm$core$Basics$mul = _Basics_mul;
var $elm$core$Array$SubTree = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Elm$JsArray$initializeFromList = _JsArray_initializeFromList;
var $elm$core$Array$compressNodes = F2(
	function (nodes, acc) {
		compressNodes:
		while (true) {
			var _v0 = A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodes);
			var node = _v0.a;
			var remainingNodes = _v0.b;
			var newAcc = A2(
				$elm$core$List$cons,
				$elm$core$Array$SubTree(node),
				acc);
			if (!remainingNodes.b) {
				return $elm$core$List$reverse(newAcc);
			} else {
				var $temp$nodes = remainingNodes,
					$temp$acc = newAcc;
				nodes = $temp$nodes;
				acc = $temp$acc;
				continue compressNodes;
			}
		}
	});
var $elm$core$Tuple$first = function (_v0) {
	var x = _v0.a;
	return x;
};
var $elm$core$Array$treeFromBuilder = F2(
	function (nodeList, nodeListSize) {
		treeFromBuilder:
		while (true) {
			var newNodeSize = $elm$core$Basics$ceiling(nodeListSize / $elm$core$Array$branchFactor);
			if (newNodeSize === 1) {
				return A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodeList).a;
			} else {
				var $temp$nodeList = A2($elm$core$Array$compressNodes, nodeList, _List_Nil),
					$temp$nodeListSize = newNodeSize;
				nodeList = $temp$nodeList;
				nodeListSize = $temp$nodeListSize;
				continue treeFromBuilder;
			}
		}
	});
var $elm$core$Array$builderToArray = F2(
	function (reverseNodeList, builder) {
		if (!builder.a) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.b),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.b);
		} else {
			var treeLen = builder.a * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.c) : builder.c;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.a);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.b) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.b);
		}
	});
var $elm$core$Basics$idiv = _Basics_idiv;
var $elm$core$Basics$lt = _Utils_lt;
var $elm$core$Array$initializeHelp = F5(
	function (fn, fromIndex, len, nodeList, tail) {
		initializeHelp:
		while (true) {
			if (fromIndex < 0) {
				return A2(
					$elm$core$Array$builderToArray,
					false,
					{c: nodeList, a: (len / $elm$core$Array$branchFactor) | 0, b: tail});
			} else {
				var leaf = $elm$core$Array$Leaf(
					A3($elm$core$Elm$JsArray$initialize, $elm$core$Array$branchFactor, fromIndex, fn));
				var $temp$fn = fn,
					$temp$fromIndex = fromIndex - $elm$core$Array$branchFactor,
					$temp$len = len,
					$temp$nodeList = A2($elm$core$List$cons, leaf, nodeList),
					$temp$tail = tail;
				fn = $temp$fn;
				fromIndex = $temp$fromIndex;
				len = $temp$len;
				nodeList = $temp$nodeList;
				tail = $temp$tail;
				continue initializeHelp;
			}
		}
	});
var $elm$core$Basics$remainderBy = _Basics_remainderBy;
var $elm$core$Array$initialize = F2(
	function (len, fn) {
		if (len <= 0) {
			return $elm$core$Array$empty;
		} else {
			var tailLen = len % $elm$core$Array$branchFactor;
			var tail = A3($elm$core$Elm$JsArray$initialize, tailLen, len - tailLen, fn);
			var initialFromIndex = (len - tailLen) - $elm$core$Array$branchFactor;
			return A5($elm$core$Array$initializeHelp, fn, initialFromIndex, len, _List_Nil, tail);
		}
	});
var $elm$core$Basics$True = 0;
var $elm$core$Result$isOk = function (result) {
	if (!result.$) {
		return true;
	} else {
		return false;
	}
};
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $elm$core$Platform$Sub$batch = _Platform_batch;
var $elm$core$Platform$Sub$none = $elm$core$Platform$Sub$batch(_List_Nil);
var $author$project$TeaUI$Internal$Runtime$Command = function (a) {
	return {$: 2, a: a};
};
var $author$project$TeaUI$Internal$Protocol$Flags = F4(
	function (protocol, width, height, app) {
		return {ah: app, ao: height, aw: protocol, aJ: width};
	});
var $elm$json$Json$Decode$field = _Json_decodeField;
var $elm$core$List$foldrHelper = F4(
	function (fn, acc, ctr, ls) {
		if (!ls.b) {
			return acc;
		} else {
			var a = ls.a;
			var r1 = ls.b;
			if (!r1.b) {
				return A2(fn, a, acc);
			} else {
				var b = r1.a;
				var r2 = r1.b;
				if (!r2.b) {
					return A2(
						fn,
						a,
						A2(fn, b, acc));
				} else {
					var c = r2.a;
					var r3 = r2.b;
					if (!r3.b) {
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(fn, c, acc)));
					} else {
						var d = r3.a;
						var r4 = r3.b;
						var res = (ctr > 500) ? A3(
							$elm$core$List$foldl,
							fn,
							acc,
							$elm$core$List$reverse(r4)) : A4($elm$core$List$foldrHelper, fn, acc, ctr + 1, r4);
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(
									fn,
									c,
									A2(fn, d, res))));
					}
				}
			}
		}
	});
var $elm$core$List$foldr = F3(
	function (fn, acc, ls) {
		return A4($elm$core$List$foldrHelper, fn, acc, 0, ls);
	});
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $elm$json$Json$Decode$map4 = _Json_map4;
var $elm$json$Json$Encode$null = _Json_encodeNull;
var $elm$json$Json$Decode$oneOf = _Json_oneOf;
var $elm$json$Json$Decode$succeed = _Json_succeed;
var $elm$json$Json$Decode$value = _Json_decodeValue;
var $author$project$TeaUI$Internal$Protocol$decodeFlags = A5(
	$elm$json$Json$Decode$map4,
	$author$project$TeaUI$Internal$Protocol$Flags,
	A2(
		$elm$json$Json$Decode$at,
		_List_fromArray(
			['teaui', 'protocol']),
		$elm$json$Json$Decode$int),
	A2(
		$elm$json$Json$Decode$at,
		_List_fromArray(
			['teaui', 'width']),
		$elm$json$Json$Decode$int),
	A2(
		$elm$json$Json$Decode$at,
		_List_fromArray(
			['teaui', 'height']),
		$elm$json$Json$Decode$int),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'app', $elm$json$Json$Decode$value),
				$elm$json$Json$Decode$succeed($elm$json$Json$Encode$null)
			])));
var $elm$json$Json$Decode$decodeValue = _Json_run;
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $author$project$TeaUI$Internal$Runtime$Failed = function (a) {
	return {$: 1, a: a};
};
var $elm$json$Json$Encode$object = function (pairs) {
	return _Json_wrap(
		A3(
			$elm$core$List$foldl,
			F2(
				function (_v0, obj) {
					var k = _v0.a;
					var v = _v0.b;
					return A3(_Json_addField, k, v, obj);
				}),
			_Json_emptyObject(0),
			pairs));
};
var $elm$json$Json$Encode$string = _Json_wrap;
var $author$project$TeaUI$Internal$Protocol$encodeError = function (message) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'type',
				$elm$json$Json$Encode$string('error')),
				_Utils_Tuple2(
				'message',
				$elm$json$Json$Encode$string(message))
			]));
};
var $elm$core$Basics$identity = function (x) {
	return x;
};
var $author$project$TeaUI$Internal$Ports$teauiOut = _Platform_outgoingPort('teauiOut', $elm$core$Basics$identity);
var $author$project$TeaUI$Internal$Runtime$fail = function (message) {
	return _Utils_Tuple2(
		$author$project$TeaUI$Internal$Runtime$Failed(message),
		$author$project$TeaUI$Internal$Ports$teauiOut(
			$author$project$TeaUI$Internal$Protocol$encodeError(message)));
};
var $elm$core$Basics$neq = _Utils_notEqual;
var $author$project$TeaUI$Internal$Runtime$App = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $author$project$TeaUI$Internal$Runtime$Frame = F4(
	function (x, y, width, height) {
		return {ao: height, aJ: width, aK: x, aL: y};
	});
var $author$project$TeaUI$Internal$Runtime$decodeFrame = A5(
	$elm$json$Json$Decode$map4,
	$author$project$TeaUI$Internal$Runtime$Frame,
	A2($elm$json$Json$Decode$field, 'x', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'y', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'width', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'height', $elm$json$Json$Decode$int));
var $elm$json$Json$Encode$int = _Json_wrap;
var $author$project$TeaUI$Internal$Protocol$encodeExit = function (code) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'type',
				$elm$json$Json$Encode$string('exit')),
				_Utils_Tuple2(
				'code',
				$elm$json$Json$Encode$int(code))
			]));
};
var $author$project$TeaUI$Internal$Protocol$encodeFocus = function (id) {
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'type',
				$elm$json$Json$Encode$string('command')),
				_Utils_Tuple2(
				'name',
				$elm$json$Json$Encode$string('focus')),
				_Utils_Tuple2(
				'id',
				$elm$json$Json$Encode$string(id))
			]));
};
var $author$project$TeaUI$Internal$Protocol$encodeQuery = function (_v0) {
	var id = _v0.k;
	var name = _v0.x;
	var qid = _v0.ab;
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'type',
				$elm$json$Json$Encode$string('query')),
				_Utils_Tuple2(
				'qid',
				$elm$json$Json$Encode$int(qid)),
				_Utils_Tuple2(
				'name',
				$elm$json$Json$Encode$string(name)),
				_Utils_Tuple2(
				'id',
				$elm$json$Json$Encode$string(id))
			]));
};
var $elm$core$Dict$Black = 1;
var $elm$core$Dict$RBNode_elm_builtin = F5(
	function (a, b, c, d, e) {
		return {$: -1, a: a, b: b, c: c, d: d, e: e};
	});
var $elm$core$Dict$Red = 0;
var $elm$core$Dict$balance = F5(
	function (color, key, value, left, right) {
		if ((right.$ === -1) && (!right.a)) {
			var _v1 = right.a;
			var rK = right.b;
			var rV = right.c;
			var rLeft = right.d;
			var rRight = right.e;
			if ((left.$ === -1) && (!left.a)) {
				var _v3 = left.a;
				var lK = left.b;
				var lV = left.c;
				var lLeft = left.d;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					key,
					value,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					rK,
					rV,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, left, rLeft),
					rRight);
			}
		} else {
			if ((((left.$ === -1) && (!left.a)) && (left.d.$ === -1)) && (!left.d.a)) {
				var _v5 = left.a;
				var lK = left.b;
				var lV = left.c;
				var _v6 = left.d;
				var _v7 = _v6.a;
				var llK = _v6.b;
				var llV = _v6.c;
				var llLeft = _v6.d;
				var llRight = _v6.e;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					lK,
					lV,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, key, value, lRight, right));
			} else {
				return A5($elm$core$Dict$RBNode_elm_builtin, color, key, value, left, right);
			}
		}
	});
var $elm$core$Basics$compare = _Utils_compare;
var $elm$core$Dict$insertHelp = F3(
	function (key, value, dict) {
		if (dict.$ === -2) {
			return A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, $elm$core$Dict$RBEmpty_elm_builtin, $elm$core$Dict$RBEmpty_elm_builtin);
		} else {
			var nColor = dict.a;
			var nKey = dict.b;
			var nValue = dict.c;
			var nLeft = dict.d;
			var nRight = dict.e;
			var _v1 = A2($elm$core$Basics$compare, key, nKey);
			switch (_v1) {
				case 0:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						A3($elm$core$Dict$insertHelp, key, value, nLeft),
						nRight);
				case 1:
					return A5($elm$core$Dict$RBNode_elm_builtin, nColor, nKey, value, nLeft, nRight);
				default:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						nLeft,
						A3($elm$core$Dict$insertHelp, key, value, nRight));
			}
		}
	});
var $elm$core$Dict$insert = F3(
	function (key, value, dict) {
		var _v0 = A3($elm$core$Dict$insertHelp, key, value, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $elm$json$Json$Decode$map = _Json_map1;
var $elm$core$Platform$Cmd$map = _Platform_map;
var $elm$core$Tuple$mapSecond = F2(
	function (func, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		return _Utils_Tuple2(
			x,
			func(y));
	});
var $elm$json$Json$Decode$null = _Json_decodeNull;
var $elm$json$Json$Decode$nullable = function (decoder) {
	return $elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				$elm$json$Json$Decode$null($elm$core$Maybe$Nothing),
				A2($elm$json$Json$Decode$map, $elm$core$Maybe$Just, decoder)
			]));
};
var $author$project$TeaUI$Internal$Runtime$performEffect = F2(
	function (effect, state) {
		switch (effect.$) {
			case 0:
				return _Utils_Tuple2(state, $elm$core$Platform$Cmd$none);
			case 1:
				var effects = effect.a;
				return A2(
					$elm$core$Tuple$mapSecond,
					A2($elm$core$Basics$composeR, $elm$core$List$reverse, $elm$core$Platform$Cmd$batch),
					A3(
						$elm$core$List$foldl,
						F2(
							function (each, _v1) {
								var current = _v1.a;
								var cmds = _v1.b;
								var _v2 = A2($author$project$TeaUI$Internal$Runtime$performEffect, each, current);
								var next = _v2.a;
								var cmd = _v2.b;
								return _Utils_Tuple2(
									next,
									A2($elm$core$List$cons, cmd, cmds));
							}),
						_Utils_Tuple2(state, _List_Nil),
						effects));
			case 2:
				var cmd = effect.a;
				return _Utils_Tuple2(
					state,
					A2($elm$core$Platform$Cmd$map, $author$project$TeaUI$Internal$Runtime$App, cmd));
			case 3:
				var code = effect.a;
				return _Utils_Tuple2(
					state,
					$author$project$TeaUI$Internal$Ports$teauiOut(
						$author$project$TeaUI$Internal$Protocol$encodeExit(code)));
			case 4:
				var id = effect.a;
				return _Utils_Tuple2(
					state,
					$author$project$TeaUI$Internal$Ports$teauiOut(
						$author$project$TeaUI$Internal$Protocol$encodeFocus(id)));
			default:
				var id = effect.a;
				var toMsg = effect.b;
				var qid = state.y + 1;
				return _Utils_Tuple2(
					_Utils_update(
						state,
						{
							y: qid,
							f: A3(
								$elm$core$Dict$insert,
								qid,
								A2(
									$elm$json$Json$Decode$map,
									toMsg,
									$elm$json$Json$Decode$nullable($author$project$TeaUI$Internal$Runtime$decodeFrame)),
								state.f)
						}),
					$author$project$TeaUI$Internal$Ports$teauiOut(
						$author$project$TeaUI$Internal$Protocol$encodeQuery(
							{k: id, x: 'measure', ab: qid})));
		}
	});
var $author$project$TeaUI$Internal$Runtime$perform = F3(
	function (config, effect, state) {
		return A2(
			$author$project$TeaUI$Internal$Runtime$performEffect,
			config.au(effect),
			state);
	});
var $author$project$TeaUI$Internal$Runtime$Running = function (a) {
	return {$: 0, a: a};
};
var $author$project$TeaUI$Internal$Protocol$encodeRender = function (_v0) {
	var tree = _v0.aF;
	var ack = _v0.af;
	var gen = _v0.X;
	return $elm$json$Json$Encode$object(
		_List_fromArray(
			[
				_Utils_Tuple2(
				'type',
				$elm$json$Json$Encode$string('render')),
				_Utils_Tuple2(
				'gen',
				$elm$json$Json$Encode$int(gen)),
				_Utils_Tuple2(
				'ack',
				$elm$json$Json$Encode$int(ack)),
				_Utils_Tuple2('tree', tree)
			]));
};
var $elm$core$List$maybeCons = F3(
	function (f, mx, xs) {
		var _v0 = f(mx);
		if (!_v0.$) {
			var x = _v0.a;
			return A2($elm$core$List$cons, x, xs);
		} else {
			return xs;
		}
	});
var $elm$core$List$filterMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			$elm$core$List$maybeCons(f),
			_List_Nil,
			xs);
	});
var $elm$core$Dict$fromList = function (assocs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, dict) {
				var key = _v0.a;
				var value = _v0.b;
				return A3($elm$core$Dict$insert, key, value, dict);
			}),
		$elm$core$Dict$empty,
		assocs);
};
var $elm$json$Json$Encode$list = F2(
	function (func, entries) {
		return _Json_wrap(
			A3(
				$elm$core$List$foldl,
				_Json_addEntry(func),
				_Json_emptyArray(0),
				entries));
	});
var $elm$core$Maybe$map = F2(
	function (f, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return $elm$core$Maybe$Just(
				f(value));
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$core$List$isEmpty = function (xs) {
	if (!xs.b) {
		return true;
	} else {
		return false;
	}
};
var $author$project$TeaUI$Internal$Protocol$nonEmpty = F3(
	function (name, value, list) {
		return $elm$core$List$isEmpty(list) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
			_Utils_Tuple2(name, value));
	});
var $elm$core$List$map = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, acc) {
					return A2(
						$elm$core$List$cons,
						f(x),
						acc);
				}),
			_List_Nil,
			xs);
	});
var $author$project$TeaUI$Internal$Protocol$pathKey = function (path) {
	return A2(
		$elm$core$String$join,
		'.',
		A2($elm$core$List$map, $elm$core$String$fromInt, path));
};
var $author$project$TeaUI$Internal$Protocol$encodeHelp = F3(
	function (reversedPath, _v0, handlers) {
		var el = _v0;
		var _v1 = function (_v4) {
			var encoded = _v4.a;
			var acc = _v4.b;
			return _Utils_Tuple2(
				$elm$core$List$reverse(encoded),
				acc);
		}(
			A3(
				$elm$core$List$foldl,
				F2(
					function (child, _v2) {
						var encoded = _v2.a;
						var acc = _v2.b;
						var index = _v2.c;
						var _v3 = A3(
							$author$project$TeaUI$Internal$Protocol$encodeHelp,
							A2($elm$core$List$cons, index, reversedPath),
							child,
							acc);
						var value = _v3.a;
						var next = _v3.b;
						return _Utils_Tuple3(
							A2($elm$core$List$cons, value, encoded),
							next,
							index + 1);
					}),
				_Utils_Tuple3(_List_Nil, handlers, 0),
				el.r));
		var children = _v1.a;
		var withChildren = _v1.b;
		var fields = A2(
			$elm$core$List$filterMap,
			$elm$core$Basics$identity,
			_List_fromArray(
				[
					$elm$core$Maybe$Just(
					_Utils_Tuple2(
						't',
						$elm$json$Json$Encode$string(el.E))),
					A2(
					$elm$core$Maybe$map,
					function (key) {
						return _Utils_Tuple2(
							'k',
							$elm$json$Json$Encode$string(key));
					},
					el.ar),
					A2(
					$elm$core$Maybe$map,
					function (id) {
						return _Utils_Tuple2(
							'id',
							$elm$json$Json$Encode$string(id));
					},
					el.k),
					A3(
					$author$project$TeaUI$Internal$Protocol$nonEmpty,
					'p',
					$elm$json$Json$Encode$object(el.e),
					el.e),
					A3(
					$author$project$TeaUI$Internal$Protocol$nonEmpty,
					'on',
					A2(
						$elm$json$Json$Encode$list,
						A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $elm$json$Json$Encode$string),
						el.d),
					el.d),
					A3(
					$author$project$TeaUI$Internal$Protocol$nonEmpty,
					'c',
					A2($elm$json$Json$Encode$list, $elm$core$Basics$identity, children),
					children)
				]));
		var withHandlers = function () {
			var _v5 = el.d;
			if (!_v5.b) {
				return withChildren;
			} else {
				return A3(
					$elm$core$Dict$insert,
					$author$project$TeaUI$Internal$Protocol$pathKey(
						$elm$core$List$reverse(reversedPath)),
					$elm$core$Dict$fromList(el.d),
					withChildren);
			}
		}();
		return _Utils_Tuple2(
			$elm$json$Json$Encode$object(fields),
			withHandlers);
	});
var $author$project$TeaUI$Internal$Protocol$encodeTree = function (node) {
	return A3($author$project$TeaUI$Internal$Protocol$encodeHelp, _List_Nil, node, $elm$core$Dict$empty);
};
var $author$project$TeaUI$Internal$Runtime$maxTrees = 32;
var $elm$core$List$drop = F2(
	function (n, list) {
		drop:
		while (true) {
			if (n <= 0) {
				return list;
			} else {
				if (!list.b) {
					return list;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs;
					n = $temp$n;
					list = $temp$list;
					continue drop;
				}
			}
		}
	});
var $elm$core$Dict$foldl = F3(
	function (func, acc, dict) {
		foldl:
		while (true) {
			if (dict.$ === -2) {
				return acc;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldl, func, acc, left)),
					$temp$dict = right;
				func = $temp$func;
				acc = $temp$acc;
				dict = $temp$dict;
				continue foldl;
			}
		}
	});
var $elm$core$Dict$filter = F2(
	function (isGood, dict) {
		return A3(
			$elm$core$Dict$foldl,
			F3(
				function (k, v, d) {
					return A2(isGood, k, v) ? A3($elm$core$Dict$insert, k, v, d) : d;
				}),
			$elm$core$Dict$empty,
			dict);
	});
var $elm$core$Basics$ge = _Utils_ge;
var $elm$core$Dict$sizeHelp = F2(
	function (n, dict) {
		sizeHelp:
		while (true) {
			if (dict.$ === -2) {
				return n;
			} else {
				var left = dict.d;
				var right = dict.e;
				var $temp$n = A2($elm$core$Dict$sizeHelp, n + 1, right),
					$temp$dict = left;
				n = $temp$n;
				dict = $temp$dict;
				continue sizeHelp;
			}
		}
	});
var $elm$core$Dict$size = function (dict) {
	return A2($elm$core$Dict$sizeHelp, 0, dict);
};
var $author$project$TeaUI$Internal$Runtime$prune = F2(
	function (hostGen, trees) {
		var kept = A2(
			$elm$core$Dict$filter,
			F2(
				function (gen, _v0) {
					return _Utils_cmp(gen, hostGen) > -1;
				}),
			trees);
		return (_Utils_cmp(
			$elm$core$Dict$size(kept),
			$author$project$TeaUI$Internal$Runtime$maxTrees) > 0) ? $elm$core$Dict$fromList(
			A2(
				$elm$core$List$drop,
				$elm$core$Dict$size(kept) - $author$project$TeaUI$Internal$Runtime$maxTrees,
				$elm$core$Dict$toList(kept))) : kept;
	});
var $author$project$TeaUI$Internal$Runtime$render = F3(
	function (config, state, cmd) {
		var gen = state.X + 1;
		var _v0 = $author$project$TeaUI$Internal$Protocol$encodeTree(
			config.aI(state.ah));
		var tree = _v0.a;
		var handlers = _v0.b;
		return _Utils_Tuple2(
			$author$project$TeaUI$Internal$Runtime$Running(
				_Utils_update(
					state,
					{
						X: gen,
						g: A2(
							$author$project$TeaUI$Internal$Runtime$prune,
							(gen - $author$project$TeaUI$Internal$Runtime$maxTrees) + 1,
							A3($elm$core$Dict$insert, gen, handlers, state.g))
					})),
			$elm$core$Platform$Cmd$batch(
				_List_fromArray(
					[
						cmd,
						$author$project$TeaUI$Internal$Ports$teauiOut(
						$author$project$TeaUI$Internal$Protocol$encodeRender(
							{af: state.af, X: gen, aF: tree}))
					])));
	});
var $author$project$TeaUI$Internal$Protocol$version = 1;
var $author$project$TeaUI$Internal$Runtime$init = F2(
	function (config, flagsValue) {
		var _v0 = A2($elm$json$Json$Decode$decodeValue, $author$project$TeaUI$Internal$Protocol$decodeFlags, flagsValue);
		if (_v0.$ === 1) {
			var error = _v0.a;
			return $author$project$TeaUI$Internal$Runtime$fail(
				'@teaui/elm could not read its flags. Start the program with run() from @teaui/elm.\u000A\u000A' + $elm$json$Json$Decode$errorToString(error));
		} else {
			var flags = _v0.a;
			if (!_Utils_eq(flags.aw, $author$project$TeaUI$Internal$Protocol$version)) {
				return $author$project$TeaUI$Internal$Runtime$fail(
					'@teaui/elm protocol mismatch: the Elm side speaks version ' + ($elm$core$String$fromInt($author$project$TeaUI$Internal$Protocol$version) + (', the JS side speaks version ' + ($elm$core$String$fromInt(flags.aw) + '. Use the Elm sources from the same @teaui/elm package.'))));
			} else {
				var _v1 = A2(
					config.aq,
					{ao: flags.ao, aJ: flags.aJ},
					flags.ah);
				var app = _v1.a;
				var effect = _v1.b;
				var _v2 = A3(
					$author$project$TeaUI$Internal$Runtime$perform,
					config,
					effect,
					{af: 0, ah: app, X: 0, y: 0, f: $elm$core$Dict$empty, g: $elm$core$Dict$empty});
				var state = _v2.a;
				var cmd = _v2.b;
				return A3($author$project$TeaUI$Internal$Runtime$render, config, state, cmd);
			}
		}
	});
var $author$project$TeaUI$Internal$Runtime$FromHost = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Platform$Sub$map = _Platform_map;
var $author$project$TeaUI$Internal$Ports$teauiIn = _Platform_incomingPort('teauiIn', $elm$json$Json$Decode$value);
var $author$project$TeaUI$Internal$Runtime$subscriptions = F2(
	function (config, model) {
		if (model.$ === 1) {
			return $elm$core$Platform$Sub$none;
		} else {
			var state = model.a;
			return $elm$core$Platform$Sub$batch(
				_List_fromArray(
					[
						$author$project$TeaUI$Internal$Ports$teauiIn($author$project$TeaUI$Internal$Runtime$FromHost),
						A2(
						$elm$core$Platform$Sub$map,
						$author$project$TeaUI$Internal$Runtime$App,
						config.aB(state.ah))
					]));
		}
	});
var $author$project$TeaUI$Internal$Protocol$Event = F3(
	function (path, name, args) {
		return {ai: args, x: name, at: path};
	});
var $author$project$TeaUI$Internal$Protocol$Incoming = F4(
	function (seq, gen, events, replies) {
		return {an: events, X: gen, ax: replies, az: seq};
	});
var $author$project$TeaUI$Internal$Protocol$Reply = F2(
	function (qid, value) {
		return {ab: qid, aH: value};
	});
var $elm$json$Json$Decode$list = _Json_decodeList;
var $elm$json$Json$Decode$map2 = _Json_map2;
var $elm$json$Json$Decode$map3 = _Json_map3;
var $author$project$TeaUI$Internal$Protocol$optionalList = F2(
	function (name, decoder) {
		return $elm$json$Json$Decode$oneOf(
			_List_fromArray(
				[
					A2(
					$elm$json$Json$Decode$field,
					name,
					$elm$json$Json$Decode$list(decoder)),
					$elm$json$Json$Decode$succeed(_List_Nil)
				]));
	});
var $elm$json$Json$Decode$string = _Json_decodeString;
var $author$project$TeaUI$Internal$Protocol$decodeIncoming = A5(
	$elm$json$Json$Decode$map4,
	$author$project$TeaUI$Internal$Protocol$Incoming,
	A2($elm$json$Json$Decode$field, 'seq', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'gen', $elm$json$Json$Decode$int),
	A2(
		$author$project$TeaUI$Internal$Protocol$optionalList,
		'events',
		A4(
			$elm$json$Json$Decode$map3,
			$author$project$TeaUI$Internal$Protocol$Event,
			A2(
				$elm$json$Json$Decode$field,
				'path',
				$elm$json$Json$Decode$list($elm$json$Json$Decode$int)),
			A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'args', $elm$json$Json$Decode$value),
						$elm$json$Json$Decode$succeed(
						A2($elm$json$Json$Encode$list, $elm$core$Basics$identity, _List_Nil))
					])))),
	A2(
		$author$project$TeaUI$Internal$Protocol$optionalList,
		'replies',
		A3(
			$elm$json$Json$Decode$map2,
			$author$project$TeaUI$Internal$Protocol$Reply,
			A2($elm$json$Json$Decode$field, 'qid', $elm$json$Json$Decode$int),
			$elm$json$Json$Decode$oneOf(
				_List_fromArray(
					[
						A2($elm$json$Json$Decode$field, 'value', $elm$json$Json$Decode$value),
						$elm$json$Json$Decode$succeed($elm$json$Json$Encode$null)
					])))));
var $elm$core$Maybe$andThen = F2(
	function (callback, maybeValue) {
		if (!maybeValue.$) {
			var value = maybeValue.a;
			return callback(value);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $elm$core$Dict$get = F2(
	function (targetKey, dict) {
		get:
		while (true) {
			if (dict.$ === -2) {
				return $elm$core$Maybe$Nothing;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var _v1 = A2($elm$core$Basics$compare, targetKey, key);
				switch (_v1) {
					case 0:
						var $temp$targetKey = targetKey,
							$temp$dict = left;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
					case 1:
						return $elm$core$Maybe$Just(value);
					default:
						var $temp$targetKey = targetKey,
							$temp$dict = right;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
				}
			}
		}
	});
var $author$project$TeaUI$Internal$Protocol$lookup = F3(
	function (path, name, handlers) {
		return A2(
			$elm$core$Maybe$andThen,
			$elm$core$Dict$get(name),
			A2(
				$elm$core$Dict$get,
				$author$project$TeaUI$Internal$Protocol$pathKey(path),
				handlers));
	});
var $elm$core$Dict$getMin = function (dict) {
	getMin:
	while (true) {
		if ((dict.$ === -1) && (dict.d.$ === -1)) {
			var left = dict.d;
			var $temp$dict = left;
			dict = $temp$dict;
			continue getMin;
		} else {
			return dict;
		}
	}
};
var $elm$core$Dict$moveRedLeft = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.e.d.$ === -1) && (!dict.e.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var lLeft = _v1.d;
			var lRight = _v1.e;
			var _v2 = dict.e;
			var rClr = _v2.a;
			var rK = _v2.b;
			var rV = _v2.c;
			var rLeft = _v2.d;
			var _v3 = rLeft.a;
			var rlK = rLeft.b;
			var rlV = rLeft.c;
			var rlL = rLeft.d;
			var rlR = rLeft.e;
			var rRight = _v2.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				rlK,
				rlV,
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					rlL),
				A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rlR, rRight));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v4 = dict.d;
			var lClr = _v4.a;
			var lK = _v4.b;
			var lV = _v4.c;
			var lLeft = _v4.d;
			var lRight = _v4.e;
			var _v5 = dict.e;
			var rClr = _v5.a;
			var rK = _v5.b;
			var rV = _v5.c;
			var rLeft = _v5.d;
			var rRight = _v5.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$moveRedRight = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.d.d.$ === -1) && (!dict.d.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var _v2 = _v1.d;
			var _v3 = _v2.a;
			var llK = _v2.b;
			var llV = _v2.c;
			var llLeft = _v2.d;
			var llRight = _v2.e;
			var lRight = _v1.e;
			var _v4 = dict.e;
			var rClr = _v4.a;
			var rK = _v4.b;
			var rV = _v4.c;
			var rLeft = _v4.d;
			var rRight = _v4.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				lK,
				lV,
				A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					lRight,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight)));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v5 = dict.d;
			var lClr = _v5.a;
			var lK = _v5.b;
			var lV = _v5.c;
			var lLeft = _v5.d;
			var lRight = _v5.e;
			var _v6 = dict.e;
			var rClr = _v6.a;
			var rK = _v6.b;
			var rV = _v6.c;
			var rLeft = _v6.d;
			var rRight = _v6.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$removeHelpPrepEQGT = F7(
	function (targetKey, dict, color, key, value, left, right) {
		if ((left.$ === -1) && (!left.a)) {
			var _v1 = left.a;
			var lK = left.b;
			var lV = left.c;
			var lLeft = left.d;
			var lRight = left.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				lK,
				lV,
				lLeft,
				A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, lRight, right));
		} else {
			_v2$2:
			while (true) {
				if ((right.$ === -1) && (right.a === 1)) {
					if (right.d.$ === -1) {
						if (right.d.a === 1) {
							var _v3 = right.a;
							var _v4 = right.d;
							var _v5 = _v4.a;
							return $elm$core$Dict$moveRedRight(dict);
						} else {
							break _v2$2;
						}
					} else {
						var _v6 = right.a;
						var _v7 = right.d;
						return $elm$core$Dict$moveRedRight(dict);
					}
				} else {
					break _v2$2;
				}
			}
			return dict;
		}
	});
var $elm$core$Dict$removeMin = function (dict) {
	if ((dict.$ === -1) && (dict.d.$ === -1)) {
		var color = dict.a;
		var key = dict.b;
		var value = dict.c;
		var left = dict.d;
		var lColor = left.a;
		var lLeft = left.d;
		var right = dict.e;
		if (lColor === 1) {
			if ((lLeft.$ === -1) && (!lLeft.a)) {
				var _v3 = lLeft.a;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					key,
					value,
					$elm$core$Dict$removeMin(left),
					right);
			} else {
				var _v4 = $elm$core$Dict$moveRedLeft(dict);
				if (_v4.$ === -1) {
					var nColor = _v4.a;
					var nKey = _v4.b;
					var nValue = _v4.c;
					var nLeft = _v4.d;
					var nRight = _v4.e;
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						$elm$core$Dict$removeMin(nLeft),
						nRight);
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			}
		} else {
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				key,
				value,
				$elm$core$Dict$removeMin(left),
				right);
		}
	} else {
		return $elm$core$Dict$RBEmpty_elm_builtin;
	}
};
var $elm$core$Dict$removeHelp = F2(
	function (targetKey, dict) {
		if (dict.$ === -2) {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		} else {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_cmp(targetKey, key) < 0) {
				if ((left.$ === -1) && (left.a === 1)) {
					var _v4 = left.a;
					var lLeft = left.d;
					if ((lLeft.$ === -1) && (!lLeft.a)) {
						var _v6 = lLeft.a;
						return A5(
							$elm$core$Dict$RBNode_elm_builtin,
							color,
							key,
							value,
							A2($elm$core$Dict$removeHelp, targetKey, left),
							right);
					} else {
						var _v7 = $elm$core$Dict$moveRedLeft(dict);
						if (_v7.$ === -1) {
							var nColor = _v7.a;
							var nKey = _v7.b;
							var nValue = _v7.c;
							var nLeft = _v7.d;
							var nRight = _v7.e;
							return A5(
								$elm$core$Dict$balance,
								nColor,
								nKey,
								nValue,
								A2($elm$core$Dict$removeHelp, targetKey, nLeft),
								nRight);
						} else {
							return $elm$core$Dict$RBEmpty_elm_builtin;
						}
					}
				} else {
					return A5(
						$elm$core$Dict$RBNode_elm_builtin,
						color,
						key,
						value,
						A2($elm$core$Dict$removeHelp, targetKey, left),
						right);
				}
			} else {
				return A2(
					$elm$core$Dict$removeHelpEQGT,
					targetKey,
					A7($elm$core$Dict$removeHelpPrepEQGT, targetKey, dict, color, key, value, left, right));
			}
		}
	});
var $elm$core$Dict$removeHelpEQGT = F2(
	function (targetKey, dict) {
		if (dict.$ === -1) {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_eq(targetKey, key)) {
				var _v1 = $elm$core$Dict$getMin(right);
				if (_v1.$ === -1) {
					var minKey = _v1.b;
					var minValue = _v1.c;
					return A5(
						$elm$core$Dict$balance,
						color,
						minKey,
						minValue,
						left,
						$elm$core$Dict$removeMin(right));
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			} else {
				return A5(
					$elm$core$Dict$balance,
					color,
					key,
					value,
					left,
					A2($elm$core$Dict$removeHelp, targetKey, right));
			}
		} else {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		}
	});
var $elm$core$Dict$remove = F2(
	function (key, dict) {
		var _v0 = A2($elm$core$Dict$removeHelp, key, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $elm$core$Result$toMaybe = function (result) {
	if (!result.$) {
		var v = result.a;
		return $elm$core$Maybe$Just(v);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $author$project$TeaUI$Internal$Runtime$handle = F3(
	function (config, incoming, state) {
		var replyMsgs = A2(
			$elm$core$List$filterMap,
			function (reply) {
				return A2(
					$elm$core$Maybe$andThen,
					function (decoder) {
						return $elm$core$Result$toMaybe(
							A2($elm$json$Json$Decode$decodeValue, decoder, reply.aH));
					},
					A2($elm$core$Dict$get, reply.ab, state.f));
			},
			incoming.ax);
		var handlers = A2(
			$elm$core$Maybe$withDefault,
			$elm$core$Dict$empty,
			A2($elm$core$Dict$get, incoming.X, state.g));
		var eventMsgs = A2(
			$elm$core$List$filterMap,
			function (event) {
				return A2(
					$elm$core$Maybe$andThen,
					function (decoder) {
						return $elm$core$Result$toMaybe(
							A2($elm$json$Json$Decode$decodeValue, decoder, event.ai));
					},
					A3($author$project$TeaUI$Internal$Protocol$lookup, event.at, event.x, handlers));
			},
			incoming.an);
		var answered = _Utils_update(
			state,
			{
				af: incoming.az,
				f: A3(
					$elm$core$List$foldl,
					function (reply) {
						return $elm$core$Dict$remove(reply.ab);
					},
					state.f,
					incoming.ax),
				g: A2($author$project$TeaUI$Internal$Runtime$prune, incoming.X, state.g)
			});
		return A2(
			$elm$core$Tuple$mapSecond,
			A2($elm$core$Basics$composeR, $elm$core$List$reverse, $elm$core$Platform$Cmd$batch),
			A3(
				$elm$core$List$foldl,
				F2(
					function (appMsg, _v0) {
						var current = _v0.a;
						var cmds = _v0.b;
						var _v1 = A2(config.aG, appMsg, current.ah);
						var app = _v1.a;
						var effect = _v1.b;
						var _v2 = A3(
							$author$project$TeaUI$Internal$Runtime$perform,
							config,
							effect,
							_Utils_update(
								current,
								{ah: app}));
						var next = _v2.a;
						var cmd = _v2.b;
						return _Utils_Tuple2(
							next,
							A2($elm$core$List$cons, cmd, cmds));
					}),
				_Utils_Tuple2(answered, _List_Nil),
				_Utils_ap(eventMsgs, replyMsgs)));
	});
var $author$project$TeaUI$Internal$Runtime$update = F3(
	function (config, msg, model) {
		if (model.$ === 1) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var state = model.a;
			if (msg.$ === 1) {
				var appMsg = msg.a;
				var _v2 = A2(config.aG, appMsg, state.ah);
				var app = _v2.a;
				var effect = _v2.b;
				var _v3 = A3(
					$author$project$TeaUI$Internal$Runtime$perform,
					config,
					effect,
					_Utils_update(
						state,
						{ah: app}));
				var next = _v3.a;
				var cmd = _v3.b;
				return A3($author$project$TeaUI$Internal$Runtime$render, config, next, cmd);
			} else {
				var value = msg.a;
				var _v4 = A2($elm$json$Json$Decode$decodeValue, $author$project$TeaUI$Internal$Protocol$decodeIncoming, value);
				if (_v4.$ === 1) {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				} else {
					var incoming = _v4.a;
					var _v5 = A3($author$project$TeaUI$Internal$Runtime$handle, config, incoming, state);
					var next = _v5.a;
					var cmd = _v5.b;
					return A3($author$project$TeaUI$Internal$Runtime$render, config, next, cmd);
				}
			}
		}
	});
var $elm$core$Platform$worker = _Platform_worker;
var $author$project$TeaUI$Internal$Runtime$program = function (config) {
	return $elm$core$Platform$worker(
		{
			aq: $author$project$TeaUI$Internal$Runtime$init(config),
			aB: $author$project$TeaUI$Internal$Runtime$subscriptions(config),
			aG: $author$project$TeaUI$Internal$Runtime$update(config)
		});
};
var $author$project$TeaUI$program = function (config) {
	return $author$project$TeaUI$Internal$Runtime$program(
		{aq: config.aq, au: $author$project$TeaUI$Internal$Runtime$Command, aB: config.aB, aG: config.aG, aI: config.aI});
};
var $author$project$TeaUI$Internal$Node$Prop = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $author$project$TeaUI$Attr$json = $author$project$TeaUI$Internal$Node$Prop;
var $author$project$TeaUI$Attr$int = F2(
	function (name, v) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			$elm$json$Json$Encode$int(v));
	});
var $author$project$TeaUI$Attr$gap = $author$project$TeaUI$Attr$int('gap');
var $author$project$TeaUI$Attr$height = $author$project$TeaUI$Attr$int('height');
var $elm$json$Json$Encode$bool = _Json_wrap;
var $author$project$TeaUI$Attr$bool = F2(
	function (name, v) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			$elm$json$Json$Encode$bool(v));
	});
var $author$project$TeaUI$Attr$isVisible = $author$project$TeaUI$Attr$bool('isVisible');
var $author$project$TeaUI$Attr$string = F2(
	function (name, v) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			$elm$json$Json$Encode$string(v));
	});
var $author$project$TeaUI$Attr$location = $author$project$TeaUI$Attr$string('location');
var $elm$core$List$repeatHelp = F3(
	function (result, n, value) {
		repeatHelp:
		while (true) {
			if (n <= 0) {
				return result;
			} else {
				var $temp$result = A2($elm$core$List$cons, value, result),
					$temp$n = n - 1,
					$temp$value = value;
				result = $temp$result;
				n = $temp$n;
				value = $temp$value;
				continue repeatHelp;
			}
		}
	});
var $elm$core$List$repeat = F2(
	function (n, value) {
		return A3($elm$core$List$repeatHelp, _List_Nil, n, value);
	});
var $elm$core$Bitwise$and = _Bitwise_and;
var $elm$core$Bitwise$shiftRightBy = _Bitwise_shiftRightBy;
var $elm$core$String$repeatHelp = F3(
	function (n, chunk, result) {
		return (n <= 0) ? result : A3(
			$elm$core$String$repeatHelp,
			n >> 1,
			_Utils_ap(chunk, chunk),
			(!(n & 1)) ? result : _Utils_ap(result, chunk));
	});
var $elm$core$String$repeat = F2(
	function (n, chunk) {
		return A3($elm$core$String$repeatHelp, n, chunk, '');
	});
var $author$project$TeaUI$Internal$Node$Node = $elm$core$Basics$identity;
var $elm$core$List$filter = F2(
	function (isGood, list) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, xs) {
					return isGood(x) ? A2($elm$core$List$cons, x, xs) : xs;
				}),
			_List_Nil,
			list);
	});
var $author$project$TeaUI$Internal$Node$addAttribute = F2(
	function (attribute, el) {
		switch (attribute.$) {
			case 0:
				var name = attribute.a;
				var value = attribute.b;
				return _Utils_update(
					el,
					{
						e: A2(
							$elm$core$List$cons,
							_Utils_Tuple2(name, value),
							A2(
								$elm$core$List$filter,
								function (_v1) {
									var other = _v1.a;
									return !_Utils_eq(other, name);
								},
								el.e))
					});
			case 1:
				var name = attribute.a;
				var decoder = attribute.b;
				return _Utils_update(
					el,
					{
						d: A2(
							$elm$core$List$cons,
							_Utils_Tuple2(name, decoder),
							A2(
								$elm$core$List$filter,
								function (_v2) {
									var other = _v2.a;
									return !_Utils_eq(other, name);
								},
								el.d))
					});
			case 2:
				var key = attribute.a;
				return _Utils_update(
					el,
					{
						ar: $elm$core$Maybe$Just(key)
					});
			case 3:
				var id = attribute.a;
				return _Utils_update(
					el,
					{
						k: $elm$core$Maybe$Just(id)
					});
			default:
				var attributes = attribute.a;
				return A3($elm$core$List$foldl, $author$project$TeaUI$Internal$Node$addAttribute, el, attributes);
		}
	});
var $author$project$TeaUI$Internal$Node$finish = function (el) {
	return _Utils_update(
		el,
		{
			d: $elm$core$List$reverse(el.d),
			e: $elm$core$List$reverse(el.e)
		});
};
var $author$project$TeaUI$Internal$Node$element = F3(
	function (tag, attributes, children) {
		var empty = {r: children, d: _List_Nil, k: $elm$core$Maybe$Nothing, ar: $elm$core$Maybe$Nothing, e: _List_Nil, E: tag};
		return $author$project$TeaUI$Internal$Node$finish(
			A3($elm$core$List$foldl, $author$project$TeaUI$Internal$Node$addAttribute, empty, attributes));
	});
var $author$project$TeaUI$node = $author$project$TeaUI$Internal$Node$element;
var $author$project$TeaUI$directed = F3(
	function (tag, direction, attributes) {
		return A2(
			$author$project$TeaUI$node,
			tag,
			A2(
				$elm$core$List$cons,
				A2(
					$author$project$TeaUI$Internal$Node$Prop,
					'direction',
					$elm$json$Json$Encode$string(direction)),
				attributes));
	});
var $author$project$TeaUI$stackDown = A2($author$project$TeaUI$directed, 'tui-stack', 'down');
var $author$project$TeaUI$text = F2(
	function (attributes, value) {
		return A3(
			$author$project$TeaUI$node,
			'elm-text',
			A2(
				$elm$core$List$cons,
				A2(
					$author$project$TeaUI$Internal$Node$Prop,
					'text',
					$elm$json$Json$Encode$string(value)),
				attributes),
			_List_Nil);
	});
var $author$project$TeaUI$Attr$width = $author$project$TeaUI$Attr$int('width');
var $author$project$TeaUI$zstack = $author$project$TeaUI$node('tui-zstack');
var $author$project$Samples$Zstack$locationExample = function (location) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(14)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, location),
				A2(
				$author$project$TeaUI$zstack,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(14),
						$author$project$TeaUI$Attr$height(3),
						$author$project$TeaUI$Attr$location(location)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$text,
						_List_Nil,
						A2(
							$elm$core$String$join,
							'\u000A',
							A2(
								$elm$core$List$repeat,
								3,
								A2($elm$core$String$repeat, 14, '.')))),
						A2($author$project$TeaUI$text, _List_Nil, 'OK'),
						A2(
						$author$project$TeaUI$text,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$isVisible(false)
							]),
						'hidden')
					]))
			]));
};
var $author$project$TeaUI$stackRight = A2($author$project$TeaUI$directed, 'tui-stack', 'right');
var $author$project$Samples$Zstack$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(15)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Later children overwrite earlier ones'),
			A2(
			$author$project$TeaUI$zstack,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, '0123456789'),
					A2($author$project$TeaUI$text, _List_Nil, 'OVER')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'location: natural-size layers in 14x3 cells'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(1)
				]),
			A2(
				$elm$core$List$map,
				$author$project$Samples$Zstack$locationExample,
				_List_fromArray(
					['top-left', 'top-center', 'top-right']))),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(1)
				]),
			A2(
				$elm$core$List$map,
				$author$project$Samples$Zstack$locationExample,
				_List_fromArray(
					['left', 'center', 'right']))),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(1)
				]),
			A2(
				$elm$core$List$map,
				$author$project$Samples$Zstack$locationExample,
				_List_fromArray(
					['bottom-left', 'bottom-center', 'bottom-right'])))
		]));
var $author$project$Samples$Zstack$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Zstack$view;
		}
	});
var $author$project$TeaUI$Attr$isMinimized = $author$project$TeaUI$Attr$bool('isMinimized');
var $author$project$TeaUI$Attr$showClose = $author$project$TeaUI$Attr$bool('showClose');
var $author$project$TeaUI$Attr$showMaximize = $author$project$TeaUI$Attr$bool('showMaximize');
var $author$project$TeaUI$Attr$showMinimize = $author$project$TeaUI$Attr$bool('showMinimize');
var $author$project$TeaUI$Attr$title = $author$project$TeaUI$Attr$string('title');
var $author$project$TeaUI$window = $author$project$TeaUI$node('tui-window');
var $author$project$TeaUI$windowTitleBar = $author$project$TeaUI$node('tui-window-title-bar');
var $author$project$Samples$Window$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(10)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$stackRight,
			_List_Nil,
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Inactive'),
							$author$project$TeaUI$Attr$width(22),
							$author$project$TeaUI$Attr$height(4)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'rounded border')
						])),
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Active'),
							$author$project$TeaUI$Attr$width(22),
							$author$project$TeaUI$Attr$height(4)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'double border')
						]))
				])),
			A2(
			$author$project$TeaUI$window,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title('A title that is much too long'),
					$author$project$TeaUI$Attr$width(44),
					$author$project$TeaUI$Attr$height(3),
					$author$project$TeaUI$Attr$showClose(false)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$windowTitleBar,
					_List_Nil,
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, '[save]')
						])),
					A2($author$project$TeaUI$text, _List_Nil, 'title bar views sit before the buttons')
				])),
			A2(
			$author$project$TeaUI$window,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title('No buttons'),
					$author$project$TeaUI$Attr$width(44),
					$author$project$TeaUI$Attr$height(2),
					$author$project$TeaUI$Attr$showClose(false),
					$author$project$TeaUI$Attr$showMinimize(false),
					$author$project$TeaUI$Attr$showMaximize(false)
				]),
			_List_Nil),
			A2(
			$author$project$TeaUI$window,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title('Minimized to one row'),
					$author$project$TeaUI$Attr$width(44),
					$author$project$TeaUI$Attr$isMinimized(true)
				]),
			_List_Nil)
		]));
var $author$project$Samples$Window$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Window$view;
		}
	});
var $author$project$TeaUI$treeItem = F2(
	function (itemLabel, items) {
		return A3(
			$author$project$TeaUI$node,
			'elm-tree-item',
			_List_Nil,
			A2($elm$core$List$cons, itemLabel, items));
	});
var $author$project$Samples$Tree$item = F2(
	function (name, children) {
		return A2(
			$author$project$TeaUI$treeItem,
			A2($author$project$TeaUI$text, _List_Nil, name),
			children);
	});
var $author$project$TeaUI$tree = F3(
	function (attributes, title, items) {
		return A3(
			$author$project$TeaUI$node,
			'elm-tree',
			attributes,
			A2($elm$core$List$cons, title, items));
	});
var $author$project$Samples$Tree$view = A3(
	$author$project$TeaUI$tree,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(30),
			$author$project$TeaUI$Attr$height(10)
		]),
	A2($author$project$TeaUI$text, _List_Nil, 'Project'),
	_List_fromArray(
		[
			A2(
			$author$project$Samples$Tree$item,
			'src',
			_List_fromArray(
				[
					A2(
					$author$project$Samples$Tree$item,
					'components',
					_List_fromArray(
						[
							A2($author$project$Samples$Tree$item, 'App.tsx', _List_Nil),
							A2($author$project$Samples$Tree$item, 'Button.tsx', _List_Nil)
						])),
					A2($author$project$Samples$Tree$item, 'index.ts', _List_Nil)
				])),
			A2(
			$author$project$Samples$Tree$item,
			'assets',
			_List_fromArray(
				[
					A2($author$project$Samples$Tree$item, 'logo.svg', _List_Nil)
				])),
			A2($author$project$Samples$Tree$item, 'package.json', _List_Nil)
		]));
var $author$project$Samples$Tree$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Tree$view;
		}
	});
var $author$project$TeaUI$trackMouse = $author$project$TeaUI$node('tui-track-mouse');
var $author$project$Samples$TrackMouse$view = A2(
	$author$project$TeaUI$trackMouse,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(24),
			$author$project$TeaUI$Attr$height(5)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Move over this panel\u000ARulers show position.')
		]));
var $author$project$Samples$TrackMouse$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$TrackMouse$view;
		}
	});
var $author$project$Samples$ToggleGroup$update = F2(
	function (msg, model) {
		if (!msg.$) {
			var selected = msg.a;
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{C: selected}),
				$elm$core$Platform$Cmd$none);
		} else {
			var selected = msg.a;
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{w: selected}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$ToggleGroup$MultipleChanged = function (a) {
	return {$: 1, a: a};
};
var $author$project$Samples$ToggleGroup$SingleChanged = function (a) {
	return {$: 0, a: a};
};
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Samples$ToggleGroup$describeSelection = F2(
	function (titles, selected) {
		var names = A2(
			$elm$core$List$filterMap,
			function (index) {
				return $elm$core$List$head(
					A2($elm$core$List$drop, index, titles));
			},
			selected);
		return $elm$core$List$isEmpty(names) ? 'none' : A2($elm$core$String$join, ', ', names);
	});
var $author$project$TeaUI$Attr$multiple = $author$project$TeaUI$Attr$bool('multiple');
var $author$project$Samples$ToggleGroup$multipleTitles = _List_fromArray(
	['Bold', 'Italic', 'Underline']);
var $elm$json$Json$Decode$index = _Json_decodeIndex;
var $author$project$TeaUI$Internal$Node$Handler = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $author$project$TeaUI$Events$onArgs = $author$project$TeaUI$Internal$Node$Handler;
var $author$project$TeaUI$Events$onToggleGroup = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$onArgs,
		'onChange',
		A3(
			$elm$json$Json$Decode$map2,
			toMsg,
			A2($elm$json$Json$Decode$index, 0, $elm$json$Json$Decode$int),
			A2(
				$elm$json$Json$Decode$index,
				1,
				$elm$json$Json$Decode$list($elm$json$Json$Decode$int))));
};
var $author$project$TeaUI$Attr$ints = F2(
	function (name, vs) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$int, vs));
	});
var $author$project$TeaUI$Attr$selectedIndexes = $author$project$TeaUI$Attr$ints('selected');
var $author$project$Samples$ToggleGroup$singleTitles = _List_fromArray(
	['Left', 'Center', 'Right']);
var $author$project$TeaUI$Attr$strings = F2(
	function (name, vs) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, vs));
	});
var $author$project$TeaUI$Attr$titles = $author$project$TeaUI$Attr$strings('titles');
var $author$project$TeaUI$toggleGroup = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-toggle-group', attributes, _List_Nil);
};
var $author$project$Samples$ToggleGroup$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(36),
				$author$project$TeaUI$Attr$height(11)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Single selection (click to toggle)'),
				$author$project$TeaUI$toggleGroup(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$titles($author$project$Samples$ToggleGroup$singleTitles),
						$author$project$TeaUI$Attr$selectedIndexes(model.C),
						$author$project$TeaUI$Attr$multiple(false),
						$author$project$TeaUI$Events$onToggleGroup(
						F2(
							function (_v0, selected) {
								return $author$project$Samples$ToggleGroup$SingleChanged(selected);
							}))
					])),
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				'Single: ' + A2($author$project$Samples$ToggleGroup$describeSelection, $author$project$Samples$ToggleGroup$singleTitles, model.C)),
				A2($author$project$TeaUI$text, _List_Nil, 'Multiple selection'),
				$author$project$TeaUI$toggleGroup(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$titles($author$project$Samples$ToggleGroup$multipleTitles),
						$author$project$TeaUI$Attr$selectedIndexes(model.w),
						$author$project$TeaUI$Attr$multiple(true),
						$author$project$TeaUI$Events$onToggleGroup(
						F2(
							function (_v1, selected) {
								return $author$project$Samples$ToggleGroup$MultipleChanged(selected);
							}))
					])),
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				'Multiple: ' + A2($author$project$Samples$ToggleGroup$describeSelection, $author$project$Samples$ToggleGroup$multipleTitles, model.w)),
				A2($author$project$TeaUI$text, _List_Nil, 'Click again to clear an option')
			]));
};
var $author$project$Samples$ToggleGroup$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{
						w: _List_fromArray(
							[0, 2]),
						C: _List_fromArray(
							[1])
					},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$ToggleGroup$update,
		aI: $author$project$Samples$ToggleGroup$view
	});
var $author$project$Samples$Toggle$Changed = $elm$core$Basics$identity;
var $author$project$TeaUI$Attr$boolValue = $author$project$TeaUI$Attr$bool('value');
var $elm$json$Json$Decode$bool = _Json_decodeBool;
var $author$project$TeaUI$Events$on = F2(
	function (name, decoder) {
		return A2(
			$author$project$TeaUI$Events$onArgs,
			name,
			A2($elm$json$Json$Decode$index, 0, decoder));
	});
var $author$project$TeaUI$Events$onCheck = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onChange',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$bool));
};
var $author$project$TeaUI$toggle = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-toggle', attributes, _List_Nil);
};
var $author$project$Samples$Toggle$pair = function (height) {
	return A2(
		$author$project$TeaUI$stackRight,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$gap(2),
				$author$project$TeaUI$Attr$height(height)
			]),
		_List_fromArray(
			[
				$author$project$TeaUI$toggle(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$boolValue(false),
						$author$project$TeaUI$Attr$width(6),
						$author$project$TeaUI$Attr$height(height)
					])),
				$author$project$TeaUI$toggle(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$boolValue(true),
						$author$project$TeaUI$Attr$width(6),
						$author$project$TeaUI$Attr$height(height)
					]))
			]));
};
var $author$project$Samples$Toggle$view = function (value) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(32),
				$author$project$TeaUI$Attr$height(9)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Normal: off / on'),
				$author$project$Samples$Toggle$pair(2),
				A2($author$project$TeaUI$text, _List_Nil, 'Compact: off / on'),
				$author$project$Samples$Toggle$pair(1),
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				'Notifications: ' + (value ? 'on' : 'off')),
				$author$project$TeaUI$toggle(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$boolValue(value),
						$author$project$TeaUI$Events$onCheck($elm$core$Basics$identity),
						$author$project$TeaUI$Attr$width(6),
						$author$project$TeaUI$Attr$height(2)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Click, or Tab then Space/Enter')
			]));
};
var $author$project$Samples$Toggle$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(false, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Toggle$view
	});
var $author$project$TeaUI$Attr$alignment = $author$project$TeaUI$Attr$string('alignment');
var $author$project$TeaUI$Style$Setting = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $author$project$TeaUI$Style$encodeColor = function (color) {
	switch (color.$) {
		case 0:
			var name = color.a;
			return $elm$json$Json$Encode$string(name);
		case 1:
			var r = color.a;
			var g = color.b;
			var b = color.c;
			return A2(
				$elm$json$Json$Encode$list,
				$elm$json$Json$Encode$int,
				_List_fromArray(
					[r, g, b]));
		case 2:
			var value = color.a;
			return $elm$json$Json$Encode$string(value);
		case 3:
			var index = color.a;
			return $elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'sgr',
						$elm$json$Json$Encode$int(index))
					]));
		default:
			var level = color.a;
			return $elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'grayscale',
						$elm$json$Json$Encode$int(level))
					]));
	}
};
var $author$project$TeaUI$Style$background = function (color) {
	return A2(
		$author$project$TeaUI$Style$Setting,
		'background',
		$author$project$TeaUI$Style$encodeColor(color));
};
var $author$project$TeaUI$Style$flag = function (name) {
	return A2(
		$author$project$TeaUI$Style$Setting,
		name,
		$elm$json$Json$Encode$bool(true));
};
var $author$project$TeaUI$Style$bold = $author$project$TeaUI$Style$flag('bold');
var $author$project$TeaUI$Attr$font = $author$project$TeaUI$Attr$string('font');
var $author$project$TeaUI$Style$foreground = function (color) {
	return A2(
		$author$project$TeaUI$Style$Setting,
		'foreground',
		$author$project$TeaUI$Style$encodeColor(color));
};
var $author$project$TeaUI$Style$Hex = function (a) {
	return {$: 2, a: a};
};
var $elm$core$String$startsWith = _String_startsWith;
var $author$project$TeaUI$Style$hex = function (value) {
	return A2($elm$core$String$startsWith, '#', value) ? $author$project$TeaUI$Style$Hex(value) : $author$project$TeaUI$Style$Hex('#' + value);
};
var $author$project$TeaUI$Style$italic = $author$project$TeaUI$Style$flag('italic');
var $author$project$TeaUI$Style$encode = function (_v0) {
	var settings = _v0;
	return $elm$json$Json$Encode$object(
		A2(
			$elm$core$List$cons,
			_Utils_Tuple2(
				'$teaui',
				$elm$json$Json$Encode$string('style')),
			settings));
};
var $author$project$TeaUI$Attr$style = function (value_) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'style',
		$author$project$TeaUI$Style$encode(value_));
};
var $author$project$TeaUI$Style$Style = $elm$core$Basics$identity;
var $author$project$TeaUI$Style$style = function (settings) {
	return A2(
		$elm$core$List$map,
		function (_v0) {
			var name = _v0.a;
			var value = _v0.b;
			return _Utils_Tuple2(name, value);
		},
		settings);
};
var $author$project$TeaUI$Style$underline = $author$project$TeaUI$Style$flag('underline');
var $author$project$TeaUI$Attr$wrap = $author$project$TeaUI$Attr$bool('wrap');
var $author$project$Samples$Text$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(11)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$style(
					$author$project$TeaUI$Style$style(
						_List_fromArray(
							[
								$author$project$TeaUI$Style$bold,
								$author$project$TeaUI$Style$foreground(
								$author$project$TeaUI$Style$hex('#ffaa00'))
							])))
				]),
			'Text: style, wrap, alignment'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(36),
					$author$project$TeaUI$Attr$alignment('left')
				]),
			'Left aligned'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(36),
					$author$project$TeaUI$Attr$alignment('center'),
					$author$project$TeaUI$Attr$style(
					$author$project$TeaUI$Style$style(
						_List_fromArray(
							[
								$author$project$TeaUI$Style$italic,
								$author$project$TeaUI$Style$foreground(
								$author$project$TeaUI$Style$hex('#88aaff'))
							])))
				]),
			'Centered'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(36),
					$author$project$TeaUI$Attr$alignment('right'),
					$author$project$TeaUI$Attr$style(
					$author$project$TeaUI$Style$style(
						_List_fromArray(
							[
								$author$project$TeaUI$Style$underline,
								$author$project$TeaUI$Style$foreground(
								$author$project$TeaUI$Style$hex('#00ff88')),
								$author$project$TeaUI$Style$background(
								$author$project$TeaUI$Style$hex('#202040'))
							])))
				]),
			'Right aligned'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(18),
					$author$project$TeaUI$Attr$height(3),
					$author$project$TeaUI$Attr$wrap(true),
					$author$project$TeaUI$Attr$style(
					$author$project$TeaUI$Style$style(
						_List_fromArray(
							[
								$author$project$TeaUI$Style$foreground(
								$author$project$TeaUI$Style$hex('#00ff88'))
							])))
				]),
			'Wrap: words stay together with room to spare'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(18),
					$author$project$TeaUI$Attr$wrap(false)
				]),
			'No wrap: this line is clipped here.'),
			A2($author$project$TeaUI$text, _List_Nil, 'First source line\u000ASecond source line'),
			A2(
			$author$project$TeaUI$text,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$font('monospace')
				]),
			'TeaUI 123')
		]));
var $author$project$Samples$Text$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Text$view;
		}
	});
var $author$project$TeaUI$tabsSection = $author$project$TeaUI$node('tui-tabs-section');
var $author$project$Samples$Tabs$section = F2(
	function (title, content) {
		return A2(
			$author$project$TeaUI$tabsSection,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title(title)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, content)
				]));
	});
var $author$project$TeaUI$Attr$selected = $author$project$TeaUI$Attr$int('selected');
var $author$project$TeaUI$space = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-space', attributes, _List_Nil);
};
var $author$project$TeaUI$tabs = $author$project$TeaUI$node('tui-tabs');
var $author$project$Samples$Tabs$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(10)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Bordered: second tab selected'),
			A2(
			$author$project$TeaUI$tabs,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'border', true),
					$author$project$TeaUI$Attr$selected(1),
					$author$project$TeaUI$Attr$width(36),
					$author$project$TeaUI$Attr$height(4)
				]),
			_List_fromArray(
				[
					A2($author$project$Samples$Tabs$section, 'Info', 'Information panel'),
					A2($author$project$Samples$Tabs$section, 'Settings', 'Change your preferences.'),
					A2($author$project$Samples$Tabs$section, 'Help', 'Help panel')
				])),
			$author$project$TeaUI$space(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Borderless: first tab selected'),
			A2(
			$author$project$TeaUI$tabs,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'border', false),
					$author$project$TeaUI$Attr$selected(0),
					$author$project$TeaUI$Attr$width(36),
					$author$project$TeaUI$Attr$height(3)
				]),
			_List_fromArray(
				[
					A2($author$project$Samples$Tabs$section, 'Overview', 'Welcome to TeaUI.'),
					A2($author$project$Samples$Tabs$section, 'Details', 'More details here.')
				]))
		]));
var $author$project$Samples$Tabs$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Tabs$view;
		}
	});
var $author$project$Samples$Table$columns = A2(
	$elm$json$Json$Encode$list,
	$elm$core$Basics$identity,
	_List_fromArray(
		[
			$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'key',
					$elm$json$Json$Encode$string('name')),
					_Utils_Tuple2(
					'title',
					$elm$json$Json$Encode$string('Name')),
					_Utils_Tuple2(
					'width',
					$elm$json$Json$Encode$string('auto')),
					_Utils_Tuple2(
					'sortable',
					$elm$json$Json$Encode$bool(true))
				])),
			$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'key',
					$elm$json$Json$Encode$string('quantity')),
					_Utils_Tuple2(
					'title',
					$elm$json$Json$Encode$string('Qty ')),
					_Utils_Tuple2(
					'width',
					$elm$json$Json$Encode$int(8)),
					_Utils_Tuple2(
					'align',
					$elm$json$Json$Encode$string('right')),
					_Utils_Tuple2(
					'sortable',
					$elm$json$Json$Encode$bool(true))
				])),
			$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'key',
					$elm$json$Json$Encode$string('status')),
					_Utils_Tuple2(
					'title',
					$elm$json$Json$Encode$string('Status')),
					_Utils_Tuple2(
					'width',
					$elm$json$Json$Encode$string('30%')),
					_Utils_Tuple2(
					'align',
					$elm$json$Json$Encode$string('center'))
				]))
		]));
var $author$project$TeaUI$Attr$isSelectable = $author$project$TeaUI$Attr$bool('isSelectable');
var $author$project$TeaUI$Attr$rows = function (list) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'rows',
		A2(
			$elm$json$Json$Encode$list,
			function (cells) {
				return $elm$json$Json$Encode$object(
					A2(
						$elm$core$List$map,
						$elm$core$Tuple$mapSecond($elm$json$Json$Encode$string),
						cells));
			},
			list));
};
var $author$project$TeaUI$Attr$selectedIndex = $author$project$TeaUI$Attr$int('selectedIndex');
var $author$project$TeaUI$Attr$showRowNumbers = $author$project$TeaUI$Attr$bool('showRowNumbers');
var $author$project$TeaUI$Attr$showSelected = $author$project$TeaUI$Attr$bool('showSelected');
var $author$project$TeaUI$Attr$sortDirection = $author$project$TeaUI$Attr$string('sortDirection');
var $author$project$TeaUI$Attr$sortKey = $author$project$TeaUI$Attr$string('sortKey');
var $author$project$Samples$Table$stock = _List_fromArray(
	[
		_List_fromArray(
		[
			_Utils_Tuple2('name', 'Cherries'),
			_Utils_Tuple2('quantity', '30'),
			_Utils_Tuple2('status', 'Ready')
		]),
		_List_fromArray(
		[
			_Utils_Tuple2('name', 'Apples'),
			_Utils_Tuple2('quantity', '10'),
			_Utils_Tuple2('status', 'Packed')
		]),
		_List_fromArray(
		[
			_Utils_Tuple2('name', 'Bananas'),
			_Utils_Tuple2('quantity', '2'),
			_Utils_Tuple2('status', 'Ready')
		])
	]);
var $author$project$Samples$Table$summaries = _List_fromArray(
	[
		_List_fromArray(
		[
			_Utils_Tuple2('name', '1: Cherries (30 units)')
		]),
		_List_fromArray(
		[
			_Utils_Tuple2('name', '2: Apples (10 units)')
		]),
		_List_fromArray(
		[
			_Utils_Tuple2('name', '3: Bananas (2 units)')
		])
	]);
var $author$project$TeaUI$table = function (attributes) {
	return A3($author$project$TeaUI$node, 'elm-table', attributes, _List_Nil);
};
var $author$project$Samples$Table$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(42),
			$author$project$TeaUI$Attr$height(18)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Text cells: quantity ascending'),
			$author$project$TeaUI$table(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(42),
					$author$project$TeaUI$Attr$height(5),
					$author$project$TeaUI$Attr$rows($author$project$Samples$Table$stock),
					A2($author$project$TeaUI$Attr$json, 'columns', $author$project$Samples$Table$columns),
					$author$project$TeaUI$Attr$sortKey('quantity'),
					$author$project$TeaUI$Attr$sortDirection('asc'),
					$author$project$TeaUI$Attr$selectedIndex(1),
					$author$project$TeaUI$Attr$showRowNumbers(true)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Text cells: name descending + selection'),
			$author$project$TeaUI$table(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(42),
					$author$project$TeaUI$Attr$height(5),
					$author$project$TeaUI$Attr$rows($author$project$Samples$Table$stock),
					A2($author$project$TeaUI$Attr$json, 'columns', $author$project$Samples$Table$columns),
					$author$project$TeaUI$Attr$sortKey('name'),
					$author$project$TeaUI$Attr$sortDirection('desc'),
					$author$project$TeaUI$Attr$selectedIndex(1),
					$author$project$TeaUI$Attr$isSelectable(true),
					$author$project$TeaUI$Attr$showSelected(true)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Custom rows: input order'),
			A2(
			$author$project$TeaUI$stackDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(42),
					$author$project$TeaUI$Attr$height(5)
				]),
			_List_fromArray(
				[
					$author$project$TeaUI$table(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$rows($author$project$Samples$Table$summaries),
							A2(
							$author$project$TeaUI$Attr$json,
							'columns',
							A2(
								$elm$json$Json$Encode$list,
								$elm$core$Basics$identity,
								_List_fromArray(
									[
										$elm$json$Json$Encode$object(
										_List_fromArray(
											[
												_Utils_Tuple2(
												'key',
												$elm$json$Json$Encode$string('name')),
												_Utils_Tuple2(
												'title',
												$elm$json$Json$Encode$string('Stock summary')),
												_Utils_Tuple2(
												'width',
												$elm$json$Json$Encode$string('auto'))
											]))
									]))),
							$author$project$TeaUI$Attr$selectedIndex(2),
							$author$project$TeaUI$Attr$showRowNumbers(true)
						]))
				]))
		]));
var $author$project$Samples$Table$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Table$view;
		}
	});
var $author$project$TeaUI$Attr$flex = $author$project$TeaUI$Attr$int('flex');
var $author$project$Samples$Stack$fillExample = function (fill) {
	return A2(
		$author$project$TeaUI$stackRight,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$gap(1)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$text,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(15)
					]),
				fill ? 'fill=true' : 'fill=false'),
				A2(
				$author$project$TeaUI$stackRight,
				_List_fromArray(
					[
						A2($author$project$TeaUI$Attr$bool, 'fill', fill)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$text,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$flex(1)
							]),
						'A'),
						A2(
						$author$project$TeaUI$text,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$flex(1)
							]),
						'B')
					]))
			]));
};
var $author$project$Samples$Stack$letters = A2(
	$elm$core$List$map,
	$author$project$TeaUI$text(_List_Nil),
	_List_fromArray(
		['A', 'B', 'C']));
var $author$project$TeaUI$stackLeft = A2($author$project$TeaUI$directed, 'tui-stack', 'left');
var $author$project$TeaUI$stackUp = A2($author$project$TeaUI$directed, 'tui-stack', 'up');
var $author$project$Samples$Stack$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(13)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Directions: same children A, B, C'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(2)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(21)
						]),
					'down (gap 1)'),
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(21)
						]),
					'up (gap 1)')
				])),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(5),
					$author$project$TeaUI$Attr$gap(2)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$stackDown,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(21),
							$author$project$TeaUI$Attr$height(5),
							$author$project$TeaUI$Attr$gap(1)
						]),
					$author$project$Samples$Stack$letters),
					A2(
					$author$project$TeaUI$stackUp,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(21),
							$author$project$TeaUI$Attr$height(5),
							$author$project$TeaUI$Attr$gap(1)
						]),
					$author$project$Samples$Stack$letters)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'right (gap 2)'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(2)
				]),
			$author$project$Samples$Stack$letters),
			A2($author$project$TeaUI$text, _List_Nil, 'left (gap 2)'),
			A2(
			$author$project$TeaUI$stackLeft,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$gap(2)
				]),
			$author$project$Samples$Stack$letters),
			$author$project$Samples$Stack$fillExample(true),
			$author$project$Samples$Stack$fillExample(false)
		]));
var $author$project$Samples$Stack$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Stack$view;
		}
	});
var $author$project$TeaUI$Attr$background = function (color) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'background',
		$author$project$TeaUI$Style$encodeColor(color));
};
var $author$project$TeaUI$Style$Named = function (a) {
	return {$: 0, a: a};
};
var $author$project$TeaUI$Style$default = $author$project$TeaUI$Style$Named('default');
var $author$project$TeaUI$Attr$purpose = $author$project$TeaUI$Attr$string('purpose');
var $author$project$TeaUI$spinner = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-spinner', attributes, _List_Nil);
};
var $author$project$Samples$Spinner$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(16),
			$author$project$TeaUI$Attr$background($author$project$TeaUI$Style$default)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Spinner styles (initial frame)'),
			A2($author$project$TeaUI$text, _List_Nil, 'dots: default style and animation (1x1)'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$purpose('primary')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'bounce: isAnimating = true (5x2)'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'style', 'bounce'),
					A2($author$project$TeaUI$Attr$bool, 'isAnimating', true),
					$author$project$TeaUI$Attr$purpose('proceed')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'loop (5x1)'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'style', 'loop'),
					$author$project$TeaUI$Attr$purpose('secondary')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'kitt (7x1)'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'style', 'kitt'),
					$author$project$TeaUI$Attr$purpose('red')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'snake (3x3)'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'style', 'snake'),
					$author$project$TeaUI$Attr$purpose('green')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Paused dots: still visible, same accent'),
			$author$project$TeaUI$spinner(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'isAnimating', false),
					$author$project$TeaUI$Attr$purpose('primary')
				]))
		]));
var $author$project$Samples$Spinner$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Spinner$view;
		}
	});
var $author$project$TeaUI$Style$cyan = $author$project$TeaUI$Style$Named('cyan');
var $author$project$Samples$Space$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(40),
			$author$project$TeaUI$Attr$height(14),
			$author$project$TeaUI$Attr$background($author$project$TeaUI$Style$default)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Natural: no implicit gap'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(1)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'A'),
					$author$project$TeaUI$space(_List_Nil),
					A2($author$project$TeaUI$text, _List_Nil, 'B')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Fixed width: 4 columns'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(1)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Left'),
					$author$project$TeaUI$space(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(4)
						])),
					A2($author$project$TeaUI$text, _List_Nil, 'Right')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Flexible: consumes remaining width'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(1)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Left'),
					$author$project$TeaUI$space(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$flex(1)
						])),
					A2($author$project$TeaUI$text, _List_Nil, 'Right')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Fixed height: 2 rows'),
			A2($author$project$TeaUI$text, _List_Nil, 'Top'),
			$author$project$TeaUI$space(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(2)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Bottom'),
			A2($author$project$TeaUI$text, _List_Nil, 'Background: cyan, 8 x 2'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(2)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, '['),
					$author$project$TeaUI$space(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(8),
							$author$project$TeaUI$Attr$height(2),
							$author$project$TeaUI$Attr$background($author$project$TeaUI$Style$cyan)
						])),
					A2($author$project$TeaUI$text, _List_Nil, ']')
				]))
		]));
var $author$project$Samples$Space$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Space$view;
		}
	});
var $author$project$Samples$Slider$Changed = $elm$core$Basics$identity;
var $author$project$TeaUI$Attr$direction = $author$project$TeaUI$Attr$string('direction');
var $elm$json$Json$Encode$float = _Json_wrap;
var $author$project$TeaUI$Attr$float = F2(
	function (name, v) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			$elm$json$Json$Encode$float(v));
	});
var $author$project$TeaUI$Attr$floatValue = $author$project$TeaUI$Attr$float('value');
var $elm$core$String$fromFloat = _String_fromNumber;
var $elm$json$Json$Decode$float = _Json_decodeFloat;
var $author$project$TeaUI$Events$onSlide = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onChange',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$float));
};
var $author$project$TeaUI$Attr$range = function (_v0) {
	var low = _v0.a;
	var high = _v0.b;
	return A2(
		$author$project$TeaUI$Attr$json,
		'range',
		A2(
			$elm$json$Json$Encode$list,
			$elm$json$Json$Encode$float,
			_List_fromArray(
				[low, high])));
};
var $author$project$TeaUI$slider = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-slider', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$step = $author$project$TeaUI$Attr$float('step');
var $author$project$Samples$Slider$vertical = F5(
	function (title, columnWidth, sliderWidth, border, buttons) {
		return A2(
			$author$project$TeaUI$stackDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(columnWidth)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, title),
					$author$project$TeaUI$slider(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$direction('vertical'),
							$author$project$TeaUI$Attr$range(
							_Utils_Tuple2(0, 100)),
							$author$project$TeaUI$Attr$floatValue(50),
							$author$project$TeaUI$Attr$step(25),
							$author$project$TeaUI$Attr$width(sliderWidth),
							$author$project$TeaUI$Attr$height(11),
							A2($author$project$TeaUI$Attr$bool, 'border', border),
							A2($author$project$TeaUI$Attr$bool, 'buttons', buttons)
						]))
				]));
	});
var $author$project$Samples$Slider$view = function (value) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(44),
				$author$project$TeaUI$Attr$height(27)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Default: range [0, 1], value 0'),
				$author$project$TeaUI$slider(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(44),
						$author$project$TeaUI$Attr$height(1)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Bordered: range [0, 100], value 50'),
				$author$project$TeaUI$slider(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$range(
						_Utils_Tuple2(0, 100)),
						$author$project$TeaUI$Attr$floatValue(50),
						A2($author$project$TeaUI$Attr$bool, 'border', true),
						$author$project$TeaUI$Attr$width(44),
						$author$project$TeaUI$Attr$height(3)
					])),
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				'Buttons: range [10, 30], value ' + $elm$core$String$fromFloat(value)),
				$author$project$TeaUI$slider(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$range(
						_Utils_Tuple2(10, 30)),
						$author$project$TeaUI$Attr$floatValue(value),
						$author$project$TeaUI$Attr$step(5),
						A2($author$project$TeaUI$Attr$bool, 'buttons', true),
						$author$project$TeaUI$Attr$width(44),
						$author$project$TeaUI$Attr$height(1),
						$author$project$TeaUI$Events$onSlide($elm$core$Basics$identity)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Border + buttons: value 75, step 5'),
				$author$project$TeaUI$slider(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$direction('horizontal'),
						$author$project$TeaUI$Attr$range(
						_Utils_Tuple2(0, 100)),
						$author$project$TeaUI$Attr$floatValue(75),
						$author$project$TeaUI$Attr$step(5),
						A2($author$project$TeaUI$Attr$bool, 'buttons', true),
						A2($author$project$TeaUI$Attr$bool, 'border', true),
						$author$project$TeaUI$Attr$purpose('primary'),
						$author$project$TeaUI$Attr$width(44),
						$author$project$TeaUI$Attr$height(3)
					])),
				A2(
				$author$project$TeaUI$stackRight,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$gap(2)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$text,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$width(21)
							]),
						'Minimum 0'),
						A2(
						$author$project$TeaUI$text,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$width(21)
							]),
						'Maximum 100')
					])),
				A2(
				$author$project$TeaUI$stackRight,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$gap(2)
					]),
				_List_fromArray(
					[
						$author$project$TeaUI$slider(
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$range(
								_Utils_Tuple2(0, 100)),
								$author$project$TeaUI$Attr$floatValue(0),
								$author$project$TeaUI$Attr$width(21),
								$author$project$TeaUI$Attr$height(1)
							])),
						$author$project$TeaUI$slider(
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$range(
								_Utils_Tuple2(0, 100)),
								$author$project$TeaUI$Attr$floatValue(100),
								$author$project$TeaUI$Attr$width(21),
								$author$project$TeaUI$Attr$height(1)
							]))
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Vertical: [0, 100], step 25; down = more'),
				A2(
				$author$project$TeaUI$stackRight,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$height(12),
						$author$project$TeaUI$Attr$gap(1)
					]),
				_List_fromArray(
					[
						A5($author$project$Samples$Slider$vertical, 'Plain', 10, 1, false, false),
						A5($author$project$Samples$Slider$vertical, 'Border', 10, 3, true, false),
						A5($author$project$Samples$Slider$vertical, 'Buttons', 10, 1, false, true),
						A5($author$project$Samples$Slider$vertical, 'Both', 11, 3, true, true)
					]))
			]));
};
var $author$project$Samples$Slider$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(20, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Slider$view
	});
var $author$project$TeaUI$Attr$heightNatural = A2($author$project$TeaUI$Attr$string, 'height', 'natural');
var $author$project$TeaUI$skeleton = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-skeleton', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$widthNatural = A2($author$project$TeaUI$Attr$string, 'width', 'natural');
var $author$project$Samples$Skeleton$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(13),
			$author$project$TeaUI$Attr$background($author$project$TeaUI$Style$default)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Skeleton loading placeholders'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(5),
					$author$project$TeaUI$Attr$gap(1)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$stackDown,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(14)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'rect (default)'),
							$author$project$TeaUI$skeleton(
							_List_fromArray(
								[
									$author$project$TeaUI$Attr$width(14),
									$author$project$TeaUI$Attr$height(4)
								]))
						])),
					A2(
					$author$project$TeaUI$stackDown,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(14)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'rounded-rect'),
							$author$project$TeaUI$skeleton(
							_List_fromArray(
								[
									A2($author$project$TeaUI$Attr$string, 'shape', 'rounded-rect'),
									$author$project$TeaUI$Attr$width(14),
									$author$project$TeaUI$Attr$height(4)
								]))
						])),
					A2(
					$author$project$TeaUI$stackDown,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(14)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'circle (8x4)'),
							$author$project$TeaUI$skeleton(
							_List_fromArray(
								[
									A2($author$project$TeaUI$Attr$string, 'shape', 'circle'),
									$author$project$TeaUI$Attr$width(8),
									$author$project$TeaUI$Attr$height(4)
								]))
						]))
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'row: natural height = 1'),
			$author$project$TeaUI$skeleton(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'shape', 'row'),
					$author$project$TeaUI$Attr$heightNatural
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'column: natural width = 1'),
			$author$project$TeaUI$skeleton(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'shape', 'column'),
					$author$project$TeaUI$Attr$widthNatural,
					$author$project$TeaUI$Attr$height(4)
				]))
		]));
var $author$project$Samples$Skeleton$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Skeleton$view;
		}
	});
var $author$project$TeaUI$Attr$border = $author$project$TeaUI$Attr$string('border');
var $author$project$Samples$Separator$borders = _List_fromArray(
	['single', 'leading', 'trailing', 'bold', 'dash', 'dash2', 'dash3', 'dash4', 'double']);
var $author$project$TeaUI$separator = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-separator', attributes, _List_Nil);
};
var $author$project$Samples$Separator$horizontal = function (border) {
	return A2(
		$author$project$TeaUI$stackRight,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$height(1)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$text,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(10)
					]),
				border),
				$author$project$TeaUI$separator(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$direction('horizontal'),
						$author$project$TeaUI$Attr$border(border),
						$author$project$TeaUI$Attr$flex(1)
					]))
			]));
};
var $author$project$TeaUI$Attr$padding = $author$project$TeaUI$Attr$int('padding');
var $author$project$Samples$Separator$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(20)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Horizontal borders'),
			A2(
			$author$project$TeaUI$stackDown,
			_List_Nil,
			A2($elm$core$List$map, $author$project$Samples$Separator$horizontal, $author$project$Samples$Separator$borders)),
			A2($author$project$TeaUI$text, _List_Nil, 'Vertical: single / bold / double'),
			A2(
			$author$project$TeaUI$stackRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(3)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(8)
						]),
					'Left'),
					$author$project$TeaUI$separator(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$direction('vertical')
						])),
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(8)
						]),
					'Middle'),
					$author$project$TeaUI$separator(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$direction('vertical'),
							$author$project$TeaUI$Attr$border('bold')
						])),
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(8)
						]),
					'Right'),
					$author$project$TeaUI$separator(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$direction('vertical'),
							$author$project$TeaUI$Attr$border('double')
						]))
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Numeric padding: 1 (five rows)'),
			$author$project$TeaUI$separator(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$direction('horizontal'),
					$author$project$TeaUI$Attr$border('double'),
					$author$project$TeaUI$Attr$padding(1)
				]))
		]));
var $author$project$Samples$Separator$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Separator$view;
		}
	});
var $author$project$TeaUI$scrollableList = $author$project$TeaUI$node('elm-list');
var $author$project$Samples$ScrollableList$Task = F3(
	function (name, active, detail) {
		return {O: active, T: detail, x: name};
	});
var $author$project$Samples$ScrollableList$tasks = _List_fromArray(
	[
		A3($author$project$Samples$ScrollableList$Task, 'Draft', true, 'Write the proposal'),
		A3($author$project$Samples$ScrollableList$Task, 'Archive', false, 'Store old notes'),
		A3($author$project$Samples$ScrollableList$Task, 'Review', true, 'Collect feedback'),
		A3($author$project$Samples$ScrollableList$Task, 'Build', true, 'Implement the plan'),
		A3($author$project$Samples$ScrollableList$Task, 'Pause', false, 'Wait for approval'),
		A3($author$project$Samples$ScrollableList$Task, 'Test', true, 'Check the result'),
		A3($author$project$Samples$ScrollableList$Task, 'Ship', true, 'Publish the release'),
		A3($author$project$Samples$ScrollableList$Task, 'Follow up', true, 'Gather lessons')
	]);
var $author$project$Samples$ScrollableList$view = function () {
	var activeTasks = A2(
		$elm$core$List$filter,
		function ($) {
			return $.O;
		},
		$author$project$Samples$ScrollableList$tasks);
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(36),
				$author$project$TeaUI$Attr$height(13)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Active tasks: filtered row indices'),
				A2(
				$author$project$TeaUI$scrollableList,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(36),
						$author$project$TeaUI$Attr$height(4)
					]),
				A2(
					$elm$core$List$indexedMap,
					F2(
						function (index, task) {
							return A2(
								$author$project$TeaUI$text,
								_List_Nil,
								$elm$core$String$fromInt(index + 1) + ('. ' + task.x));
						}),
					activeTasks)),
				A2($author$project$TeaUI$text, _List_Nil, 'Details: two lines per JSX row'),
				A2(
				$author$project$TeaUI$scrollableList,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(36),
						$author$project$TeaUI$Attr$height(4)
					]),
				A2(
					$elm$core$List$map,
					function (task) {
						return A2(
							$author$project$TeaUI$text,
							_List_fromArray(
								[
									$author$project$TeaUI$Attr$wrap(false)
								]),
							task.x + ('\u000A  ' + task.T));
					},
					activeTasks)),
				A2($author$project$TeaUI$text, _List_Nil, 'Events: JSX string items'),
				A2(
				$author$project$TeaUI$scrollableList,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(36),
						$author$project$TeaUI$Attr$height(2)
					]),
				A2(
					$elm$core$List$map,
					$author$project$TeaUI$text(_List_Nil),
					_List_fromArray(
						['Queued', 'Started', 'Reviewed', 'Tested', 'Published'])))
			]));
}();
var $author$project$Samples$ScrollableList$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$ScrollableList$view;
		}
	});
var $author$project$Samples$Scrollable$grid = A2(
	$elm$core$String$join,
	'\u000A',
	A2(
		$elm$core$List$map,
		function (index) {
			return '.....Row ' + ($elm$core$String$fromInt(index) + ': ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789');
		},
		A2($elm$core$List$range, 1, 8)));
var $author$project$TeaUI$Attr$offset = function (point) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'offset',
		$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'$teaui',
					$elm$json$Json$Encode$string('xy')),
					_Utils_Tuple2(
					'x',
					$elm$json$Json$Encode$int(point.aK)),
					_Utils_Tuple2(
					'y',
					$elm$json$Json$Encode$int(point.aL))
				])));
};
var $author$project$TeaUI$scrollableDown = A2($author$project$TeaUI$directed, 'tui-scrollable', 'down');
var $author$project$TeaUI$scrollableRight = A2($author$project$TeaUI$directed, 'tui-scrollable', 'right');
var $author$project$TeaUI$Attr$showScrollbars = $author$project$TeaUI$Attr$bool('showScrollbars');
var $author$project$Samples$Scrollable$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(40),
			$author$project$TeaUI$Attr$height(17)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Vertical: reveal item 7'),
			A2(
			$author$project$TeaUI$scrollableDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(40),
					$author$project$TeaUI$Attr$height(4),
					A2($author$project$TeaUI$Attr$string, 'scrollable', 'vertical'),
					A2($author$project$TeaUI$Attr$string, 'showScrollbars', 'vertical'),
					$author$project$TeaUI$Attr$offset(
					{aK: 0, aL: 3})
				]),
			A2(
				$elm$core$List$map,
				function (index) {
					return A2(
						$author$project$TeaUI$text,
						_List_Nil,
						'Item ' + ($elm$core$String$fromInt(index) + ': scroll to reveal'));
				},
				A2($elm$core$List$range, 1, 10))),
			A2($author$project$TeaUI$text, _List_Nil, 'Horizontal: scrollBy(22, 0)'),
			A2(
			$author$project$TeaUI$scrollableRight,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(40),
					$author$project$TeaUI$Attr$height(2),
					$author$project$TeaUI$Attr$gap(2),
					A2($author$project$TeaUI$Attr$string, 'scrollable', 'horizontal'),
					A2($author$project$TeaUI$Attr$string, 'showScrollbars', 'horizontal'),
					$author$project$TeaUI$Attr$offset(
					{aK: 22, aL: 0})
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(20)
						]),
					'One: 0123456789ABCDE'),
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(20)
						]),
					'Two: abcdefghijklmno'),
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(20)
						]),
					'Three: QRSTUVWXYZabc')
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Both axes: scrollBy(5, 2)'),
			A2(
			$author$project$TeaUI$scrollableDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(40),
					$author$project$TeaUI$Attr$height(4),
					A2($author$project$TeaUI$Attr$string, 'scrollable', 'both'),
					$author$project$TeaUI$Attr$showScrollbars(true),
					A2(
					$author$project$TeaUI$Attr$json,
					'contentSize',
					$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'width',
								$elm$json$Json$Encode$int(60)),
								_Utils_Tuple2(
								'height',
								$elm$json$Json$Encode$int(8))
							]))),
					$author$project$TeaUI$Attr$offset(
					{aK: 5, aL: 2})
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(60),
							$author$project$TeaUI$Attr$height(8),
							$author$project$TeaUI$Attr$wrap(false)
						]),
					$author$project$Samples$Scrollable$grid)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'No scrollbar: advancePage(1)'),
			A2(
			$author$project$TeaUI$scrollableDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(40),
					$author$project$TeaUI$Attr$height(3),
					A2($author$project$TeaUI$Attr$string, 'scrollable', 'vertical'),
					$author$project$TeaUI$Attr$showScrollbars(false),
					$author$project$TeaUI$Attr$offset(
					{aK: 0, aL: 3})
				]),
			A2(
				$elm$core$List$map,
				function (index) {
					return A2(
						$author$project$TeaUI$text,
						_List_Nil,
						'Quiet item ' + $elm$core$String$fromInt(index));
				},
				A2($elm$core$List$range, 1, 6)))
		]));
var $author$project$Samples$Scrollable$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Scrollable$view;
		}
	});
var $author$project$Samples$RadioGroup$Changed = $elm$core$Basics$identity;
var $author$project$Samples$RadioGroup$options = _List_fromArray(
	[
		_Utils_Tuple2('Economy', 'economy'),
		_Utils_Tuple2('Standard', 'standard'),
		_Utils_Tuple2('Express', 'express')
	]);
var $author$project$Samples$RadioGroup$describeSelection = function (value) {
	return 'Shipping: ' + A2(
		$elm$core$Maybe$withDefault,
		'none',
		A2(
			$elm$core$Maybe$map,
			$elm$core$Tuple$first,
			$elm$core$List$head(
				A2(
					$elm$core$List$filter,
					function (_v0) {
						var option = _v0.b;
						return _Utils_eq(option, value);
					},
					$author$project$Samples$RadioGroup$options))));
};
var $author$project$TeaUI$Internal$Node$Key = function (a) {
	return {$: 2, a: a};
};
var $author$project$TeaUI$Attr$key = $author$project$TeaUI$Internal$Node$Key;
var $author$project$TeaUI$Events$onChangeValue = F2(
	function (decoder, toMsg) {
		return A2(
			$author$project$TeaUI$Events$on,
			'onChange',
			A2($elm$json$Json$Decode$map, toMsg, decoder));
	});
var $author$project$TeaUI$radio = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-radio', attributes, _List_Nil);
};
var $author$project$TeaUI$radioGroup = $author$project$TeaUI$node('tui-radio-group');
var $author$project$TeaUI$Attr$value = $author$project$TeaUI$Attr$string('value');
var $author$project$Samples$RadioGroup$view = function (value) {
	return A2(
		$author$project$TeaUI$radioGroup,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(32),
				$author$project$TeaUI$Attr$height(5),
				$author$project$TeaUI$Attr$value(value),
				A2($author$project$TeaUI$Events$onChangeValue, $elm$json$Json$Decode$string, $elm$core$Basics$identity)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$stackDown,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$gap(1)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						A2(
							$elm$core$List$map,
							function (_v0) {
								var title = _v0.a;
								var option = _v0.b;
								return $author$project$TeaUI$radio(
									_List_fromArray(
										[
											$author$project$TeaUI$Attr$key(option),
											$author$project$TeaUI$Attr$title(title),
											$author$project$TeaUI$Attr$value(option)
										]));
							},
							$author$project$Samples$RadioGroup$options)),
						A2(
						$author$project$TeaUI$text,
						_List_Nil,
						$author$project$Samples$RadioGroup$describeSelection(value))
					]))
			]));
};
var $author$project$Samples$RadioGroup$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2('standard', $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$RadioGroup$view
	});
var $author$project$Samples$Radio$Changed = $elm$core$Basics$identity;
var $author$project$Samples$Radio$option = F3(
	function (title, value, _char) {
		return $author$project$TeaUI$radio(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title(title),
					$author$project$TeaUI$Attr$value(value),
					$author$project$TeaUI$Attr$height(1),
					A2(
					$author$project$TeaUI$Attr$json,
					'hotKey',
					$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'char',
								$elm$json$Json$Encode$string(_char)),
								_Utils_Tuple2(
								'alt',
								$elm$json$Json$Encode$bool(true))
							])))
				]));
	});
var $author$project$Samples$Radio$view = function (value) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(28),
				$author$project$TeaUI$Attr$height(5)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Choose a density'),
				A2(
				$author$project$TeaUI$radioGroup,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(value),
						A2($author$project$TeaUI$Events$onChangeValue, $elm$json$Json$Decode$string, $elm$core$Basics$identity),
						$author$project$TeaUI$Attr$purpose('primary')
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						_List_fromArray(
							[
								A3($author$project$Samples$Radio$option, 'Compact', 'compact', 'c'),
								A3($author$project$Samples$Radio$option, 'Comfortable', 'comfortable', 'o'),
								A3($author$project$Samples$Radio$option, 'Spacious', 'spacious', 's')
							]))
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Selected: ' + value)
			]));
};
var $author$project$Samples$Radio$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2('comfortable', $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Radio$view
	});
var $author$project$TeaUI$progress = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-progress', attributes, _List_Nil);
};
var $author$project$Samples$Progress$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(19)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Default: empty, no percentage'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Half: no percentage'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$floatValue(50),
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Centered percentage'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$floatValue(65),
					A2($author$project$TeaUI$Attr$bool, 'showPercent', true),
					$author$project$TeaUI$Attr$location('center'),
					$author$project$TeaUI$Attr$purpose('primary'),
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Left: external percentage'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$floatValue(5),
					A2($author$project$TeaUI$Attr$bool, 'showPercent', true),
					$author$project$TeaUI$Attr$location('left'),
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Right: clamped above maximum'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$floatValue(150),
					A2($author$project$TeaUI$Attr$bool, 'showPercent', true),
					$author$project$TeaUI$Attr$location('right'),
					$author$project$TeaUI$Attr$height(1)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Custom range: 10..30, value 20'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$float, 'min', 10),
					A2($author$project$TeaUI$Attr$float, 'max', 30),
					$author$project$TeaUI$Attr$floatValue(20),
					A2($author$project$TeaUI$Attr$bool, 'showPercent', true),
					$author$project$TeaUI$Attr$height(3)
				])),
			A2($author$project$TeaUI$text, _List_Nil, 'Vertical: fills bottom to top'),
			$author$project$TeaUI$progress(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$direction('vertical'),
					$author$project$TeaUI$Attr$floatValue(50),
					$author$project$TeaUI$Attr$purpose('proceed'),
					$author$project$TeaUI$Attr$width(3),
					$author$project$TeaUI$Attr$height(4)
				]))
		]));
var $author$project$Samples$Progress$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Progress$view;
		}
	});
var $author$project$Samples$Pressable$update = F2(
	function (msg, model) {
		if (!msg) {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{l: model.l + 1}),
				$elm$core$Platform$Cmd$none);
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{o: model.o + 1}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Pressable$KeyboardClicked = 0;
var $author$project$Samples$Pressable$MouseClicked = 1;
var $author$project$TeaUI$Events$constant = F2(
	function (name, msg) {
		return A2(
			$author$project$TeaUI$Events$onArgs,
			name,
			$elm$json$Json$Decode$succeed(msg));
	});
var $author$project$TeaUI$Events$onClick = $author$project$TeaUI$Events$constant('onClick');
var $author$project$TeaUI$pressable = $author$project$TeaUI$node('tui-pressable');
var $author$project$Samples$Pressable$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(40),
				$author$project$TeaUI$Attr$height(6)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Custom surfaces (no button decoration)'),
				A2(
				$author$project$TeaUI$pressable,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(40),
						$author$project$TeaUI$Attr$height(2),
						$author$project$TeaUI$Attr$purpose('primary'),
						A2($author$project$TeaUI$Attr$string, 'foreground', 'white'),
						A2($author$project$TeaUI$Attr$bool, 'focusable', true),
						$author$project$TeaUI$Events$onClick(0)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$author$project$TeaUI$text,
								_List_Nil,
								'Keyboard + mouse\u000AActivations: ' + $elm$core$String$fromInt(model.l))
							]))
					])),
				A2(
				$author$project$TeaUI$pressable,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(40),
						$author$project$TeaUI$Attr$height(2),
						$author$project$TeaUI$Attr$purpose('proceed'),
						A2($author$project$TeaUI$Attr$bool, 'focusable', false),
						$author$project$TeaUI$Events$onClick(1)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$author$project$TeaUI$text,
								_List_Nil,
								'Mouse only (focusable: false)\u000AActivations: ' + $elm$core$String$fromInt(model.o))
							]))
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Tab then Enter, or click; Ctrl+C quits')
			]));
};
var $author$project$Samples$Pressable$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{l: 0, o: 0},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Pressable$update,
		aI: $author$project$Samples$Pressable$view
	});
var $author$project$TeaUI$barChart = function (attributes) {
	return A3($author$project$TeaUI$node, 'elm-bar-chart', attributes, _List_Nil);
};
var $author$project$TeaUI$plot = $author$project$TeaUI$node('tui-plot');
var $author$project$TeaUI$Attr$points = function (list) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'data',
		A2(
			$elm$json$Json$Encode$list,
			function (_v0) {
				var px = _v0.a;
				var py = _v0.b;
				return A2(
					$elm$json$Json$Encode$list,
					$elm$json$Json$Encode$float,
					_List_fromArray(
						[px, py]));
			},
			list));
};
var $author$project$TeaUI$Attr$xLabels = $author$project$TeaUI$Attr$strings('xLabels');
var $author$project$TeaUI$Attr$yLabelFormat = function (format) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'yLabelFormat',
		$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'decimals',
					$elm$json$Json$Encode$int(format.am)),
					_Utils_Tuple2(
					'hideBelow',
					A2(
						$elm$core$Maybe$withDefault,
						$elm$json$Json$Encode$null,
						A2($elm$core$Maybe$map, $elm$json$Json$Encode$float, format.ap))),
					_Utils_Tuple2(
					'prefix',
					$elm$json$Json$Encode$string(format.av)),
					_Utils_Tuple2(
					'suffix',
					$elm$json$Json$Encode$string(format.aC))
				])));
};
var $author$project$Samples$Plot$view = A2(
	$author$project$TeaUI$plot,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$title('Daily orders'),
			$author$project$TeaUI$Attr$yLabelFormat(
			{
				am: 0,
				ap: $elm$core$Maybe$Just(4),
				av: '',
				aC: ''
			})
		]),
	_List_fromArray(
		[
			$author$project$TeaUI$barChart(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$points(
					_List_fromArray(
						[
							_Utils_Tuple2(0, 2),
							_Utils_Tuple2(1, 5),
							_Utils_Tuple2(2, 3),
							_Utils_Tuple2(3, 8)
						])),
					$author$project$TeaUI$Attr$xLabels(
					_List_fromArray(
						['1', '', '3', ''])),
					A2($author$project$TeaUI$Attr$int, 'barWidth', 3)
				]))
		]));
var $author$project$Samples$Plot$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Plot$view;
		}
	});
var $author$project$TeaUI$Attr$Aligned = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $author$project$TeaUI$Attr$alignedTo = $author$project$TeaUI$Attr$Aligned;
var $author$project$TeaUI$alignment = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-alignment', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$alignmentPoint = function (name) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'point',
		$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'$teaui',
					$elm$json$Json$Encode$string('alignment')),
					_Utils_Tuple2(
					'name',
					$elm$json$Json$Encode$string(name))
				])));
};
var $author$project$TeaUI$alignmentScope = $author$project$TeaUI$node('tui-alignment-scope');
var $author$project$TeaUI$box = $author$project$TeaUI$node('tui-box');
var $author$project$TeaUI$Attr$Fixed = function (a) {
	return {$: 0, a: a};
};
var $author$project$TeaUI$Attr$edge = $author$project$TeaUI$Attr$Fixed;
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $author$project$TeaUI$Attr$encodeEdge = F2(
	function (axis, value_) {
		if (!value_.$) {
			var n = value_.a;
			return $elm$json$Json$Encode$int(n);
		} else {
			var name = value_.a;
			var amount = value_.b;
			return $elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'$teaui',
						$elm$json$Json$Encode$string('coordinate')),
						_Utils_Tuple2(
						'name',
						$elm$json$Json$Encode$string(name)),
						_Utils_Tuple2(
						'axis',
						$elm$json$Json$Encode$string(axis)),
						_Utils_Tuple2(
						'offset',
						$elm$json$Json$Encode$int(amount))
					]));
		}
	});
var $author$project$TeaUI$Attr$placeBottom = A2(
	$elm$core$Basics$composeR,
	$author$project$TeaUI$Attr$encodeEdge('y'),
	$author$project$TeaUI$Attr$json('bottom'));
var $author$project$TeaUI$Attr$placeLeft = A2(
	$elm$core$Basics$composeR,
	$author$project$TeaUI$Attr$encodeEdge('x'),
	$author$project$TeaUI$Attr$json('left'));
var $author$project$TeaUI$Attr$placeRight = A2(
	$elm$core$Basics$composeR,
	$author$project$TeaUI$Attr$encodeEdge('x'),
	$author$project$TeaUI$Attr$json('right'));
var $author$project$TeaUI$Attr$placeTop = A2(
	$elm$core$Basics$composeR,
	$author$project$TeaUI$Attr$encodeEdge('y'),
	$author$project$TeaUI$Attr$json('top'));
var $author$project$TeaUI$placement = $author$project$TeaUI$node('tui-placement');
var $author$project$Samples$Placement$view = A2(
	$author$project$TeaUI$alignmentScope,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(40),
			$author$project$TeaUI$Attr$height(8)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$placement,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Placement: edges, not insets')
				])),
			A2(
			$author$project$TeaUI$placement,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$placeLeft(
					$author$project$TeaUI$Attr$edge(1)),
					$author$project$TeaUI$Attr$placeRight(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', -1)),
					$author$project$TeaUI$Attr$placeTop(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', 0)),
					$author$project$TeaUI$Attr$placeBottom(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', 4))
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$box,
					_List_Nil,
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'Both edges fill.\u000AChildren are clipped.\u000ANot shown')
						]))
				])),
			A2(
			$author$project$TeaUI$placement,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$placeRight(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', -1)),
					$author$project$TeaUI$Attr$placeBottom(
					$author$project$TeaUI$Attr$edge(8))
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Trailing edges')
				])),
			A2(
			$author$project$TeaUI$placement,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$placeLeft(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', 0)),
					$author$project$TeaUI$Attr$placeTop(
					A2($author$project$TeaUI$Attr$alignedTo, 'anchor', 4))
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Leading')
				])),
			A2(
			$author$project$TeaUI$placement,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$placeLeft(
					$author$project$TeaUI$Attr$edge(28)),
					$author$project$TeaUI$Attr$placeTop(
					$author$project$TeaUI$Attr$edge(2))
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$stackDown,
					_List_Nil,
					_List_fromArray(
						[
							$author$project$TeaUI$alignment(
							_List_fromArray(
								[
									$author$project$TeaUI$Attr$alignmentPoint('anchor')
								])),
							A2(
							$author$project$TeaUI$box,
							_List_Nil,
							_List_fromArray(
								[
									A2($author$project$TeaUI$text, _List_Nil, 'Anchor')
								]))
						]))
				]))
		]));
var $author$project$Samples$Placement$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Placement$view;
		}
	});
var $author$project$Samples$Picker$update = F2(
	function (msg, _v0) {
		if (!msg.$) {
			var value = msg.a;
			return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
		} else {
			var values = msg.a;
			return _Utils_Tuple2(
				A2($elm$core$String$join, ', ', values),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Picker$Picked = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Picker$PickedMany = function (a) {
	return {$: 1, a: a};
};
var $author$project$Samples$Picker$choices = A2(
	$elm$core$List$map,
	$elm$core$Tuple$mapSecond($elm$json$Json$Encode$string),
	_List_fromArray(
		[
			_Utils_Tuple2('Apple', 'apple'),
			_Utils_Tuple2('Banana', 'banana'),
			_Utils_Tuple2('Cherry', 'cherry'),
			_Utils_Tuple2('Durian', 'durian')
		]));
var $author$project$TeaUI$Attr$choices = function (list) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'choices',
		A2(
			$elm$json$Json$Encode$list,
			function (_v0) {
				var label = _v0.a;
				var choice = _v0.b;
				return A2(
					$elm$json$Json$Encode$list,
					$elm$core$Basics$identity,
					_List_fromArray(
						[
							$elm$json$Json$Encode$string(label),
							choice
						]));
			},
			list));
};
var $author$project$TeaUI$Attr$filterable = $author$project$TeaUI$Attr$bool('filterable');
var $author$project$TeaUI$Events$onSubmitValue = F2(
	function (decoder, toMsg) {
		return A2(
			$author$project$TeaUI$Events$on,
			'onSubmit',
			A2($elm$json$Json$Decode$map, toMsg, decoder));
	});
var $author$project$TeaUI$Events$onSubmitValues = F2(
	function (decoder, toMsg) {
		return A2(
			$author$project$TeaUI$Events$on,
			'onSubmit',
			A2(
				$elm$json$Json$Decode$map,
				toMsg,
				$elm$json$Json$Decode$list(decoder)));
	});
var $author$project$TeaUI$picker = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-picker', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$selectedValues = function (values) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'selected',
		A2($elm$json$Json$Encode$list, $elm$core$Basics$identity, values));
};
var $author$project$Samples$Picker$view = function (picked) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(30),
				$author$project$TeaUI$Attr$height(12)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Single selection'),
				$author$project$TeaUI$picker(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$choices($author$project$Samples$Picker$choices),
						A2($author$project$TeaUI$Events$onSubmitValue, $elm$json$Json$Decode$string, $author$project$Samples$Picker$Picked)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Multiple, filterable'),
				$author$project$TeaUI$picker(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$choices($author$project$Samples$Picker$choices),
						$author$project$TeaUI$Attr$multiple(true),
						$author$project$TeaUI$Attr$filterable(true),
						$author$project$TeaUI$Attr$selectedValues(
						_List_fromArray(
							[
								$elm$json$Json$Encode$string('banana')
							])),
						A2($author$project$TeaUI$Events$onSubmitValues, $elm$json$Json$Decode$string, $author$project$Samples$Picker$PickedMany)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Picked: ' + picked)
			]));
};
var $author$project$Samples$Picker$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2('nothing yet', $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Picker$update,
		aI: $author$project$Samples$Picker$view
	});
var $author$project$TeaUI$pane = $author$project$TeaUI$node('tui-pane');
var $author$project$Samples$Pane$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(8)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$pane,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'border', true),
					A2($author$project$TeaUI$Attr$bool, 'collapsible', true),
					$author$project$TeaUI$Attr$width(44),
					$author$project$TeaUI$Attr$height(5)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Folders\u000AInbox\u000ADrafts'),
					A2($author$project$TeaUI$text, _List_Nil, 'Files\u000AOne.txt\u000ATwo.txt'),
					A2($author$project$TeaUI$text, _List_Nil, 'Preview\u000ASelected message\u000ADrag separators to resize')
				])),
			A2(
			$author$project$TeaUI$pane,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'border', false),
					A2($author$project$TeaUI$Attr$bool, 'collapsible', false),
					$author$project$TeaUI$Attr$width(44),
					$author$project$TeaUI$Attr$height(3)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Pinned\u000AHome\u000AHelp'),
					A2($author$project$TeaUI$text, _List_Nil, 'Non-collapsible\u000AClick keeps the sidebar open\u000ADrag minimum: 4 columns')
				]))
		]));
var $author$project$Samples$Pane$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Pane$view;
		}
	});
var $author$project$Samples$Page$Changed = $elm$core$Basics$identity;
var $author$project$TeaUI$Attr$activeIndex = $author$project$TeaUI$Attr$int('activeIndex');
var $author$project$TeaUI$Attr$heading = $author$project$TeaUI$Attr$string('heading');
var $author$project$TeaUI$Events$onChangeIndex = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onChange',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$int));
};
var $author$project$TeaUI$page = $author$project$TeaUI$node('tui-page');
var $author$project$TeaUI$pageSection = $author$project$TeaUI$node('tui-page-section');
var $author$project$Samples$Page$view = function (activeIndex) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(36),
				$author$project$TeaUI$Attr$height(11),
				$author$project$TeaUI$Attr$gap(1)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$page,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(36),
						$author$project$TeaUI$Attr$height(6),
						$author$project$TeaUI$Attr$activeIndex(activeIndex),
						$author$project$TeaUI$Events$onChangeIndex($elm$core$Basics$identity)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$pageSection,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$title('Overview')
							]),
						_List_fromArray(
							[
								A2($author$project$TeaUI$text, _List_Nil, 'Overview content (inactive)')
							])),
						A2(
						$author$project$TeaUI$pageSection,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$author$project$TeaUI$text,
								_List_fromArray(
									[
										$author$project$TeaUI$Attr$heading('Details')
									]),
								'Title falls back to child heading\u000APageUp / PageDown changes section\u000AHome / End jumps to an edge')
							])),
						A2(
						$author$project$TeaUI$pageSection,
						_List_fromArray(
							[
								$author$project$TeaUI$Attr$title('')
							]),
						_List_fromArray(
							[
								A2(
								$author$project$TeaUI$text,
								_List_fromArray(
									[
										$author$project$TeaUI$Attr$heading('Hidden title')
									]),
								'Help content (inactive)')
							]))
					])),
				A2(
				$author$project$TeaUI$page,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(36),
						$author$project$TeaUI$Attr$height(4)
					]),
				_List_fromArray(
					[
						A2($author$project$TeaUI$text, _List_Nil, 'Untitled pages: dots without a title'),
						A2($author$project$TeaUI$text, _List_Nil, 'Second untitled page (inactive)')
					]))
			]));
};
var $author$project$Samples$Page$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(1, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var index = _v3;
				return _Utils_Tuple2(index, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Page$view
	});
var $author$project$Samples$Mouse$update = F2(
	function (_v0, _v1) {
		var event = _v0;
		return _Utils_Tuple2(
			{
				u: event.x,
				B: $elm$core$String$fromInt(event.aK) + (', ' + $elm$core$String$fromInt(event.aL))
			},
			$elm$core$Platform$Cmd$none);
	});
var $author$project$Samples$Mouse$MouseEvent = $elm$core$Basics$identity;
var $author$project$TeaUI$mouse = $author$project$TeaUI$node('tui-mouse');
var $author$project$TeaUI$Events$MouseEvent = F8(
	function (name, x, y, button, ctrl, alt, gui, shift) {
		return {P: alt, ak: button, R: ctrl, Y: gui, x: name, ac: shift, aK: x, aL: y};
	});
var $author$project$TeaUI$Events$flag = function (name) {
	return $elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, name, $elm$json$Json$Decode$bool),
				$elm$json$Json$Decode$succeed(false)
			]));
};
var $elm$json$Json$Decode$map8 = _Json_map8;
var $author$project$TeaUI$Events$decodeMouseEvent = A9(
	$elm$json$Json$Decode$map8,
	$author$project$TeaUI$Events$MouseEvent,
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	A2(
		$elm$json$Json$Decode$at,
		_List_fromArray(
			['position', 'x']),
		$elm$json$Json$Decode$int),
	A2(
		$elm$json$Json$Decode$at,
		_List_fromArray(
			['position', 'y']),
		$elm$json$Json$Decode$int),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'button', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])),
	$author$project$TeaUI$Events$flag('ctrl'),
	$author$project$TeaUI$Events$flag('alt'),
	$author$project$TeaUI$Events$flag('gui'),
	$author$project$TeaUI$Events$flag('shift'));
var $author$project$TeaUI$Events$onMouse = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onMouse',
		A2($elm$json$Json$Decode$map, toMsg, $author$project$TeaUI$Events$decodeMouseEvent));
};
var $author$project$Samples$Mouse$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(40),
				$author$project$TeaUI$Attr$height(4)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Click or scroll this region'),
				A2(
				$author$project$TeaUI$mouse,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$width(40),
						$author$project$TeaUI$Attr$height(3),
						A2(
						$author$project$TeaUI$Attr$strings,
						'mouse',
						_List_fromArray(
							['mouse.button.left', 'mouse.wheel'])),
						$author$project$TeaUI$Events$onMouse($elm$core$Basics$identity)
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						_List_fromArray(
							[
								A2($author$project$TeaUI$text, _List_Nil, 'Last event: ' + model.u),
								A2($author$project$TeaUI$text, _List_Nil, 'Position: ' + model.B),
								A2($author$project$TeaUI$text, _List_Nil, 'Ctrl+C quits')
							]))
					]))
			]));
};
var $author$project$Samples$Mouse$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{u: 'none', B: 'none'},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Mouse$update,
		aI: $author$project$Samples$Mouse$view
	});
var $author$project$Samples$Modal$Dismissed = 0;
var $author$project$TeaUI$Style$black = $author$project$TeaUI$Style$Named('black');
var $author$project$TeaUI$Attr$dim = $author$project$TeaUI$Attr$bool('dim');
var $author$project$TeaUI$Attr$dismissOnClick = $author$project$TeaUI$Attr$bool('dismissOnClick');
var $author$project$TeaUI$Attr$dismissOnEsc = $author$project$TeaUI$Attr$bool('dismissOnEsc');
var $author$project$Samples$Modal$document = A2(
	$elm$core$String$join,
	'\u000A',
	_List_fromArray(
		['Document editor', 'Draft: quarterly report', '', '        Hidden draft text', '', '', '', '', 'Underlying content stays put', 'Click outside or Escape to dismiss']));
var $author$project$TeaUI$Style$gray = $author$project$TeaUI$Style$Named('gray');
var $author$project$TeaUI$modal = $author$project$TeaUI$node('tui-modal');
var $author$project$TeaUI$Events$onDismiss = $author$project$TeaUI$Events$constant('onDismiss');
var $author$project$TeaUI$Attr$x = $author$project$TeaUI$Attr$int('x');
var $author$project$TeaUI$Attr$y = $author$project$TeaUI$Attr$int('y');
var $author$project$Samples$Modal$view = function (isOpen) {
	return A2(
		$author$project$TeaUI$zstack,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(36),
				$author$project$TeaUI$Attr$height(10)
			]),
		_Utils_ap(
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(36),
							$author$project$TeaUI$Attr$height(10)
						]),
					$author$project$Samples$Modal$document)
				]),
			isOpen ? _List_fromArray(
				[
					A2(
					$author$project$TeaUI$modal,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$dim(true),
							A2(
							$author$project$TeaUI$Attr$json,
							'dimStyle',
							$author$project$TeaUI$Style$encode(
								$author$project$TeaUI$Style$style(
									_List_fromArray(
										[
											$author$project$TeaUI$Style$foreground($author$project$TeaUI$Style$gray),
											$author$project$TeaUI$Style$background($author$project$TeaUI$Style$black)
										])))),
							$author$project$TeaUI$Attr$dismissOnClick(true),
							$author$project$TeaUI$Attr$dismissOnEsc(true),
							$author$project$TeaUI$Events$onDismiss(0)
						]),
					_List_fromArray(
						[
							A2(
							$author$project$TeaUI$box,
							_List_fromArray(
								[
									$author$project$TeaUI$Attr$x(4),
									$author$project$TeaUI$Attr$y(2),
									$author$project$TeaUI$Attr$width(28),
									$author$project$TeaUI$Attr$height(6),
									$author$project$TeaUI$Attr$border('rounded'),
									$author$project$TeaUI$Attr$title('Publish document?')
								]),
							_List_fromArray(
								[
									A2(
									$author$project$TeaUI$text,
									_List_fromArray(
										[
											$author$project$TeaUI$Attr$padding(1)
										]),
									'Review the changes.\u000AClick outside or Esc.')
								]))
						]))
				]) : _List_Nil));
};
var $author$project$Samples$Modal$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(true, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				return _Utils_Tuple2(false, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Modal$view
	});
var $author$project$TeaUI$logo = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-logo', attributes, _List_Nil);
};
var $author$project$Samples$Logo$view = $author$project$TeaUI$logo(
	_List_fromArray(
		[
			A2($author$project$TeaUI$Attr$bool, 'isAnimating', false),
			A2($author$project$TeaUI$Attr$int, 'seed', 42)
		]));
var $author$project$Samples$Logo$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Logo$view;
		}
	});
var $author$project$TeaUI$log = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-log', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$logs = function (list) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'logs',
		A2(
			$elm$json$Json$Encode$list,
			function (_v0) {
				var level = _v0.a;
				var line = _v0.b;
				return $elm$json$Json$Encode$object(
					_List_fromArray(
						[
							_Utils_Tuple2(
							'level',
							$elm$json$Json$Encode$string(level)),
							_Utils_Tuple2(
							'args',
							A2(
								$elm$json$Json$Encode$list,
								$elm$json$Json$Encode$string,
								_List_fromArray(
									[line])))
						]));
			},
			list));
};
var $author$project$Samples$Log$view = $author$project$TeaUI$log(
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$logs(
			_List_fromArray(
				[
					_Utils_Tuple2('info', 'Server started'),
					_Utils_Tuple2('warn', 'Slow connection'),
					_Utils_Tuple2('error', 'Retry needed\u000ACheck the network')
				]))
		]));
var $author$project$Samples$Log$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Log$view;
		}
	});
var $author$project$TeaUI$lineChart = function (attributes) {
	return A3($author$project$TeaUI$node, 'elm-line-chart', attributes, _List_Nil);
};
var $author$project$Samples$LineChart$view = $author$project$TeaUI$lineChart(
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$points(
			_List_fromArray(
				[
					_Utils_Tuple2(0, 1),
					_Utils_Tuple2(1, 4),
					_Utils_Tuple2(2, 2),
					_Utils_Tuple2(3, 5)
				]))
		]));
var $author$project$Samples$LineChart$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$LineChart$view;
		}
	});
var $author$project$Samples$Legend$item = F2(
	function (key, label) {
		return $elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'key',
					$elm$json$Json$Encode$string(key)),
					_Utils_Tuple2(
					'label',
					$elm$json$Json$Encode$string(label))
				]));
	});
var $author$project$Samples$Legend$items = A2(
	$elm$json$Json$Encode$list,
	$elm$core$Basics$identity,
	_List_fromArray(
		[
			$elm$json$Json$Encode$object(
			_List_fromArray(
				[
					_Utils_Tuple2(
					'key',
					A2(
						$elm$json$Json$Encode$list,
						$elm$json$Json$Encode$string,
						_List_fromArray(
							['up', 'down']))),
					_Utils_Tuple2(
					'label',
					$elm$json$Json$Encode$string('Move'))
				])),
			A2($author$project$Samples$Legend$item, 'enter', 'Select'),
			A2($author$project$Samples$Legend$item, 'escape', 'Cancel'),
			A2($author$project$Samples$Legend$item, 'tab', 'Switch'),
			A2($author$project$Samples$Legend$item, 'C-c', 'Quit')
		]));
var $author$project$TeaUI$legend = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-legend', attributes, _List_Nil);
};
var $author$project$Samples$Legend$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(48),
			$author$project$TeaUI$Attr$height(8),
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$stackDown,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Keyboard hints (48 columns)'),
					$author$project$TeaUI$legend(
					_List_fromArray(
						[
							A2($author$project$TeaUI$Attr$json, 'items', $author$project$Samples$Legend$items)
						]))
				])),
			A2(
			$author$project$TeaUI$stackDown,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$width(24)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Wrapped (24 columns)'),
					$author$project$TeaUI$legend(
					_List_fromArray(
						[
							A2($author$project$TeaUI$Attr$json, 'items', $author$project$Samples$Legend$items),
							$author$project$TeaUI$Attr$purpose('primary')
						]))
				]))
		]));
var $author$project$Samples$Legend$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Legend$view;
		}
	});
var $author$project$Samples$Keyboard$Key = $elm$core$Basics$identity;
var $author$project$TeaUI$keyboard = $author$project$TeaUI$node('tui-keyboard');
var $author$project$TeaUI$Events$KeyEvent = F7(
	function (name, full, _char, ctrl, alt, gui, shift) {
		return {P: alt, al: _char, R: ctrl, W: full, Y: gui, x: name, ac: shift};
	});
var $elm$json$Json$Decode$map7 = _Json_map7;
var $author$project$TeaUI$Events$decodeKeyEvent = A8(
	$elm$json$Json$Decode$map7,
	$author$project$TeaUI$Events$KeyEvent,
	A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'full', $elm$json$Json$Decode$string),
				A2($elm$json$Json$Decode$field, 'name', $elm$json$Json$Decode$string)
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'char', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])),
	$author$project$TeaUI$Events$flag('ctrl'),
	$author$project$TeaUI$Events$flag('alt'),
	$author$project$TeaUI$Events$flag('gui'),
	$author$project$TeaUI$Events$flag('shift'));
var $author$project$TeaUI$Events$onKey = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onKey',
		A2($elm$json$Json$Decode$map, toMsg, $author$project$TeaUI$Events$decodeKeyEvent));
};
var $author$project$Samples$Keyboard$view = function (lastKey) {
	return A2(
		$author$project$TeaUI$keyboard,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(32),
				$author$project$TeaUI$Attr$height(3),
				$author$project$TeaUI$Events$onKey(
				A2(
					$elm$core$Basics$composeR,
					function ($) {
						return $.W;
					},
					$elm$core$Basics$identity))
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$stackDown,
				_List_Nil,
				_List_fromArray(
					[
						A2($author$project$TeaUI$text, _List_Nil, 'Press an unhandled key'),
						A2($author$project$TeaUI$text, _List_Nil, 'Last key: ' + lastKey),
						A2($author$project$TeaUI$text, _List_Nil, 'Ctrl+C quits')
					]))
			]));
};
var $author$project$Samples$Keyboard$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2('none', $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var key = _v3;
				return _Utils_Tuple2(key, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Keyboard$view
	});
var $author$project$Samples$Input$update = F2(
	function (msg, model) {
		switch (msg.$) {
			case 0:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{x: value, p: 'Editing: ' + value}),
					$elm$core$Platform$Cmd$none);
			case 1:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{p: 'Submitted: ' + value}),
					$elm$core$Platform$Cmd$none);
			case 2:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{z: value}),
					$elm$core$Platform$Cmd$none);
			case 3:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{G: value}),
					$elm$core$Platform$Cmd$none);
			case 4:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{v: value}),
					$elm$core$Platform$Cmd$none);
			case 5:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{t: value}),
					$elm$core$Platform$Cmd$none);
			case 6:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{D: value}),
					$elm$core$Platform$Cmd$none);
			default:
				var value = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{A: value}),
					$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Input$Font = function (a) {
	return {$: 5, a: a};
};
var $author$project$Samples$Input$Multiline = function (a) {
	return {$: 4, a: a};
};
var $author$project$Samples$Input$Name = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Input$Note = function (a) {
	return {$: 2, a: a};
};
var $author$project$Samples$Input$Password = function (a) {
	return {$: 7, a: a};
};
var $author$project$Samples$Input$Styled = function (a) {
	return {$: 6, a: a};
};
var $author$project$Samples$Input$Submitted = function (a) {
	return {$: 1, a: a};
};
var $author$project$Samples$Input$Wrapped = function (a) {
	return {$: 3, a: a};
};
var $author$project$TeaUI$Attr$formatStyle = function (value_) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'formatStyle',
		$author$project$TeaUI$Style$encode(value_));
};
var $author$project$TeaUI$input = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-input', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$isEnabled = $author$project$TeaUI$Attr$bool('isEnabled');
var $author$project$TeaUI$Attr$multiline = $author$project$TeaUI$Attr$string('multiline');
var $author$project$TeaUI$Events$onInput = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onChange',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$string));
};
var $author$project$TeaUI$Events$onSubmit = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onSubmit',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$string));
};
var $author$project$TeaUI$Attr$placeholder = $author$project$TeaUI$Attr$string('placeholder');
var $author$project$TeaUI$Attr$secret = $author$project$TeaUI$Attr$bool('secret');
var $author$project$Samples$Input$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(36),
				$author$project$TeaUI$Attr$height(21)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Name (Enter submits)'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.x),
						$author$project$TeaUI$Attr$height(1),
						$author$project$TeaUI$Attr$multiline('submit'),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Name),
						$author$project$TeaUI$Events$onSubmit($author$project$Samples$Input$Submitted)
					])),
				A2($author$project$TeaUI$text, _List_Nil, model.p),
				A2($author$project$TeaUI$text, _List_Nil, 'Empty placeholder'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.z),
						$author$project$TeaUI$Attr$placeholder('Type a note...'),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Note),
						$author$project$TeaUI$Attr$height(1)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Wrapped single line'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.G),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Wrapped),
						$author$project$TeaUI$Attr$wrap(true),
						$author$project$TeaUI$Attr$width(24),
						$author$project$TeaUI$Attr$height(2)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Mixed (Shift+Enter adds a line)'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.v),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Multiline),
						$author$project$TeaUI$Attr$multiline('mixed'),
						$author$project$TeaUI$Attr$wrap(true),
						$author$project$TeaUI$Attr$height(3)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Unicode font'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.t),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Font),
						$author$project$TeaUI$Attr$font('double-struck'),
						$author$project$TeaUI$Attr$height(1)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'ANSI format (value unchanged)'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.D),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Styled),
						$author$project$TeaUI$Attr$formatStyle(
						$author$project$TeaUI$Style$style(
							_List_fromArray(
								[
									$author$project$TeaUI$Style$bold,
									$author$project$TeaUI$Style$foreground($author$project$TeaUI$Style$cyan)
								]))),
						$author$project$TeaUI$Attr$height(1)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Secret (password)'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value(model.A),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Input$Password),
						$author$project$TeaUI$Attr$secret(true),
						$author$project$TeaUI$Attr$height(1)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Disabled'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$value('Not editable'),
						$author$project$TeaUI$Attr$isEnabled(false),
						$author$project$TeaUI$Attr$height(1)
					]))
			]));
};
var $author$project$Samples$Input$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{t: 'TeaUI 123', v: 'first line\u000Asecond line', x: 'TeaUI', z: '', A: 'hunter2', p: 'Ready', D: 'Styled text', G: 'Wrapping keeps this one logical line.'},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Input$update,
		aI: $author$project$Samples$Input$view
	});
var $author$project$Samples$Hotkey$update = F2(
	function (msg, model) {
		if (!msg.$) {
			var key = msg.a;
			return _Utils_Tuple2(
				{h: model.h + 1, m: key},
				$elm$core$Platform$Cmd$none);
		} else {
			var key = msg.a;
			return _Utils_Tuple2(
				{h: 0, m: key},
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Hotkey$Count = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Hotkey$Reset = function (a) {
	return {$: 1, a: a};
};
var $author$project$TeaUI$hotKey = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-hotkey', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$hotKey = $author$project$TeaUI$Attr$string('hotKey');
var $author$project$TeaUI$Events$onPressKey = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onPress',
		A2($elm$json$Json$Decode$map, toMsg, $author$project$TeaUI$Events$decodeKeyEvent));
};
var $author$project$Samples$Hotkey$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(48),
				$author$project$TeaUI$Attr$height(3)
			]),
		_List_fromArray(
			[
				$author$project$TeaUI$hotKey(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$hotKey('x'),
						A2($author$project$TeaUI$Attr$string, 'label', 'Count'),
						$author$project$TeaUI$Events$onPressKey(
						A2(
							$elm$core$Basics$composeR,
							function ($) {
								return $.W;
							},
							$author$project$Samples$Hotkey$Count))
					])),
				$author$project$TeaUI$hotKey(
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$Attr$json,
						'hotKey',
						$elm$json$Json$Encode$object(
							_List_fromArray(
								[
									_Utils_Tuple2(
									'char',
									$elm$json$Json$Encode$string('r')),
									_Utils_Tuple2(
									'ctrl',
									$elm$json$Json$Encode$bool(true))
								]))),
						A2($author$project$TeaUI$Attr$string, 'label', 'Reset'),
						$author$project$TeaUI$Events$onPressKey(
						A2(
							$elm$core$Basics$composeR,
							function ($) {
								return $.W;
							},
							$author$project$Samples$Hotkey$Reset))
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'HotKey registers without drawing'),
				A2($author$project$TeaUI$text, _List_Nil, 'Press x to count; Ctrl+R to reset'),
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				'Count: ' + ($elm$core$String$fromInt(model.h) + (' | Last key: ' + model.m)))
			]));
};
var $author$project$Samples$Hotkey$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{h: 0, m: 'none'},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Hotkey$update,
		aI: $author$project$Samples$Hotkey$view
	});
var $author$project$TeaUI$withText = F4(
	function (tag, prop, attributes, value) {
		return A3(
			$author$project$TeaUI$node,
			tag,
			A2(
				$elm$core$List$cons,
				A2(
					$author$project$TeaUI$Internal$Node$Prop,
					prop,
					$elm$json$Json$Encode$string(value)),
				attributes),
			_List_Nil);
	});
var $author$project$TeaUI$h1 = A2($author$project$TeaUI$withText, 'tui-h1', 'text');
var $author$project$TeaUI$h2 = A2($author$project$TeaUI$withText, 'tui-h2', 'text');
var $author$project$TeaUI$h3 = A2($author$project$TeaUI$withText, 'tui-h3', 'text');
var $author$project$TeaUI$h4 = A2($author$project$TeaUI$withText, 'tui-h4', 'text');
var $author$project$TeaUI$h5 = A2($author$project$TeaUI$withText, 'tui-h5', 'text');
var $author$project$TeaUI$h6 = A2($author$project$TeaUI$withText, 'tui-h6', 'text');
var $author$project$TeaUI$header = A2($author$project$TeaUI$withText, 'tui-header', 'text');
var $author$project$Samples$Header$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(48),
			$author$project$TeaUI$Attr$height(19),
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$h1, _List_Nil, 'H1: Double / bold'),
			A2($author$project$TeaUI$h2, _List_Nil, 'H2: Heavy / bold'),
			A2($author$project$TeaUI$h3, _List_Nil, 'H3: Single / bold'),
			A2($author$project$TeaUI$h4, _List_Nil, 'H4: Single / normal'),
			A2($author$project$TeaUI$h5, _List_Nil, 'H5: Single / dim'),
			A2($author$project$TeaUI$h6, _List_Nil, 'H6: No border / dim'),
			A2(
			$author$project$TeaUI$header,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$border('double'),
					$author$project$TeaUI$Attr$font('double-struck'),
					A2($author$project$TeaUI$Attr$bool, 'bold', false),
					A2($author$project$TeaUI$Attr$bool, 'dim', true)
				]),
			'Custom font')
		]));
var $author$project$Samples$Header$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Header$view;
		}
	});
var $author$project$TeaUI$grid = $author$project$TeaUI$node('tui-grid');
var $author$project$TeaUI$gridRow = $author$project$TeaUI$node('tui-grid-row');
var $author$project$Samples$Grid$row = F2(
	function (attributes, cells) {
		return A2(
			$author$project$TeaUI$gridRow,
			attributes,
			A2(
				$elm$core$List$map,
				$author$project$TeaUI$text(_List_Nil),
				cells));
	});
var $author$project$Samples$Grid$view = A2(
	$author$project$TeaUI$grid,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(12),
			A2(
			$author$project$TeaUI$Attr$json,
			'columns',
			A2(
				$elm$json$Json$Encode$list,
				$elm$core$Basics$identity,
				_List_fromArray(
					[
						$elm$json$Json$Encode$object(_List_Nil),
						$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'align',
								$elm$json$Json$Encode$string('right'))
							])),
						$elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'width',
								$elm$json$Json$Encode$string('fill'))
							]))
					])))
		]),
	_List_fromArray(
		[
			A2(
			$author$project$Samples$Grid$row,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'type', 'header')
				]),
			_List_fromArray(
				['Fruit', 'Qty', 'Note'])),
			A2(
			$author$project$Samples$Grid$row,
			_List_Nil,
			_List_fromArray(
				['Apples', '3', 'fresh'])),
			A2(
			$author$project$Samples$Grid$row,
			_List_Nil,
			_List_fromArray(
				['Bananas', '12', 'ripe'])),
			A2(
			$author$project$Samples$Grid$row,
			_List_Nil,
			_List_fromArray(
				['Cherries', '40'])),
			A2(
			$author$project$Samples$Grid$row,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'type', 'header')
				]),
			_List_fromArray(
				['Total', '55'])),
			A2($author$project$TeaUI$text, _List_Nil, 'Cherries are out of stock.')
		]));
var $author$project$Samples$Grid$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Grid$view;
		}
	});
var $author$project$Samples$Geometry$Layout = $elm$core$Basics$identity;
var $author$project$TeaUI$geometry = $author$project$TeaUI$node('tui-geometry');
var $author$project$TeaUI$Events$size = A3(
	$elm$json$Json$Decode$map2,
	F2(
		function (w, h) {
			return {ao: h, aJ: w};
		}),
	A2($elm$json$Json$Decode$field, 'width', $elm$json$Json$Decode$int),
	A2($elm$json$Json$Decode$field, 'height', $elm$json$Json$Decode$int));
var $author$project$TeaUI$Events$onLayout = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onLayout',
		A2($elm$json$Json$Decode$map, toMsg, $author$project$TeaUI$Events$size));
};
var $elm$core$List$takeReverse = F3(
	function (n, list, kept) {
		takeReverse:
		while (true) {
			if (n <= 0) {
				return kept;
			} else {
				if (!list.b) {
					return kept;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs,
						$temp$kept = A2($elm$core$List$cons, x, kept);
					n = $temp$n;
					list = $temp$list;
					kept = $temp$kept;
					continue takeReverse;
				}
			}
		}
	});
var $elm$core$List$takeTailRec = F2(
	function (n, list) {
		return $elm$core$List$reverse(
			A3($elm$core$List$takeReverse, n, list, _List_Nil));
	});
var $elm$core$List$takeFast = F3(
	function (ctr, n, list) {
		if (n <= 0) {
			return _List_Nil;
		} else {
			var _v0 = _Utils_Tuple2(n, list);
			_v0$1:
			while (true) {
				_v0$5:
				while (true) {
					if (!_v0.b.b) {
						return list;
					} else {
						if (_v0.b.b.b) {
							switch (_v0.a) {
								case 1:
									break _v0$1;
								case 2:
									var _v2 = _v0.b;
									var x = _v2.a;
									var _v3 = _v2.b;
									var y = _v3.a;
									return _List_fromArray(
										[x, y]);
								case 3:
									if (_v0.b.b.b.b) {
										var _v4 = _v0.b;
										var x = _v4.a;
										var _v5 = _v4.b;
										var y = _v5.a;
										var _v6 = _v5.b;
										var z = _v6.a;
										return _List_fromArray(
											[x, y, z]);
									} else {
										break _v0$5;
									}
								default:
									if (_v0.b.b.b.b && _v0.b.b.b.b.b) {
										var _v7 = _v0.b;
										var x = _v7.a;
										var _v8 = _v7.b;
										var y = _v8.a;
										var _v9 = _v8.b;
										var z = _v9.a;
										var _v10 = _v9.b;
										var w = _v10.a;
										var tl = _v10.b;
										return (ctr > 1000) ? A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A2($elm$core$List$takeTailRec, n - 4, tl))))) : A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A3($elm$core$List$takeFast, ctr + 1, n - 4, tl)))));
									} else {
										break _v0$5;
									}
							}
						} else {
							if (_v0.a === 1) {
								break _v0$1;
							} else {
								break _v0$5;
							}
						}
					}
				}
				return list;
			}
			var _v1 = _v0.b;
			var x = _v1.a;
			return _List_fromArray(
				[x]);
		}
	});
var $elm$core$List$take = F2(
	function (n, list) {
		return A3($elm$core$List$takeFast, 0, n, list);
	});
var $author$project$Samples$Geometry$view = function (size) {
	var visible = A2(
		$elm$core$List$indexedMap,
		F2(
			function (index, item) {
				return $elm$core$String$fromInt(index + 1) + ('. ' + item);
			}),
		A2(
			$elm$core$List$take,
			A2($elm$core$Basics$max, 0, size.ao - 1),
			_List_fromArray(
				['Tea', 'Coffee', 'Cocoa', 'Water', 'Juice', 'Milk'])));
	var measurement = 'Content: ' + ($elm$core$String$fromInt(size.aJ) + ('×' + $elm$core$String$fromInt(size.ao)));
	return A2(
		$author$project$TeaUI$geometry,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$padding(1),
				$author$project$TeaUI$Events$onLayout($elm$core$Basics$identity)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$text,
				_List_Nil,
				A2(
					$elm$core$String$join,
					'\u000A',
					A2($elm$core$List$cons, measurement, visible)))
			]));
};
var $author$project$Samples$Geometry$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{ao: 0, aJ: 0},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var size = _v3;
				return _Utils_Tuple2(size, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Geometry$view
	});
var $elm$core$String$contains = _String_contains;
var $author$project$Samples$Form$update = F2(
	function (msg, model) {
		switch (msg.$) {
			case 0:
				var email = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{i: email}),
					$elm$core$Platform$Cmd$none);
			case 1:
				var terms = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{q: terms}),
					$elm$core$Platform$Cmd$none);
			default:
				var errors = _Utils_ap(
					A2($elm$core$String$contains, '@', model.i) ? _List_Nil : _List_fromArray(
						['Email needs an @']),
					model.q ? _List_Nil : _List_fromArray(
						['Accept the terms']));
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							j: errors,
							p: $elm$core$List$isEmpty(errors) ? ('Signed up: ' + model.i) : model.p
						}),
					$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Form$Email = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Form$Submit = {$: 2};
var $author$project$Samples$Form$Terms = function (a) {
	return {$: 1, a: a};
};
var $author$project$TeaUI$checkbox = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-checkbox', attributes, _List_Nil);
};
var $author$project$TeaUI$form = $author$project$TeaUI$node('tui-form');
var $author$project$TeaUI$Attr$formName = $author$project$TeaUI$Attr$string('formName');
var $author$project$TeaUI$formSubmitButton = $author$project$TeaUI$node('tui-form-submit-button');
var $author$project$TeaUI$label = A2($author$project$TeaUI$withText, 'tui-label', 'text');
var $elm$core$Basics$not = _Basics_not;
var $author$project$TeaUI$Events$onSubmitForm = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onSubmit',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$value));
};
var $author$project$TeaUI$Style$red = $author$project$TeaUI$Style$Named('red');
var $author$project$Samples$Form$view = function (model) {
	return A2(
		$author$project$TeaUI$form,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(32),
				$author$project$TeaUI$Attr$height(10),
				$author$project$TeaUI$Events$onSubmitForm(
				function (_v0) {
					return $author$project$Samples$Form$Submit;
				})
			]),
		_List_fromArray(
			[
				A2(
				$author$project$TeaUI$box,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$border('none'),
						$author$project$TeaUI$Attr$padding(1),
						$author$project$TeaUI$Attr$isVisible(
						!$elm$core$List$isEmpty(model.j))
					]),
				_List_fromArray(
					[
						A2(
						$author$project$TeaUI$stackDown,
						_List_Nil,
						A2(
							$elm$core$List$map,
							$author$project$TeaUI$text(
								_List_fromArray(
									[
										$author$project$TeaUI$Attr$style(
										$author$project$TeaUI$Style$style(
											_List_fromArray(
												[
													$author$project$TeaUI$Style$foreground($author$project$TeaUI$Style$red)
												])))
									])),
							model.j))
					])),
				A2(
				$author$project$TeaUI$label,
				_List_fromArray(
					[
						A2($author$project$TeaUI$Attr$string, 'for', 'email')
					]),
				'Email (Enter submits)'),
				$author$project$TeaUI$input(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$formName('email'),
						$author$project$TeaUI$Attr$value(model.i),
						$author$project$TeaUI$Events$onInput($author$project$Samples$Form$Email),
						$author$project$TeaUI$Attr$multiline('submit')
					])),
				$author$project$TeaUI$checkbox(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$formName('terms'),
						$author$project$TeaUI$Attr$title('Accept terms'),
						$author$project$TeaUI$Attr$boolValue(model.q),
						$author$project$TeaUI$Events$onCheck($author$project$Samples$Form$Terms)
					])),
				A2(
				$author$project$TeaUI$formSubmitButton,
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$title('Sign up')
					]),
				_List_Nil),
				A2($author$project$TeaUI$text, _List_Nil, model.p)
			]));
};
var $author$project$Samples$Form$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{i: 'ada', j: _List_Nil, p: 'Not signed up', q: false},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Form$update,
		aI: $author$project$Samples$Form$view
	});
var $author$project$Samples$FontStyle$Changed = $elm$core$Basics$identity;
var $author$project$Samples$FontStyle$Model = F4(
	function (bold, italic, underline, strikethrough) {
		return {H: bold, K: italic, M: strikethrough, N: underline};
	});
var $author$project$Samples$FontStyle$decoder = A5(
	$elm$json$Json$Decode$map4,
	$author$project$Samples$FontStyle$Model,
	A2($elm$json$Json$Decode$field, 'bold', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'italic', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'underline', $elm$json$Json$Decode$bool),
	A2($elm$json$Json$Decode$field, 'strikethrough', $elm$json$Json$Decode$bool));
var $author$project$Samples$FontStyle$fields = function (value) {
	return _List_fromArray(
		[
			_Utils_Tuple2('bold', value.H),
			_Utils_Tuple2('italic', value.K),
			_Utils_Tuple2('underline', value.N),
			_Utils_Tuple2('strikethrough', value.M)
		]);
};
var $author$project$TeaUI$fontStyle = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-font-style', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$jsonValue = $author$project$TeaUI$Attr$json('value');
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
var $author$project$Samples$FontStyle$view = function (model) {
	var enabled = A2(
		$elm$core$List$map,
		$elm$core$Tuple$first,
		A2(
			$elm$core$List$filter,
			$elm$core$Tuple$second,
			$author$project$Samples$FontStyle$fields(model)));
	var description = $elm$core$List$isEmpty(enabled) ? 'none' : A2($elm$core$String$join, ', ', enabled);
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(48),
				$author$project$TeaUI$Attr$height(5),
				$author$project$TeaUI$Attr$gap(1)
			]),
		_List_fromArray(
			[
				$author$project$TeaUI$fontStyle(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$jsonValue(
						$elm$json$Json$Encode$object(
							A2(
								$elm$core$List$map,
								$elm$core$Tuple$mapSecond($elm$json$Json$Encode$bool),
								$author$project$Samples$FontStyle$fields(model)))),
						A2($author$project$TeaUI$Events$onChangeValue, $author$project$Samples$FontStyle$decoder, $elm$core$Basics$identity)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Enabled: ' + description)
			]));
};
var $author$project$Samples$FontStyle$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{H: true, K: false, M: false, N: true},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$FontStyle$view
	});
var $author$project$Samples$Dropdown$update = F2(
	function (msg, model) {
		if (!msg.$) {
			var value = msg.a;
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{C: value}),
				$elm$core$Platform$Cmd$none);
		} else {
			var values = msg.a;
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{w: values}),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Dropdown$Selected = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Dropdown$SelectedMultiple = function (a) {
	return {$: 1, a: a};
};
var $author$project$Samples$Dropdown$choices = A2(
	$elm$core$List$map,
	$elm$core$Tuple$mapSecond($elm$json$Json$Encode$string),
	_List_fromArray(
		[
			_Utils_Tuple2('Apple', 'apple'),
			_Utils_Tuple2('Banana', 'banana'),
			_Utils_Tuple2('Cherry', 'cherry')
		]));
var $author$project$TeaUI$dropdown = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-dropdown', attributes, _List_Nil);
};
var $author$project$TeaUI$Events$onSelectValue = F2(
	function (decoder, toMsg) {
		return A2(
			$author$project$TeaUI$Events$on,
			'onSelect',
			A2($elm$json$Json$Decode$map, toMsg, decoder));
	});
var $author$project$TeaUI$Events$onSelectValues = F2(
	function (decoder, toMsg) {
		return A2(
			$author$project$TeaUI$Events$on,
			'onSelect',
			A2(
				$elm$json$Json$Decode$map,
				toMsg,
				$elm$json$Json$Decode$list(decoder)));
	});
var $author$project$Samples$Dropdown$view = function (model) {
	return A2(
		$author$project$TeaUI$stackDown,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$width(30),
				$author$project$TeaUI$Attr$height(12)
			]),
		_List_fromArray(
			[
				A2($author$project$TeaUI$text, _List_Nil, 'Single selection'),
				$author$project$TeaUI$dropdown(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$choices($author$project$Samples$Dropdown$choices),
						$author$project$TeaUI$Attr$title('Pick a fruit'),
						$author$project$TeaUI$Attr$multiple(false),
						A2(
						$author$project$TeaUI$Attr$json,
						'selected',
						A2(
							$elm$core$Maybe$withDefault,
							$elm$json$Json$Encode$null,
							A2($elm$core$Maybe$map, $elm$json$Json$Encode$string, model.C))),
						$author$project$TeaUI$Attr$height(1),
						A2(
						$author$project$TeaUI$Events$onSelectValue,
						$elm$json$Json$Decode$nullable($elm$json$Json$Decode$string),
						$author$project$Samples$Dropdown$Selected)
					])),
				A2($author$project$TeaUI$text, _List_Nil, 'Multiple selection'),
				$author$project$TeaUI$dropdown(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$choices($author$project$Samples$Dropdown$choices),
						$author$project$TeaUI$Attr$title('Pick several fruits'),
						$author$project$TeaUI$Attr$multiple(true),
						A2(
						$author$project$TeaUI$Attr$json,
						'selected',
						A2($elm$json$Json$Encode$list, $elm$json$Json$Encode$string, model.w)),
						$author$project$TeaUI$Attr$height(1),
						A2($author$project$TeaUI$Events$onSelectValues, $elm$json$Json$Decode$string, $author$project$Samples$Dropdown$SelectedMultiple)
					])),
				$author$project$TeaUI$space(
				_List_fromArray(
					[
						$author$project$TeaUI$Attr$flex(1)
					]))
			]));
};
var $author$project$Samples$Dropdown$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					{
						w: _List_fromArray(
							['apple', 'cherry']),
						C: $elm$core$Maybe$Nothing
					},
					$elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Dropdown$update,
		aI: $author$project$Samples$Dropdown$view
	});
var $author$project$TeaUI$drawer = F2(
	function (attributes, parts) {
		return A3(
			$author$project$TeaUI$node,
			'tui-drawer',
			attributes,
			_List_fromArray(
				[parts.Q, parts.U]));
	});
var $author$project$TeaUI$Attr$isOpen = $author$project$TeaUI$Attr$bool('isOpen');
var $author$project$Samples$Drawer$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(32),
			$author$project$TeaUI$Attr$height(10),
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$drawer,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('right'),
					$author$project$TeaUI$Attr$isOpen(true),
					$author$project$TeaUI$Attr$title('Folders'),
					$author$project$TeaUI$Attr$hotKey('A-d'),
					$author$project$TeaUI$Attr$width(32),
					$author$project$TeaUI$Attr$height(6)
				]),
			{
				Q: A2($author$project$TeaUI$text, _List_Nil, 'Messages\u000APick a folder\u000AAlt+D toggles'),
				U: A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(12)
						]),
					'Inbox\u000ADrafts\u000AArchive')
			}),
			A2(
			$author$project$TeaUI$drawer,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('left'),
					A2($author$project$TeaUI$Attr$bool, 'hidesWhenClosed', true),
					$author$project$TeaUI$Attr$hotKey('A-h'),
					$author$project$TeaUI$Attr$title('Settings'),
					$author$project$TeaUI$Attr$width(32),
					$author$project$TeaUI$Attr$height(3)
				]),
			{
				Q: A2($author$project$TeaUI$text, _List_Nil, 'Hidden when closed\u000AAlt+H opens hidden panel\u000AFull-width content, no chrome'),
				U: A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$width(12)
						]),
					'Preferences')
			})
		]));
var $author$project$Samples$Drawer$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Drawer$view;
		}
	});
var $author$project$TeaUI$digits = A2($author$project$TeaUI$withText, 'tui-digits', 'text');
var $author$project$Samples$Digits$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$digits, _List_Nil, 'tea\u000A3.14'),
			A2(
			$author$project$TeaUI$digits,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'bold', true),
					$author$project$TeaUI$Attr$style(
					$author$project$TeaUI$Style$style(
						_List_fromArray(
							[
								$author$project$TeaUI$Style$foreground($author$project$TeaUI$Style$cyan)
							])))
				]),
			'2026')
		]));
var $author$project$Samples$Digits$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Digits$view;
		}
	});
var $author$project$TeaUI$desktop = $author$project$TeaUI$node('tui-desktop');
var $author$project$Samples$Desktop$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(44),
			$author$project$TeaUI$Attr$height(17)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$desktop,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$height(9)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Notes'),
							$author$project$TeaUI$Attr$x(0),
							$author$project$TeaUI$Attr$y(0),
							$author$project$TeaUI$Attr$width(24),
							$author$project$TeaUI$Attr$height(6)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'floating layout')
						])),
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Tools'),
							$author$project$TeaUI$Attr$x(18),
							$author$project$TeaUI$Attr$y(3),
							$author$project$TeaUI$Attr$width(26),
							$author$project$TeaUI$Attr$height(6)
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'drag the title bar')
						])),
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Help'),
							A2($author$project$TeaUI$Attr$bool, 'isMinimized', true)
						]),
					_List_Nil)
				])),
			A2(
			$author$project$TeaUI$desktop,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$string, 'layout', 'tiled'),
					$author$project$TeaUI$Attr$height(8)
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Main')
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'tiled layout')
						])),
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Stacked')
						]),
					_List_fromArray(
						[
							A2($author$project$TeaUI$text, _List_Nil, 'drag the border')
						])),
					A2(
					$author$project$TeaUI$window,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$title('Minimized'),
							A2($author$project$TeaUI$Attr$bool, 'isMinimized', true)
						]),
					_List_Nil)
				]))
		]));
var $author$project$Samples$Desktop$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Desktop$view;
		}
	});
var $author$project$Samples$ConsoleLog$view = $author$project$TeaUI$log(
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(36),
			$author$project$TeaUI$Attr$height(5),
			$author$project$TeaUI$Attr$logs(
			_List_fromArray(
				[
					_Utils_Tuple2('log', 'Application ready'),
					_Utils_Tuple2('info', 'Server started'),
					_Utils_Tuple2('warn', 'Slow connection'),
					_Utils_Tuple2('error', 'Retry needed\u000ACheck the network')
				]))
		]));
var $author$project$Samples$ConsoleLog$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$ConsoleLog$view;
		}
	});
var $author$project$TeaUI$collapsibleText = A2($author$project$TeaUI$withText, 'tui-collapsible-text', 'text');
var $author$project$TeaUI$Attr$preview = $author$project$TeaUI$Attr$int('preview');
var $author$project$Samples$CollapsibleText$view = A2(
	$author$project$TeaUI$collapsibleText,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$preview(2),
			$author$project$TeaUI$Attr$purpose('primary'),
			$author$project$TeaUI$Attr$width(32),
			$author$project$TeaUI$Attr$height(4)
		]),
	'Deployment summary\u000A3 checks passed\u000ANo warnings found\u000AReady to release');
var $author$project$Samples$CollapsibleText$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$CollapsibleText$view;
		}
	});
var $author$project$TeaUI$collapsible = F2(
	function (attributes, _v0) {
		var expanded = _v0.J;
		var collapsed = _v0.I;
		return A3(
			$author$project$TeaUI$node,
			'tui-collapsible',
			attributes,
			_List_fromArray(
				[collapsed, expanded]));
	});
var $author$project$TeaUI$Attr$isCollapsed = $author$project$TeaUI$Attr$bool('isCollapsed');
var $author$project$TeaUI$Attr$showCollapsed = $author$project$TeaUI$Attr$bool('showCollapsed');
var $author$project$Samples$Collapsible$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(32),
			$author$project$TeaUI$Attr$height(8),
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$collapsible,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$isCollapsed(true),
					$author$project$TeaUI$Attr$preview(2)
				]),
			{
				I: A2($author$project$TeaUI$text, _List_Nil, 'Two-line preview\u000AClick to expand\u000AHidden preview line'),
				J: A2($author$project$TeaUI$text, _List_Nil, 'Hidden expanded content')
			}),
			A2(
			$author$project$TeaUI$collapsible,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$isCollapsed(false)
				]),
			{
				I: A2($author$project$TeaUI$text, _List_Nil, 'Replaced preview'),
				J: A2($author$project$TeaUI$text, _List_Nil, 'Expanded content\u000AClick to collapse')
			}),
			A2(
			$author$project$TeaUI$collapsible,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$isCollapsed(false),
					$author$project$TeaUI$Attr$showCollapsed(true)
				]),
			{
				I: A2($author$project$TeaUI$text, _List_Nil, 'Summary stays visible'),
				J: A2($author$project$TeaUI$text, _List_Nil, 'Additional details')
			})
		]));
var $author$project$Samples$Collapsible$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Collapsible$view;
		}
	});
var $author$project$Samples$Checkbox$Changed = $elm$core$Basics$identity;
var $author$project$Samples$Checkbox$view = function (value) {
	return $author$project$TeaUI$checkbox(
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$title(
				'Notifications: ' + (value ? 'on' : 'off')),
				$author$project$TeaUI$Attr$boolValue(value),
				$author$project$TeaUI$Attr$purpose('primary'),
				$author$project$TeaUI$Attr$width(24),
				$author$project$TeaUI$Attr$height(1),
				$author$project$TeaUI$Events$onCheck($elm$core$Basics$identity)
			]));
};
var $author$project$Samples$Checkbox$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(false, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, _v4) {
				var value = _v3;
				return _Utils_Tuple2(value, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Checkbox$view
	});
var $author$project$TeaUI$canvas = function (attributes) {
	return A3($author$project$TeaUI$node, 'elm-canvas', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$CanvasOp = $elm$core$Basics$identity;
var $author$project$TeaUI$Attr$canvasOp = F2(
	function (name, args) {
		return A2(
			$elm$json$Json$Encode$list,
			$elm$core$Basics$identity,
			A2(
				$elm$core$List$cons,
				$elm$json$Json$Encode$string(name),
				A2($elm$core$List$map, $elm$json$Json$Encode$int, args)));
	});
var $author$project$TeaUI$Attr$canvasCircle = F2(
	function (_v0, radius) {
		var cx = _v0.a;
		var cy = _v0.b;
		return A2(
			$author$project$TeaUI$Attr$canvasOp,
			'circle',
			_List_fromArray(
				[cx, cy, radius]));
	});
var $author$project$TeaUI$Attr$canvasLine = F2(
	function (_v0, _v1) {
		var x0 = _v0.a;
		var y0 = _v0.b;
		var x1 = _v1.a;
		var y1 = _v1.b;
		return A2(
			$author$project$TeaUI$Attr$canvasOp,
			'line',
			_List_fromArray(
				[x0, y0, x1, y1]));
	});
var $author$project$TeaUI$Attr$canvasOps = function (ops) {
	return A2(
		$author$project$TeaUI$Attr$json,
		'ops',
		A2(
			$elm$json$Json$Encode$list,
			function (_v0) {
				var op = _v0;
				return op;
			},
			ops));
};
var $author$project$TeaUI$Attr$canvasRect = function (r) {
	return A2(
		$author$project$TeaUI$Attr$canvasOp,
		'rect',
		_List_fromArray(
			[r.aK, r.aL, r.aJ, r.ao]));
};
var $author$project$Samples$Canvas$view = $author$project$TeaUI$canvas(
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(24),
			$author$project$TeaUI$Attr$height(8),
			$author$project$TeaUI$Attr$canvasOps(
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$canvasRect(
					{ao: 32, aJ: 48, aK: 0, aL: 0}),
					A2(
					$author$project$TeaUI$Attr$canvasLine,
					_Utils_Tuple2(0, 31),
					_Utils_Tuple2(47, 0)),
					A2(
					$author$project$TeaUI$Attr$canvasCircle,
					_Utils_Tuple2(24, 16),
					10)
				]))
		]));
var $author$project$Samples$Canvas$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Canvas$view;
		}
	});
var $author$project$TeaUI$callout = $author$project$TeaUI$node('tui-callout');
var $author$project$Samples$Callout$view = A2(
	$author$project$TeaUI$callout,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$title('Note'),
			$author$project$TeaUI$Attr$purpose('primary')
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Remember to save your work.')
		]));
var $author$project$Samples$Callout$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Callout$view;
		}
	});
var $author$project$Samples$Calendar$TimeZoneLoaded = function (a) {
	return {$: 2, a: a};
};
var $elm$time$Time$Name = function (a) {
	return {$: 0, a: a};
};
var $elm$time$Time$Offset = function (a) {
	return {$: 1, a: a};
};
var $elm$time$Time$Zone = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$time$Time$customZone = $elm$time$Time$Zone;
var $elm$time$Time$here = _Time_here(0);
var $elm$time$Time$Posix = $elm$core$Basics$identity;
var $elm$time$Time$millisToPosix = $elm$core$Basics$identity;
var $elm$time$Time$flooredDiv = F2(
	function (numerator, denominator) {
		return $elm$core$Basics$floor(numerator / denominator);
	});
var $elm$time$Time$posixToMillis = function (_v0) {
	var millis = _v0;
	return millis;
};
var $elm$time$Time$toAdjustedMinutesHelp = F3(
	function (defaultOffset, posixMinutes, eras) {
		toAdjustedMinutesHelp:
		while (true) {
			if (!eras.b) {
				return posixMinutes + defaultOffset;
			} else {
				var era = eras.a;
				var olderEras = eras.b;
				if (_Utils_cmp(era.L, posixMinutes) < 0) {
					return posixMinutes + era._;
				} else {
					var $temp$defaultOffset = defaultOffset,
						$temp$posixMinutes = posixMinutes,
						$temp$eras = olderEras;
					defaultOffset = $temp$defaultOffset;
					posixMinutes = $temp$posixMinutes;
					eras = $temp$eras;
					continue toAdjustedMinutesHelp;
				}
			}
		}
	});
var $elm$time$Time$toAdjustedMinutes = F2(
	function (_v0, time) {
		var defaultOffset = _v0.a;
		var eras = _v0.b;
		return A3(
			$elm$time$Time$toAdjustedMinutesHelp,
			defaultOffset,
			A2(
				$elm$time$Time$flooredDiv,
				$elm$time$Time$posixToMillis(time),
				60000),
			eras);
	});
var $elm$time$Time$toCivil = function (minutes) {
	var rawDay = A2($elm$time$Time$flooredDiv, minutes, 60 * 24) + 719468;
	var era = (((rawDay >= 0) ? rawDay : (rawDay - 146096)) / 146097) | 0;
	var dayOfEra = rawDay - (era * 146097);
	var yearOfEra = ((((dayOfEra - ((dayOfEra / 1460) | 0)) + ((dayOfEra / 36524) | 0)) - ((dayOfEra / 146096) | 0)) / 365) | 0;
	var dayOfYear = dayOfEra - (((365 * yearOfEra) + ((yearOfEra / 4) | 0)) - ((yearOfEra / 100) | 0));
	var mp = (((5 * dayOfYear) + 2) / 153) | 0;
	var month = mp + ((mp < 10) ? 3 : (-9));
	var year = yearOfEra + (era * 400);
	return {
		S: (dayOfYear - ((((153 * mp) + 2) / 5) | 0)) + 1,
		Z: month,
		ae: year + ((month <= 2) ? 1 : 0)
	};
};
var $elm$time$Time$toDay = F2(
	function (zone, time) {
		return $elm$time$Time$toCivil(
			A2($elm$time$Time$toAdjustedMinutes, zone, time)).S;
	});
var $elm$core$Basics$modBy = _Basics_modBy;
var $elm$time$Time$toHour = F2(
	function (zone, time) {
		return A2(
			$elm$core$Basics$modBy,
			24,
			A2(
				$elm$time$Time$flooredDiv,
				A2($elm$time$Time$toAdjustedMinutes, zone, time),
				60));
	});
var $elm$time$Time$toMinute = F2(
	function (zone, time) {
		return A2(
			$elm$core$Basics$modBy,
			60,
			A2($elm$time$Time$toAdjustedMinutes, zone, time));
	});
var $elm$time$Time$utc = A2($elm$time$Time$Zone, 0, _List_Nil);
var $author$project$Samples$Calendar$localMidnight = F2(
	function (zone, noonMillis) {
		var noon = $elm$time$Time$millisToPosix(noonMillis);
		var elapsed = ((A2($elm$time$Time$toHour, zone, noon) * 60) + A2($elm$time$Time$toMinute, zone, noon)) * 60000;
		var dayOffset = _Utils_eq(
			A2($elm$time$Time$toDay, zone, noon),
			A2($elm$time$Time$toDay, $elm$time$Time$utc, noon)) ? 0 : (-86400000);
		return (noonMillis + dayOffset) - elapsed;
	});
var $author$project$Samples$Calendar$initialModel = function (zone) {
	return {
		s: A2($author$project$Samples$Calendar$localMidnight, zone, 1782734400000),
		F: A2($author$project$Samples$Calendar$localMidnight, zone, 1780315200000)
	};
};
var $elm$core$Task$Perform = $elm$core$Basics$identity;
var $elm$core$Task$succeed = _Scheduler_succeed;
var $elm$core$Task$init = $elm$core$Task$succeed(0);
var $elm$core$Task$andThen = _Scheduler_andThen;
var $elm$core$Task$map = F2(
	function (func, taskA) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return $elm$core$Task$succeed(
					func(a));
			},
			taskA);
	});
var $elm$core$Task$map2 = F3(
	function (func, taskA, taskB) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return A2(
					$elm$core$Task$andThen,
					function (b) {
						return $elm$core$Task$succeed(
							A2(func, a, b));
					},
					taskB);
			},
			taskA);
	});
var $elm$core$Task$sequence = function (tasks) {
	return A3(
		$elm$core$List$foldr,
		$elm$core$Task$map2($elm$core$List$cons),
		$elm$core$Task$succeed(_List_Nil),
		tasks);
};
var $elm$core$Platform$sendToApp = _Platform_sendToApp;
var $elm$core$Task$spawnCmd = F2(
	function (router, _v0) {
		var task = _v0;
		return _Scheduler_spawn(
			A2(
				$elm$core$Task$andThen,
				$elm$core$Platform$sendToApp(router),
				task));
	});
var $elm$core$Task$onEffects = F3(
	function (router, commands, state) {
		return A2(
			$elm$core$Task$map,
			function (_v0) {
				return 0;
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Task$spawnCmd(router),
					commands)));
	});
var $elm$core$Task$onSelfMsg = F3(
	function (_v0, _v1, _v2) {
		return $elm$core$Task$succeed(0);
	});
var $elm$core$Task$cmdMap = F2(
	function (tagger, _v0) {
		var task = _v0;
		return A2($elm$core$Task$map, tagger, task);
	});
_Platform_effectManagers['Task'] = _Platform_createManager($elm$core$Task$init, $elm$core$Task$onEffects, $elm$core$Task$onSelfMsg, $elm$core$Task$cmdMap);
var $elm$core$Task$command = _Platform_leaf('Task');
var $elm$core$Task$perform = F2(
	function (toMessage, task) {
		return $elm$core$Task$command(
			A2($elm$core$Task$map, toMessage, task));
	});
var $author$project$Samples$Calendar$update = F2(
	function (msg, model) {
		switch (msg.$) {
			case 0:
				var date = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{s: date}),
					$elm$core$Platform$Cmd$none);
			case 1:
				var date = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{F: date}),
					$elm$core$Platform$Cmd$none);
			default:
				var zone = msg.a;
				return _Utils_Tuple2(
					$author$project$Samples$Calendar$initialModel(zone),
					$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Samples$Calendar$DateChanged = function (a) {
	return {$: 0, a: a};
};
var $author$project$Samples$Calendar$VisibleDateChanged = function (a) {
	return {$: 1, a: a};
};
var $author$project$TeaUI$calendar = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-calendar', attributes, _List_Nil);
};
var $author$project$TeaUI$Attr$dateProp = F2(
	function (name, millis) {
		return A2(
			$author$project$TeaUI$Attr$json,
			name,
			$elm$json$Json$Encode$object(
				_List_fromArray(
					[
						_Utils_Tuple2(
						'$teaui',
						$elm$json$Json$Encode$string('date')),
						_Utils_Tuple2(
						'ms',
						$elm$json$Json$Encode$int(millis))
					])));
	});
var $author$project$TeaUI$Attr$date = $author$project$TeaUI$Attr$dateProp('date');
var $author$project$TeaUI$Events$onVisibleDate = function (toMsg) {
	return A2(
		$author$project$TeaUI$Events$on,
		'onChangeVisible',
		A2($elm$json$Json$Decode$map, toMsg, $elm$json$Json$Decode$int));
};
var $author$project$TeaUI$Attr$visibleDate = $author$project$TeaUI$Attr$dateProp('visibleDate');
var $author$project$Samples$Calendar$view = function (model) {
	return $author$project$TeaUI$calendar(
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$date(model.s),
				$author$project$TeaUI$Attr$visibleDate(model.F),
				A2(
				$author$project$TeaUI$Events$on,
				'onChange',
				A2($elm$json$Json$Decode$map, $author$project$Samples$Calendar$DateChanged, $elm$json$Json$Decode$int)),
				$author$project$TeaUI$Events$onVisibleDate($author$project$Samples$Calendar$VisibleDateChanged)
			]));
};
var $author$project$Samples$Calendar$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(
					$author$project$Samples$Calendar$initialModel($elm$time$Time$utc),
					A2($elm$core$Task$perform, $author$project$Samples$Calendar$TimeZoneLoaded, $elm$time$Time$here));
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: $author$project$Samples$Calendar$update,
		aI: $author$project$Samples$Calendar$view
	});
var $author$project$Samples$Button$Clicked = 0;
var $author$project$TeaUI$button = $author$project$TeaUI$node('tui-button');
var $author$project$Samples$Button$view = function (clicks) {
	return A2(
		$author$project$TeaUI$button,
		_List_fromArray(
			[
				$author$project$TeaUI$Attr$title(
				'Clicks: ' + $elm$core$String$fromInt(clicks)),
				$author$project$TeaUI$Attr$purpose('primary'),
				$author$project$TeaUI$Attr$hotKey('c'),
				$author$project$TeaUI$Attr$width(24),
				$author$project$TeaUI$Attr$height(3),
				$author$project$TeaUI$Events$onClick(0)
			]),
		_List_Nil);
};
var $author$project$Samples$Button$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, clicks) {
				return _Utils_Tuple2(clicks + 1, $elm$core$Platform$Cmd$none);
			}),
		aI: $author$project$Samples$Button$view
	});
var $author$project$TeaUI$breadcrumb = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-breadcrumb', attributes, _List_Nil);
};
var $author$project$Samples$Breadcrumb$view = $author$project$TeaUI$breadcrumb(
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$Attr$json,
			'items',
			A2(
				$elm$json$Json$Encode$list,
				function (title) {
					return $elm$json$Json$Encode$object(
						_List_fromArray(
							[
								_Utils_Tuple2(
								'title',
								$elm$json$Json$Encode$string(title))
							]));
				},
				_List_fromArray(
					['Home', 'Products', 'Electronics'])))
		]));
var $author$project$Samples$Breadcrumb$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Breadcrumb$view;
		}
	});
var $author$project$Samples$Box$view = A2(
	$author$project$TeaUI$box,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$border('rounded'),
			$author$project$TeaUI$Attr$title('Greeting'),
			A2($author$project$TeaUI$Attr$bool, 'highlight', true),
			$author$project$TeaUI$Attr$location('center'),
			$author$project$TeaUI$Attr$width(24),
			$author$project$TeaUI$Attr$height(5)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Hello from a box!')
		]));
var $author$project$Samples$Box$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Box$view;
		}
	});
var $author$project$Samples$BarChart$view = $author$project$TeaUI$barChart(
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$points(
			_List_fromArray(
				[
					_Utils_Tuple2(0, 2),
					_Utils_Tuple2(1, 4),
					_Utils_Tuple2(2, 6),
					_Utils_Tuple2(3, 8)
				])),
			A2($author$project$TeaUI$Attr$int, 'barWidth', 2)
		]));
var $author$project$Samples$BarChart$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$BarChart$view;
		}
	});
var $author$project$TeaUI$badge = A2($author$project$TeaUI$withText, 'tui-badge', 'text');
var $author$project$Samples$Badge$view = A2(
	$author$project$TeaUI$badge,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$purpose('proceed')
		]),
	'Ready');
var $author$project$Samples$Badge$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Badge$view;
		}
	});
var $author$project$TeaUI$autoLegend = function (attributes) {
	return A3($author$project$TeaUI$node, 'tui-auto-legend', attributes, _List_Nil);
};
var $author$project$Samples$AutoLegend$view = A2(
	$author$project$TeaUI$stackDown,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(48),
			$author$project$TeaUI$Attr$height(4),
			$author$project$TeaUI$Attr$gap(1)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$zstack,
			_List_Nil,
			_List_fromArray(
				[
					$author$project$TeaUI$input(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$value('Search docs')
						])),
					$author$project$TeaUI$hotKey(
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$hotKey('C-c'),
							A2($author$project$TeaUI$Attr$string, 'label', 'Quit')
						]))
				])),
			$author$project$TeaUI$autoLegend(_List_Nil)
		]));
var $author$project$Samples$AutoLegend$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$AutoLegend$view;
		}
	});
var $author$project$TeaUI$at = $author$project$TeaUI$node('tui-at');
var $author$project$Samples$At$view = A2(
	$author$project$TeaUI$zstack,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(28),
			$author$project$TeaUI$Attr$height(5)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('top-left')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Start')
				])),
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('top-right')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Ready')
				])),
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('center')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'TeaUI')
				])),
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('bottom-left')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Help')
				])),
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('bottom-right')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Exit')
				]))
		]));
var $author$project$Samples$At$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$At$view;
		}
	});
var $author$project$Samples$Alignment$view = A2(
	$author$project$TeaUI$alignmentScope,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(40),
			$author$project$TeaUI$Attr$height(6)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$placement,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$placeLeft(
					$author$project$TeaUI$Attr$edge(0)),
					$author$project$TeaUI$Attr$placeRight(
					A2($author$project$TeaUI$Attr$alignedTo, 'cards', -1))
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$text,
					_List_fromArray(
						[
							$author$project$TeaUI$Attr$wrap(true)
						]),
					'This text stops one column before the widest card.')
				])),
			A2(
			$author$project$TeaUI$at,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$location('top-right')
				]),
			_List_fromArray(
				[
					A2(
					$author$project$TeaUI$stackDown,
					_List_Nil,
					_List_fromArray(
						[
							$author$project$TeaUI$alignment(
							_List_fromArray(
								[
									$author$project$TeaUI$Attr$alignmentPoint('cards')
								])),
							A2(
							$author$project$TeaUI$stackLeft,
							_List_Nil,
							_List_fromArray(
								[
									A2(
									$author$project$TeaUI$box,
									_List_Nil,
									_List_fromArray(
										[
											A2($author$project$TeaUI$text, _List_Nil, 'Ready')
										]))
								])),
							A2(
							$author$project$TeaUI$stackLeft,
							_List_Nil,
							_List_fromArray(
								[
									A2(
									$author$project$TeaUI$box,
									_List_Nil,
									_List_fromArray(
										[
											A2($author$project$TeaUI$text, _List_Nil, 'Next step')
										]))
								]))
						]))
				]))
		]));
var $author$project$Samples$Alignment$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Alignment$view;
		}
	});
var $author$project$TeaUI$align = $author$project$TeaUI$node('tui-align');
var $author$project$TeaUI$alignRow = $author$project$TeaUI$node('tui-align-row');
var $author$project$Samples$Align$view = A2(
	$author$project$TeaUI$align,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$width(21),
			$author$project$TeaUI$Attr$height(4)
		]),
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'TeaUI project details'),
			A2(
			$author$project$TeaUI$alignRow,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Name'),
					A2($author$project$TeaUI$text, _List_Nil, 'TeaUI')
				])),
			A2(
			$author$project$TeaUI$alignRow,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Language'),
					A2($author$project$TeaUI$text, _List_Nil, 'TypeScript')
				])),
			A2(
			$author$project$TeaUI$alignRow,
			_List_Nil,
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Status'),
					A2($author$project$TeaUI$text, _List_Nil, 'Ready')
				]))
		]));
var $author$project$Samples$Align$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Align$view;
		}
	});
var $author$project$TeaUI$alert = $author$project$TeaUI$node('tui-alert');
var $author$project$Samples$Alert$view = A2(
	$author$project$TeaUI$stackDown,
	_List_Nil,
	_List_fromArray(
		[
			A2($author$project$TeaUI$text, _List_Nil, 'Document editor'),
			A2(
			$author$project$TeaUI$alert,
			_List_fromArray(
				[
					A2($author$project$TeaUI$Attr$bool, 'visible', true),
					$author$project$TeaUI$Attr$title('Unsaved changes'),
					$author$project$TeaUI$Attr$purpose('secondary')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Save before closing this document.')
				]))
		]));
var $author$project$Samples$Alert$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Alert$view;
		}
	});
var $author$project$TeaUI$accordion = $author$project$TeaUI$node('tui-accordion');
var $author$project$TeaUI$accordionSection = $author$project$TeaUI$node('tui-accordion-section');
var $author$project$Samples$Accordion$view = A2(
	$author$project$TeaUI$accordion,
	_List_fromArray(
		[
			$author$project$TeaUI$Attr$multiple(false),
			$author$project$TeaUI$Attr$width(30),
			$author$project$TeaUI$Attr$height(5)
		]),
	_List_fromArray(
		[
			A2(
			$author$project$TeaUI$accordionSection,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title('Overview'),
					$author$project$TeaUI$Attr$isOpen(true)
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Hello, world!')
				])),
			A2(
			$author$project$TeaUI$accordionSection,
			_List_fromArray(
				[
					$author$project$TeaUI$Attr$title('Details')
				]),
			_List_fromArray(
				[
					A2($author$project$TeaUI$text, _List_Nil, 'Click to reveal details.')
				]))
		]));
var $author$project$Samples$Accordion$main = $author$project$TeaUI$program(
	{
		aq: F2(
			function (_v0, _v1) {
				return _Utils_Tuple2(0, $elm$core$Platform$Cmd$none);
			}),
		aB: function (_v2) {
			return $elm$core$Platform$Sub$none;
		},
		aG: F2(
			function (_v3, model) {
				return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
			}),
		aI: function (_v4) {
			return $author$project$Samples$Accordion$view;
		}
	});
_Platform_export({'Samples':{'Accordion':{'init':$author$project$Samples$Accordion$main($elm$json$Json$Decode$value)(0)},'Zstack':{'init':$author$project$Samples$Zstack$main($elm$json$Json$Decode$value)(0)},'Window':{'init':$author$project$Samples$Window$main($elm$json$Json$Decode$value)(0)},'Tree':{'init':$author$project$Samples$Tree$main($elm$json$Json$Decode$value)(0)},'TrackMouse':{'init':$author$project$Samples$TrackMouse$main($elm$json$Json$Decode$value)(0)},'ToggleGroup':{'init':$author$project$Samples$ToggleGroup$main($elm$json$Json$Decode$value)(0)},'Toggle':{'init':$author$project$Samples$Toggle$main($elm$json$Json$Decode$value)(0)},'Text':{'init':$author$project$Samples$Text$main($elm$json$Json$Decode$value)(0)},'Tabs':{'init':$author$project$Samples$Tabs$main($elm$json$Json$Decode$value)(0)},'Table':{'init':$author$project$Samples$Table$main($elm$json$Json$Decode$value)(0)},'Stack':{'init':$author$project$Samples$Stack$main($elm$json$Json$Decode$value)(0)},'Spinner':{'init':$author$project$Samples$Spinner$main($elm$json$Json$Decode$value)(0)},'Space':{'init':$author$project$Samples$Space$main($elm$json$Json$Decode$value)(0)},'Slider':{'init':$author$project$Samples$Slider$main($elm$json$Json$Decode$value)(0)},'Skeleton':{'init':$author$project$Samples$Skeleton$main($elm$json$Json$Decode$value)(0)},'Separator':{'init':$author$project$Samples$Separator$main($elm$json$Json$Decode$value)(0)},'ScrollableList':{'init':$author$project$Samples$ScrollableList$main($elm$json$Json$Decode$value)(0)},'Scrollable':{'init':$author$project$Samples$Scrollable$main($elm$json$Json$Decode$value)(0)},'RadioGroup':{'init':$author$project$Samples$RadioGroup$main($elm$json$Json$Decode$value)(0)},'Radio':{'init':$author$project$Samples$Radio$main($elm$json$Json$Decode$value)(0)},'Progress':{'init':$author$project$Samples$Progress$main($elm$json$Json$Decode$value)(0)},'Pressable':{'init':$author$project$Samples$Pressable$main($elm$json$Json$Decode$value)(0)},'Plot':{'init':$author$project$Samples$Plot$main($elm$json$Json$Decode$value)(0)},'Placement':{'init':$author$project$Samples$Placement$main($elm$json$Json$Decode$value)(0)},'Picker':{'init':$author$project$Samples$Picker$main($elm$json$Json$Decode$value)(0)},'Pane':{'init':$author$project$Samples$Pane$main($elm$json$Json$Decode$value)(0)},'Page':{'init':$author$project$Samples$Page$main($elm$json$Json$Decode$value)(0)},'Mouse':{'init':$author$project$Samples$Mouse$main($elm$json$Json$Decode$value)(0)},'Modal':{'init':$author$project$Samples$Modal$main($elm$json$Json$Decode$value)(0)},'Logo':{'init':$author$project$Samples$Logo$main($elm$json$Json$Decode$value)(0)},'Log':{'init':$author$project$Samples$Log$main($elm$json$Json$Decode$value)(0)},'LineChart':{'init':$author$project$Samples$LineChart$main($elm$json$Json$Decode$value)(0)},'Legend':{'init':$author$project$Samples$Legend$main($elm$json$Json$Decode$value)(0)},'Keyboard':{'init':$author$project$Samples$Keyboard$main($elm$json$Json$Decode$value)(0)},'Input':{'init':$author$project$Samples$Input$main($elm$json$Json$Decode$value)(0)},'Hotkey':{'init':$author$project$Samples$Hotkey$main($elm$json$Json$Decode$value)(0)},'Header':{'init':$author$project$Samples$Header$main($elm$json$Json$Decode$value)(0)},'Grid':{'init':$author$project$Samples$Grid$main($elm$json$Json$Decode$value)(0)},'Geometry':{'init':$author$project$Samples$Geometry$main($elm$json$Json$Decode$value)(0)},'Form':{'init':$author$project$Samples$Form$main($elm$json$Json$Decode$value)(0)},'FontStyle':{'init':$author$project$Samples$FontStyle$main($elm$json$Json$Decode$value)(0)},'Dropdown':{'init':$author$project$Samples$Dropdown$main($elm$json$Json$Decode$value)(0)},'Drawer':{'init':$author$project$Samples$Drawer$main($elm$json$Json$Decode$value)(0)},'Digits':{'init':$author$project$Samples$Digits$main($elm$json$Json$Decode$value)(0)},'Desktop':{'init':$author$project$Samples$Desktop$main($elm$json$Json$Decode$value)(0)},'ConsoleLog':{'init':$author$project$Samples$ConsoleLog$main($elm$json$Json$Decode$value)(0)},'CollapsibleText':{'init':$author$project$Samples$CollapsibleText$main($elm$json$Json$Decode$value)(0)},'Collapsible':{'init':$author$project$Samples$Collapsible$main($elm$json$Json$Decode$value)(0)},'Checkbox':{'init':$author$project$Samples$Checkbox$main($elm$json$Json$Decode$value)(0)},'Canvas':{'init':$author$project$Samples$Canvas$main($elm$json$Json$Decode$value)(0)},'Callout':{'init':$author$project$Samples$Callout$main($elm$json$Json$Decode$value)(0)},'Calendar':{'init':$author$project$Samples$Calendar$main($elm$json$Json$Decode$value)(0)},'Button':{'init':$author$project$Samples$Button$main($elm$json$Json$Decode$value)(0)},'Breadcrumb':{'init':$author$project$Samples$Breadcrumb$main($elm$json$Json$Decode$value)(0)},'Box':{'init':$author$project$Samples$Box$main($elm$json$Json$Decode$value)(0)},'BarChart':{'init':$author$project$Samples$BarChart$main($elm$json$Json$Decode$value)(0)},'Badge':{'init':$author$project$Samples$Badge$main($elm$json$Json$Decode$value)(0)},'AutoLegend':{'init':$author$project$Samples$AutoLegend$main($elm$json$Json$Decode$value)(0)},'At':{'init':$author$project$Samples$At$main($elm$json$Json$Decode$value)(0)},'Alignment':{'init':$author$project$Samples$Alignment$main($elm$json$Json$Decode$value)(0)},'Align':{'init':$author$project$Samples$Align$main($elm$json$Json$Decode$value)(0)},'Alert':{'init':$author$project$Samples$Alert$main($elm$json$Json$Decode$value)(0)}}});}(this));