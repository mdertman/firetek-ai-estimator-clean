'use strict';
const E=window.FireTekEngine;
const FORM_DEFAULTS=Object.freeze({date:'',projectName:'',customer:'',estimator:null,occupancy:null,squareFootage:null,buildingUse:'',startingInformation:[],customerScopes:[],newFacp:false,sprinklered:null,sprinklerType:'Unknown',smoke:0,heat:0,pulls:0,notification:0,nac:0,remoteAnnunciator:false});
function createForm(seed={}){return{...FORM_DEFAULTS,...seed,startingInformation:E.sourceSelections(seed.startingInformation||[]),customerScopes:E.customerScopeSelection(seed.customerScopes||[])};}
function setFormField(form,key,value){const next={...form};if(key==='startingInformation')next[key]=E.sourceSelections(value);else if(key==='customerScopes')next[key]=E.customerScopeSelection(value);else next[key]=value;return next;}
function toggleStartingInformation(form,key){return{...form,startingInformation:E.toggleSourceSelection(form.startingInformation||[],key)};}
function fullEstimateName(form){return E.estimateName({date:form.date,customer:form.customer,projectName:form.projectName,estimator:form.estimator});}
function buildUiEstimate(form){
  const smoke=E.numericQuantity(form.smoke),heat=E.numericQuantity(form.heat),notification=E.numericQuantity(form.notification),pulls=E.numericQuantity(form.pulls),nac=E.numericQuantity(form.nac);const lines=[];
  if(form.newFacp){lines.push(E.canonicalLine({id:'facp',item:'FACP',qty:1,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));lines.push(E.canonicalLine({id:'facp_batteries',item:'FACP batteries',qty:2,unit:'EA',source:'FIRETEK_DEFAULT',section:'Equipment'}));}
  if(nac>0)lines.push(E.canonicalLine({id:'nac_power',item:'NAC power supply / expander',qty:nac,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  if(smoke>0)lines.push(E.canonicalLine({id:'smoke',item:'Addressable smoke detectors',qty:smoke,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  if(heat>0)lines.push(E.canonicalLine({id:'heat',item:'Addressable heat detectors',qty:heat,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  const bases=E.detectorBases({smoke,heat,separateBaseRequired:true});if(bases>0)lines.push(E.canonicalLine({id:'bases',item:'Detector bases',qty:bases,unit:'EA',source:'FIRETEK_CALCULATED',section:'Equipment'}));
  if(pulls>0)lines.push(E.canonicalLine({id:'pulls',item:'Addressable manual pull stations',qty:pulls,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  if(notification>0)lines.push(E.canonicalLine({id:'notification',item:'Wall horn/strobe notification appliances',qty:notification,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  if(form.remoteAnnunciator)lines.push(E.canonicalLine({id:'ra',item:'Remote annunciator',qty:1,unit:'EA',source:'ESTIMATOR',section:'Equipment'}));
  lines.sort(E.equipmentSort);
  const applicable=smoke+heat+pulls+notification;
  const estimate=E.buildEstimateState({...form,smoke,heat,notification,pulls});estimate.lines=lines;estimate.computed={applicableDeviceCount:applicable,designHours:E.designHours(applicable),ppLaborHours:E.ppLaborHours(applicable,!!form.newFacp)};estimate.audit=E.auditEstimate(estimate);return estimate;
}
function addOccupancyObservation(estimate,value,basis='AI occupancy observation'){return E.reconcileAiObservation(estimate,{id:`occ_${Date.now()}`,key:'occupancy',value,basis,confidence:'MEDIUM',dependsOn:['occupancy']});}
function keepOccupancy(estimate){return E.resolveAiConflictKeepEstimator(estimate,'occupancy');}
function changeOccupancy(estimate,value){return E.applyEstimatorFieldChange(estimate,'occupancy',value,'Estimator changed occupancy');}
function deferReview(estimate,id){return E.deferReviewItem(estimate,id);}
function reopenReview(estimate,id){return E.reopenReviewItem(estimate,id);}
function saveDraftPayload(form,estimate){return JSON.stringify({form,estimate});}
function restoreDraftPayload(text){const x=JSON.parse(text);return{form:createForm(x.form||{}),estimate:x.estimate?E.restoreEstimate(E.serializeEstimate(x.estimate)):null};}
function startNewForm(){return createForm();}
window.FireTekUI={FORM_DEFAULTS,createForm,setFormField,toggleStartingInformation,fullEstimateName,buildUiEstimate,addOccupancyObservation,keepOccupancy,changeOccupancy,deferReview,reopenReview,saveDraftPayload,restoreDraftPayload,startNewForm};
