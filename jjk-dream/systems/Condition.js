// 조건식 해석기: "선택OC == 2 && !테스트_오프닝_봄" 같은 글을 참/거짓으로 바꾼다.
//  쓸 수 있는 것: == != >= <= > <  &&(그리고) ||(또는) !(아니다) ( )
//  이름 앞에 붙이는 특별한 말:
//    아이템:painkiller  → 가진 개수      파티:itadori → 파티에 있으면 참
//    엔                 → 가진 돈        맵:test_room → 지금 그 맵이면 참
//    완료:m01           → 그 임무를 끝낸 횟수
const Cond = {
  cache: {},

  test(expr) {
    if (expr === undefined || expr === null || expr === '') return true;
    if (typeof expr === 'boolean') return expr;
    try {
      const ast = this.cache[expr] || (this.cache[expr] = this.parse(String(expr)));
      return !!this.evalNode(ast);
    } catch (e) {
      Loader.warn(`조건식 오류 "${expr}": ${e.message}`);
      return false;
    }
  },

  // 이름의 값
  value(name) {
    if (name.startsWith('아이템:')) return Inv.count(name.slice(4));
    if (name.startsWith('파티:')) return Party.has(name.slice(3));
    if (name.startsWith('맵:')) return !!(Game.state && Game.state.mapId === name.slice(2));
    if (name.startsWith('완료:')) return Number(Flags.get('임무완료_' + name.slice(3))) || 0;
    if (name === '엔') return Game.state ? Game.state.yen : 0;
    return Flags.get(name);
  },

  tokenize(s) {
    const out = [];
    let i = 0;
    const ops = ['==', '!=', '>=', '<=', '&&', '||', '>', '<', '!', '(', ')'];
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const op = ops.find(o => s.startsWith(o, i));
      if (op) { out.push({ t: 'op', v: op }); i += op.length; continue; }
      if (c === '"' || c === "'") {
        const j = s.indexOf(c, i + 1);
        if (j < 0) throw new Error('따옴표가 닫히지 않았습니다');
        out.push({ t: 'val', v: s.slice(i + 1, j) }); i = j + 1; continue;
      }
      let j = i;
      while (j < s.length && !/\s/.test(s[j]) && !ops.some(o => s.startsWith(o, j)) && s[j] !== '"' && s[j] !== "'") j++;
      const word = s.slice(i, j);
      if (/^-?\d+(\.\d+)?$/.test(word)) out.push({ t: 'val', v: Number(word) });
      else if (word === 'true' || word === '참') out.push({ t: 'val', v: true });
      else if (word === 'false' || word === '거짓') out.push({ t: 'val', v: false });
      else out.push({ t: 'name', v: word });
      i = j;
    }
    return out;
  },

  parse(s) {
    const toks = this.tokenize(s);
    let p = 0;
    const peek = () => toks[p];
    const isOp = v => peek() && peek().t === 'op' && peek().v === v;
    const orExpr = () => {
      let n = andExpr();
      while (isOp('||')) { p++; n = { op: '||', a: n, b: andExpr() }; }
      return n;
    };
    const andExpr = () => {
      let n = notExpr();
      while (isOp('&&')) { p++; n = { op: '&&', a: n, b: notExpr() }; }
      return n;
    };
    const notExpr = () => {
      if (isOp('!')) { p++; return { op: '!', a: notExpr() }; }
      return cmpExpr();
    };
    const cmpExpr = () => {
      const a = primary();
      const t = peek();
      if (t && t.t === 'op' && ['==', '!=', '>=', '<=', '>', '<'].includes(t.v)) {
        p++;
        return { op: t.v, a, b: primary() };
      }
      return a;
    };
    const primary = () => {
      const t = toks[p++];
      if (!t) throw new Error('식이 중간에 끝났습니다');
      if (t.t === 'op' && t.v === '(') {
        const n = orExpr();
        if (!isOp(')')) throw new Error('괄호 ) 가 없습니다');
        p++;
        return n;
      }
      if (t.t === 'val') return { val: t.v };
      if (t.t === 'name') return { name: t.v };
      throw new Error(`"${t.v}" 를 여기 쓸 수 없습니다`);
    };
    const n = orExpr();
    if (p < toks.length) throw new Error(`"${toks[p].v}" 앞에서 식이 끊겼습니다`);
    return n;
  },

  evalNode(n) {
    if ('val' in n) return n.val;
    if ('name' in n) return this.value(n.name);
    const A = () => this.evalNode(n.a), B = () => this.evalNode(n.b);
    switch (n.op) {
      case '!': return !A();
      case '&&': return A() && B();
      case '||': return A() || B();
      // 스위치(true/false)와 숫자를 섞어 비교해도 되게: true=1, false=0
      case '==': return this.num(A()) == this.num(B());
      case '!=': return this.num(A()) != this.num(B());
      case '>=': return this.num(A()) >= this.num(B());
      case '<=': return this.num(A()) <= this.num(B());
      case '>': return this.num(A()) > this.num(B());
      case '<': return this.num(A()) < this.num(B());
    }
    return false;
  },

  num(v) { return v === true ? 1 : v === false ? 0 : v; },
};
