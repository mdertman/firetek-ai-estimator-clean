'use strict';
(function(){
  const $=id=>document.getElementById(id);
  const U=window.FireTekUI,E=window.FireTekEngine,A=window.FireTekApp;
  function run(){
    const results=[];let pass=0;
    const test=(name,fn)=>{try{fn();results.push(`PASS  ${name}`);pass++;}catch(e){results.push(`FAIL  ${name} — ${e.message}`)}};
    const assert=(cond,msg='assertion failed')=>{if(!cond)throw new Error(msg)};
    const originalForm=A.formFromDom();
    const originalEstimate=window.currentEstimate;
    test('Estimator starts blank in a new form',()=>assert(U.startNewForm().estimator===null));
    test('Starting-information can return to zero selections',()=>{let f=U.startNewForm();f=U.toggleStartingInformation(f,'SQUARE_FOOTAGE_BUILDING_INFO');f=U.toggleStartingInformation(f,'SQUARE_FOOTAGE_BUILDING_INFO');assert(f.startingInformation.length===0)});
    test('Square footage does not force a source selection',()=>{let f=U.startNewForm();f=U.setFormField(f,'squareFootage',5000);assert(f.startingInformation.length===0)});
    test('Numeric fields reject descriptive strings',()=>{let f=U.createForm({smoke:'13 matched set'});let failed=false;try{U.buildUiEstimate(f)}catch{failed=true}assert(failed)});
    test('13 smoke detectors calculate 13 bases',()=>{const e=U.buildUiEstimate(U.createForm({smoke:13}));assert(e.lines.find(x=>x.id==='bases').qty===13)});
    test('13 smoke + 2 heat calculate 15 bases',()=>{const e=U.buildUiEstimate(U.createForm({smoke:13,heat:2}));assert(e.lines.find(x=>x.id==='bases').qty===15)});
    test('Remote annunciator is FACP hardware',()=>{const e=U.buildUiEstimate(U.createForm({remoteAnnunciator:true}));assert(e.lines.find(x=>x.id==='ra').category==='FACP & Associated Hardware')});
    test('NAC Power & Distribution follows FACP group',()=>{const e=U.buildUiEstimate(U.createForm({newFacp:true,nac:1,smoke:1}));const g=[...new Set(e.lines.map(x=>x.category))];assert(g[0]==='FACP & Associated Hardware'&&g[1]==='NAC Power & Distribution')});
    test('120 devices calculate 56 design hours',()=>{const e=U.buildUiEstimate(U.createForm({smoke:30,pulls:2,notification:88}));assert(e.computed.designHours===56)});
    test('30 devices + new FACP calculate 46 PP hours',()=>{const e=U.buildUiEstimate(U.createForm({smoke:13,pulls:2,notification:15,newFacp:true}));assert(e.computed.ppLaborHours===46)});
    test('Estimator B survives AI A-3 disagreement',()=>{let e=U.buildUiEstimate(U.createForm({occupancy:'B'}));e=U.addOccupancyObservation(e,'A-3');assert(e.authoritative.occupancy.value==='B');e=U.keepOccupancy(e);assert(e.authoritative.occupancy.value==='B'&&e.review[0].status==='RESOLVED')});
    test('Resolve Later remains Deferred and can Reopen',()=>{let e=U.buildUiEstimate(U.createForm({occupancy:'B'}));e=U.addOccupancyObservation(e,'A-3');const id=e.review[0].id;e=U.deferReview(e,id);assert(e.review[0].status==='DEFERRED');e=U.reopenReview(e,id);assert(e.review[0].status==='CURRENT')});
    test('Estimator change supersedes stale occupancy analysis',()=>{let e=U.buildUiEstimate(U.createForm({occupancy:'B'}));e=U.addOccupancyObservation(e,'A-3');e=U.changeOccupancy(e,'I-2');assert(e.authoritative.occupancy.value==='I-2'&&e.analysis[0].status==='SUPERSEDED')});
    test('Estimate naming uses estimator initials',()=>{const f=U.createForm({date:'2026-08-18',customer:'Customer',projectName:'Project',estimator:'Jon'});assert(U.fullEstimateName(f)==='2026-08-18 — Customer — Project — JO')});
    test('Displayed checkbox can be checked and unchecked',()=>{const cb=document.querySelector('#startingInfo input[value="SQUARE_FOOTAGE_BUILDING_INFO"]');const was=cb.checked;cb.checked=true;cb.dispatchEvent(new Event('change',{bubbles:true}));assert(cb.checked===true);cb.checked=false;cb.dispatchEvent(new Event('change',{bubbles:true}));assert(cb.checked===false);cb.checked=was;cb.dispatchEvent(new Event('change',{bubbles:true}))});
    A.setForm(originalForm);
    const total=results.length;
    const node=$('diagnosticResults');node.textContent=`${pass}/${total} browser diagnostics passed\n\n${results.join('\n')}`;node.className='diagnosticsResults '+(pass===total?'pass':'fail');
  }
  document.getElementById('runDiagnostics').addEventListener('click',run);
})();
