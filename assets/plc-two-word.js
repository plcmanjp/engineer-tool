(() => {
  'use strict';
  const by = (id) => document.getElementById(id);
  const panel = by('plcWords'), radix = by('plcWordRadix'), order = by('plcWordOrder');
  const first = by('plcWordFirst'), second = by('plcWordSecond'), message = by('plcWordMessage');
  const result = ['Hex','Float','Signed','Unsigned'].map(key => by('plcWord'+key));
  const bits = new DataView(new ArrayBuffer(4));
  function parse(text, format) {
    const value = text.trim();
    if (!value) return {word:null, bad:false};
    if (format === 'hex') {
      const match = /^(?:0x)?([a-f0-9]{1,4})$/i.exec(value);
      return match ? {word:parseInt(match[1],16),bad:false} : {word:null,bad:true};
    }
    if (!/^[+-]?\d{1,5}$/.test(value)) return {word:null,bad:true};
    const n = Number(value);
    return n >= -32768 && n <= 65535 ? {word:n < 0 ? 65536+n : n,bad:false} : {word:null,bad:true};
  }
  function real(n) {
    if (Number.isNaN(n)) return 'NaN';
    if (!Number.isFinite(n)) return n < 0 ? '−∞' : '+∞';
    if (Object.is(n,-0)) return '-0.0';
    const text=String(Number(n.toPrecision(9)));
    return /[.e]/i.test(text) ? text : text+'.0';
  }
  function render() {
    const a=parse(first.value,radix.value), b=parse(second.value,radix.value);
    first.setAttribute('aria-invalid',String(a.bad));
    second.setAttribute('aria-invalid',String(b.bad));
    message.hidden=!a.bad&&!b.bad;
    message.textContent=message.hidden?'':radix.value==='hex'?'워드마다 16진수 1~4자리(0000~FFFF)를 넣으세요.':'워드마다 -32768~65535 범위의 정수를 넣으세요.';
    let values=['—','—','—','—'];
    if(a.word!==null && b.word!==null){
      const high=order.value==='low'?b.word:a.word;
      const low=order.value==='low'?a.word:b.word;
      bits.setUint16(0,high,false);bits.setUint16(2,low,false);
      const unsigned=bits.getUint32(0,false);
      values=['0x'+unsigned.toString(16).toUpperCase().padStart(8,'0'),real(bits.getFloat32(0,false)),String(bits.getInt32(0,false)),String(unsigned)];
    }
    result.forEach((out,i)=>{ if(out.textContent!==values[i])out.textContent=values[i]; });
  }
  function updateFields() {
    for(const [field,i] of [[first,0],[second,1]]) {
      field.inputMode=radix.value==='dec'?'numeric':'text';
      field.placeholder=radix.value==='dec'?(i?'16256':'0'):(i?'3F80':'0000');
    }
  }
  let previous=radix.value;
  radix.addEventListener('change',()=>{
    for(const field of [first,second]) {
      const parsed=parse(field.value,previous);
      // Do not reinterpret a previous invalid spelling in a different base.
      if(parsed.word===null){field.value='';continue;}
      field.value=radix.value==='hex'?parsed.word.toString(16).toUpperCase().padStart(4,'0'):String(parsed.word);
    }
    previous=radix.value;updateFields();render();
  });
  order.addEventListener('change',render);
  first.addEventListener('input',render);second.addEventListener('input',render);
  by('plcWordSwap').addEventListener('click',()=>{order.value=order.value==='low'?'high':'low';render();});
  by('plcWordDemo').addEventListener('click',()=>{radix.value=previous='hex';order.value='low';first.value='0000';second.value='3F80';updateFields();render();});
  updateFields();render();panel.hidden=false;
})();
