'use strict';

window.STEMChemistryUtils = (() => {

  const B=window.STEMChemistryBank;

  const NA=6.02214076e23;

  const subdigits='₀₁₂₃₄₅₆₇₈₉';
  const supdigits='⁰¹²³⁴⁵⁶⁷⁸⁹';

  function finite(value) {

    if (
      value===null ||
      value===undefined ||
      typeof value==='boolean' ||
      String(value).trim()===''
    ) {
      throw new Error('Valor numérico inválido.');
    }

    const n=Number(
      String(value).replace(',','.')
    );

    if (!Number.isFinite(n)) {
      throw new Error('Valor numérico inválido.');
    }

    return n;
  }

  function integer(value,min=0,max=Infinity) {

    const n=finite(value);

    if (!Number.isInteger(n) ||
        n<min || n>max) {
      throw new Error('Número entero fuera de rango.');
    }

    return n;
  }

  function positive(value) {

    const n=finite(value);

    if (n<=0) {
      throw new Error('Se requiere un valor positivo.');
    }

    return n;
  }

  function fmt(value,digits=10) {

    const n=finite(value);

    return String(
      Number(n.toPrecision(digits))
    ).replace('.',',');
  }

  function sub(value) {

    return String(value).replace(
      /\d/g,d=>subdigits[Number(d)]
    );
  }

  function sup(value) {

    return String(value)
      .replace(/\d/g,d=>supdigits[Number(d)])
      .replace(/-/g,'⁻')
      .replace(/\+/g,'⁺');
  }

  function charge(q) {

    q=integer(q,-118,118);

    if (q===0) return '';

    return sup(
      (Math.abs(q)===1?'':Math.abs(q))+
      (q>0?'+':'-')
    );
  }

  function scientific(value,digits=6) {

    const n=finite(value);

    if (n===0) return '0';

    const [a,b]=n.toExponential(digits-1)
      .split('e');

    return fmt(Number(a))+
      ' × 10'+sup(Number(b));
  }

  function atomicNotation(symbol,A,Z,q=0) {

    Z=integer(Z,1,118);
    A=integer(A,Z,350);
    q=integer(q,-118,Z);

    if (!/^[A-Z][a-z]?$/.test(symbol)) {
      throw new Error('Símbolo químico inválido.');
    }

    return sup(A)+sub(Z)+symbol+charge(q);
  }

  function particles(Z,A,q=0) {

    Z=integer(Z,1,118);
    A=integer(A,Z,350);
    q=integer(q,-118,Z);

    return {
      Z,A,q,
      protons:Z,
      neutrons:A-Z,
      electrons:Z-q
    };
  }

  function numericOptions(value,min=0) {

    const n=integer(value,min);
    const options=new Set();

    for (const delta of [-1,1,-2,2,3,-3,4]) {

      const candidate=n+delta;

      if (candidate>=min && candidate!==n) {
        options.add(String(candidate));
      }

      if (options.size===3) break;
    }

    return B.shuffle([...options]);
  }

  return Object.freeze({
    NA,finite,integer,positive,fmt,
    sub,sup,charge,scientific,
    atomicNotation,particles,numericOptions
  });

})();
