'use strict';
const assert=require('assert');
const E=require('../src/engine');
let n=0;function t(name,fn){fn();n++;console.log('PASS',name)}

t('zero source selections valid',()=>assert.deepStrictEqual(E.sourceSelections([]),[]));
t('source toggle can return to zero',()=>{let x=E.toggleSourceSelection([],'SQUARE_FOOTAGE_BUILDING_INFO');x=E.toggleSourceSelection(x,'SQUARE_FOOTAGE_BUILDING_INFO');assert.deepStrictEqual(x,[])});
t('120 devices = 56 design hours',()=>assert.strictEqual(E.designHours(120),56));
t('30 PP devices + panel = 46 hours',()=>assert.strictEqual(E.ppLaborHours(30,true),46));
t('20 PP devices + panel = 40 minimum',()=>assert.strictEqual(E.ppLaborHours(20,true),40));
t('13 smoke + 2 heat = 15 bases',()=>assert.strictEqual(E.detectorBases({smoke:13,heat:2}),15));
t('batteries canonical unit is EA',()=>assert.strictEqual(E.canonicalUnit('FACP batteries','SET'),'EA'));
t('descriptive quantity rejected',()=>assert.throws(()=>E.numericQuantity('30 total locations')));
t('range quantity rejected',()=>assert.throws(()=>E.numericQuantity('2-4')));
t('RA in FACP group',()=>assert.strictEqual(E.equipmentCategory('Remote annunciator'),'FACP & Associated Hardware'));
t('NAC immediately after FACP category',()=>assert.strictEqual(E.CATEGORY_ORDER[1],'NAC Power & Distribution'));
t('smoke in detection group',()=>assert.strictEqual(E.equipmentCategory('Addressable smoke detectors'),'Detection / Initiating Devices'));
t('man-lift subcontractor invalid',()=>{const l={item:'Man-Lift rental',qty:1,unit:'EA',section:'Subcontractors'};assert(E.validateLine(l).some(x=>/rental equipment/.test(x)))});
t('estimator initials map Jon to JO',()=>assert.strictEqual(E.estimatorInitials('Jon'),'JO'));
t('estimator initials map Mike to MDE',()=>assert.strictEqual(E.estimatorInitials('Mike'),'MDE'));
t('estimator initials map Vince to VS',()=>assert.strictEqual(E.estimatorInitials('Vince'),'VS'));
t('estimate name permits long complete value',()=>{const x=E.estimateName({date:'2026-08-18',customer:'Very Long Customer Company Name',projectName:'Long Project Name With Meaningful Identifier',estimator:'Michael Example'});assert(x.includes('Michael Example'));assert(x.length<200)});
t('Keep estimator resolves conflict review',()=>{let x=E.buildEstimateState({customer:'C',projectName:'P',estimator:'Mike',occupancy:'B'});x=E.reconcileAiObservation(x,{key:'occupancy',value:'A-3',basis:'possible assembly'});assert.strictEqual(x.review[0].status,'CURRENT');x=E.resolveAiConflictKeepEstimator(x,'occupancy');assert.strictEqual(x.authoritative.occupancy.value,'B');assert.strictEqual(x.authoritative.occupancy.status,'RESOLVED');assert.strictEqual(x.authoritative.occupancy.aiSuggestion,'A-3');assert.strictEqual(x.review[0].status,'RESOLVED')});
t('Estimator occupancy change supersedes dependent analysis and review',()=>{let x=E.buildEstimateState({customer:'C',projectName:'P',estimator:'Mike',occupancy:'B'});x=E.reconcileAiObservation(x,{key:'occupancy',value:'A-3',basis:'possible assembly',dependsOn:['occupancy']});x=E.applyEstimatorFieldChange(x,'occupancy','I-2');assert.strictEqual(x.authoritative.occupancy.value,'I-2');assert.strictEqual(x.analysis[0].status,'SUPERSEDED');assert.strictEqual(x.review[0].status,'SUPERSEDED')});
t('Deferred review remains represented and can reopen',()=>{let x=E.buildEstimateState({customer:'C',projectName:'P',estimator:'Mike',occupancy:'B'});x=E.reconcileAiObservation(x,{key:'occupancy',value:'A-3'});const id=x.review[0].id;x=E.deferReviewItem(x,id);assert.strictEqual(x.review[0].status,'DEFERRED');x=E.reopenReviewItem(x,id);assert.strictEqual(x.review[0].status,'CURRENT')});
t('persistence preserves estimator authority',()=>{let x=E.buildEstimateState({customer:'C',projectName:'P',estimator:'Mike',occupancy:'B'});x=E.reconcileAiObservation(x,{key:'occupancy',value:'A-3'});x=E.resolveAiConflictKeepEstimator(x,'occupancy');const y=E.restoreEstimate(E.serializeEstimate(x));assert.strictEqual(y.authoritative.occupancy.value,'B');assert.strictEqual(y.review[0].status,'RESOLVED')});
console.log(`ENGINE TESTS: ${n}/${n} PASS`);
