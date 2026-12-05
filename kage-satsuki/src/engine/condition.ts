// 조건식 미니 파서 (eval 사용 안 함)
//
// 문법
//   expr    := or
//   or      := and ( '||' and )*
//   and     := not ( '&&' not )*
//   not     := '!' not | compare
//   compare := value ( ('=='|'!='|'>='|'<='|'>'|'<') value )?
//   value   := number | string | true | false | name('.' name)* | '(' expr ')'
//
// 숫자: -10, 3.5   문자열: 'hide' 또는 "hide"
// 이름: aesthetic, affection.itadori, battles.ch6, choices.report, flags.if_black ...
// 없는 값은 undefined: == 비교는 false, 크기 비교도 false, 단독으로 쓰면 거짓.

import type { GameState } from './types';
import { resolveVar } from './state';

type Ast =
  | { k: 'lit'; v: number | string | boolean }
  | { k: 'var'; path: string[] }
  | { k: 'not'; a: Ast }
  | { k: 'and' | 'or'; a: Ast; b: Ast }
  | { k: 'cmp'; op: CmpOp; a: Ast; b: Ast };

type CmpOp = '==' | '!=' | '>=' | '<=' | '>' | '<';

type Tok =
  | { t: 'num'; v: number }
  | { t: 'str'; v: string }
  | { t: 'name'; v: string }
  | { t: 'op'; v: string };

export class ConditionError extends Error {}

const OPS = ['&&', '||', '==', '!=', '>=', '<=', '>', '<', '!', '(', ')'];

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // 숫자 (앞 토큰이 값이 아니면 '-' 를 부호로 본다)
    const prev = out[out.length - 1];
    const prevIsValue = prev && (prev.t !== 'op' || prev.v === ')');
    if (/[0-9]/.test(ch) || (ch === '-' && !prevIsValue && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = /^-?[0-9]+(\.[0-9]+)?/.exec(src.slice(i))!;
      out.push({ t: 'num', v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (ch === "'" || ch === '"') {
      const end = src.indexOf(ch, i + 1);
      if (end < 0) throw new ConditionError(`따옴표가 닫히지 않음: ${src}`);
      out.push({ t: 'str', v: src.slice(i + 1, end) });
      i = end + 1;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_0-9]+)*/.exec(src.slice(i))!;
      out.push({ t: 'name', v: m[0] });
      i += m[0].length;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new ConditionError(`알 수 없는 글자 '${ch}' (${i}번째): ${src}`);
    out.push({ t: 'op', v: op });
    i += op.length;
  }
  return out;
}

function parse(src: string): Ast {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v;
  const expect = (v: string) => {
    if (!isOp(v)) throw new ConditionError(`'${v}' 가 필요함: ${src}`);
    p++;
  };

  const or = (): Ast => {
    let a = and();
    while (isOp('||')) {
      p++;
      a = { k: 'or', a, b: and() };
    }
    return a;
  };
  const and = (): Ast => {
    let a = not();
    while (isOp('&&')) {
      p++;
      a = { k: 'and', a, b: not() };
    }
    return a;
  };
  const not = (): Ast => {
    if (isOp('!')) {
      p++;
      return { k: 'not', a: not() };
    }
    return compare();
  };
  const compare = (): Ast => {
    const a = value();
    const t = peek();
    if (t?.t === 'op' && ['==', '!=', '>=', '<=', '>', '<'].includes(t.v)) {
      p++;
      return { k: 'cmp', op: t.v as CmpOp, a, b: value() };
    }
    return a;
  };
  const value = (): Ast => {
    const t = peek();
    if (!t) throw new ConditionError(`식이 중간에 끝남: ${src}`);
    if (t.t === 'op' && t.v === '(') {
      p++;
      const e = or();
      expect(')');
      return e;
    }
    p++;
    if (t.t === 'num' || t.t === 'str') return { k: 'lit', v: t.v };
    if (t.t === 'name') {
      if (t.v === 'true') return { k: 'lit', v: true };
      if (t.v === 'false') return { k: 'lit', v: false };
      return { k: 'var', path: t.v.split('.') };
    }
    throw new ConditionError(`'${t.v}' 자리에 값이 와야 함: ${src}`);
  };

  const ast = or();
  if (p < toks.length) throw new ConditionError(`남는 토큰 '${(toks[p] as Tok).v}': ${src}`);
  return ast;
}

const cache = new Map<string, Ast>();

/** 문법만 검사. 틀리면 ConditionError */
export function compileCondition(src: string): void {
  getAst(src);
}

function getAst(src: string): Ast {
  let ast = cache.get(src);
  if (!ast) {
    ast = parse(src);
    cache.set(src, ast);
  }
  return ast;
}

function run(ast: Ast, s: GameState): unknown {
  switch (ast.k) {
    case 'lit':
      return ast.v;
    case 'var':
      return resolveVar(s, ast.path);
    case 'not':
      return !run(ast.a, s);
    case 'and':
      return !!run(ast.a, s) && !!run(ast.b, s);
    case 'or':
      return !!run(ast.a, s) || !!run(ast.b, s);
    case 'cmp': {
      const a = run(ast.a, s);
      const b = run(ast.b, s);
      switch (ast.op) {
        case '==':
          return a === b;
        case '!=':
          return a !== b;
      }
      if (typeof a !== 'number' || typeof b !== 'number') return false;
      switch (ast.op) {
        case '>=':
          return a >= b;
        case '<=':
          return a <= b;
        case '>':
          return a > b;
        case '<':
          return a < b;
      }
    }
  }
}

export function evalCondition(src: string | undefined, s: GameState): boolean {
  if (src == null || src.trim() === '') return true;
  return !!run(getAst(src), s);
}
