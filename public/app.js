'use strict';
const U=window.FireTekUI;
const E=window.FireTekEngine;
const INFO=[
 ['IN_HOUSE_DESIGN_BID','In-House Design / Bid','FireTek-created design, takeoff, or estimate.'],
 ['VERBAL_WRITTEN_SCOPE','Verbal / written scope','Customer request, email, conversation, or estimator notes.'],
 ['SQUARE_FOOTAGE_BUILDING_INFO','Square footage / building information','Known or approximate project area and building information.'],
 ['SKETCH_MARKED_PLAN','Sketch / marked-up plan','Hand sketch, screenshot, markup, or rough layout.'],
 ['DRAWINGS','Drawings','Architectural, electrical, fire alarm, or other drawings.'],
 ['SPECIFICATIONS','Specifications','Project specifications, fire alarm specifications, or Division 28.'],
 ['EXISTING_PARTS_DEVICE_LIST','Existing parts / device list','Known equipment, quantities, takeoff, or BOM.'],
 ['SIMILAR_PREVIOUS_PROJECT','Similar previous project','Earlier FireTek estimate used as a starting point.']
];
const $=id=>document.getElementById(id);
let currentEstimate=null;
const DRAFT_KEY='firetek-controlled-core-1.0.2';
const BACKUP_KEY='firetek-controlled-core-1.0.2-backup';

function today(){return new Date().toISOString().slice(0,10)}
function getSelections(){return[...document.querySelectorAll('#startingInfo input:checked')].map(x=>x.value)}
function formFromDom(){
 const sp=$('sprinklered').value;
 const form=U.createForm({
   date:today(),projectName:$('projectName').value,customer:$('customer').value,estimator:$('estimator').value||null,
   occupancy:$('occupancy').value||null,squareFootage:$('squareFootage').value===''?null:Number($('squareFootage').value),
   buildingUse:$('buildingUse').value,startingInformation:getSelections(),newFacp:$('newFacp').checked,
   sprinklered:sp===''?null:sp==='yes',sprinklerType:$('sprinklerType').value,
   smoke:$('smoke').value,heat:$('heat').value,pulls:$('pulls').value,notification:$('notification').value,
   nac:$('nac').value,remoteAnnunciator:$('remoteAnnunciator').checked
 });
 form.projectType=$('projectType').value;
 return form;
}
function renderStartingInfo(){
 $('startingInfo').innerHTML=INFO.map(([key,label,desc])=>`<label class="checkRow"><input type="checkbox" value="${key}"><span>${label}<small>${desc}</small></span></label>`).join('');
 document.querySelectorAll('#startingInfo input').forEach(x=>x.addEventListener('change',()=>{$('sourceCount').textContent=String(getSelections().length);markDirty();}));
}
function markDirty(){
 $('draftStatus').textContent='Unsaved changes';$('draftStatus').style.color='#925400';$('draftStatus').style.background='#fff7e7';
}
function setSavedStatus(text='Draft saved'){$('draftStatus').textContent=text;$('draftStatus').style.color='#167a49';$('draftStatus').style.background='#edf9f2'}
function previewName(){
 try{$('estimateName').textContent=U.fullEstimateName(formFromDom())||'—'}catch(e){$('estimateName').textContent=e.message}
}
function updateSprinklerTypeVisibility(){
 const yes=$('sprinklered').value==='yes';$('sprinklerTypeWrap').classList.toggle('hidden',!yes);if(!yes)$('sprinklerType').value='Unknown';
}
function recalc(){
 $('inputError').classList.add('hidden');
 try{currentEstimate=U.buildUiEstimate(formFromDom());renderEstimate()}catch(e){$('inputError').textContent=e.message;$('inputError').classList.remove('hidden')}
}
function sourceLabel(s){return({ESTIMATOR:'Estimator Entered',FIRETEK_DEFAULT:'Defaulted',FIRETEK_CALCULATED:'Calculated',AI_SUGGESTED:'AI Suggested',AI_ACCEPTED:'AI Accepted'}[s]||s)}
function renderEstimate(){
 if(!currentEstimate)return;
 $('deviceCount').textContent=currentEstimate.computed?.applicableDeviceCount??'—';
 $('designHours').textContent=currentEstimate.computed?.designHours==null?'Further Review':currentEstimate.computed.designHours+' h';
 $('ppHours').textContent=(currentEstimate.computed?.ppLaborHours??'—')+' h';
 const errors=currentEstimate.audit||[];
 $('audit').className='audit '+(errors.length?'fail':'pass');
 $('audit').textContent=errors.length?`Engine audit failed: ${errors.join(' | ')}`:'Engine audit passed.';
 const groups={};
 for(const l of currentEstimate.lines||[]){const g=l.category||'Other';(groups[g]??=[]).push(l)}
 $('equipment').innerHTML=Object.entries(groups).map(([g,ls])=>`<div class="group" data-group="${g}"><h3>${g}</h3>${ls.map(l=>`<div class="line" data-id="${l.id}"><strong>${l.item}</strong><span>${l.qty}</span><span>${l.unit}</span><span class="source ${l.source}">${sourceLabel(l.source)}</span></div>`).join('')}</div>`).join('')||'<div class="muted">No equipment quantities entered yet.</div>';
 renderReview();previewName();
}
function renderReview(){
 if(!currentEstimate){$('reviewArea').innerHTML='<p class="muted">No estimate state yet.</p>';return}
 const occ=currentEstimate.authoritative?.occupancy;
 let html=`<div class="reviewCard ${occ?.status==='RESOLVED'?'resolved':occ?.status==='ADJUSTED'?'resolved':''}"><strong>Occupancy current value: ${occ?.value??'Unknown'}</strong><div class="reviewMeta">Source: ${occ?.source??'None'} · Status: ${occ?.status??'CURRENT'}${occ?.aiSuggestion?` · Original AI suggestion retained: ${occ.aiSuggestion}`:''}</div></div>`;
 for(const r of currentEstimate.review||[]){
   const cls=(r.status||'CURRENT').toLowerCase();
   html+=`<div class="reviewCard ${cls}" data-review="${r.id}"><strong>${r.type}: ${r.key}</strong><div class="reviewMeta">Estimator: ${r.estimatorValue??'—'} · AI: ${r.aiValue??'—'} · Status: ${r.status}</div><div class="reviewActions">${r.status==='CURRENT'?`<button data-action="keep" data-key="${r.key}">Keep ${r.estimatorValue}</button><button class="secondary" data-action="defer" data-id="${r.id}">Resolve Later</button>`:`<button class="secondary" data-action="reopen" data-id="${r.id}">Reopen</button>`}</div></div>`;
 }
 $('reviewArea').innerHTML=html;
 document.querySelectorAll('[data-action=keep]').forEach(b=>b.onclick=()=>{currentEstimate=U.keepOccupancy(currentEstimate);renderEstimate();markDirty()});
 document.querySelectorAll('[data-action=defer]').forEach(b=>b.onclick=()=>{currentEstimate=U.deferReview(currentEstimate,b.dataset.id);renderEstimate();markDirty()});
 document.querySelectorAll('[data-action=reopen]').forEach(b=>b.onclick=()=>{currentEstimate=U.reopenReview(currentEstimate,b.dataset.id);renderEstimate();markDirty()});
}
function addObservation(){
 if(!currentEstimate)recalc();
 if(!currentEstimate)return;
 currentEstimate=U.addOccupancyObservation(currentEstimate,$('aiOccupancy').value,'Controlled preview AI-observation simulation');renderEstimate();markDirty();
}
function occupancyChanged(){
 previewName();markDirty();const value=$('occupancy').value||null;
 if(currentEstimate){currentEstimate=U.changeOccupancy(currentEstimate,value);renderEstimate()}else recalc();
}
function saveDraft(){
 try{const form=formFromDom();localStorage.setItem(DRAFT_KEY,U.saveDraftPayload(form,currentEstimate));setSavedStatus()}catch(e){$('inputError').textContent=e.message;$('inputError').classList.remove('hidden')}
}
function setForm(f){
 $('projectName').value=f.projectName||'';$('customer').value=f.customer||'';$('estimator').value=f.estimator||'';$('occupancy').value=f.occupancy||'';$('squareFootage').value=f.squareFootage??'';$('buildingUse').value=f.buildingUse||'';$('projectType').value=f.projectType||'';
 $('newFacp').checked=!!f.newFacp;$('sprinklered').value=f.sprinklered===true?'yes':f.sprinklered===false?'no':'';$('sprinklerType').value=f.sprinklerType||'Unknown';
 $('smoke').value=f.smoke??0;$('heat').value=f.heat??0;$('pulls').value=f.pulls??0;$('notification').value=f.notification??0;$('nac').value=f.nac??0;$('remoteAnnunciator').checked=!!f.remoteAnnunciator;
 document.querySelectorAll('#startingInfo input').forEach(x=>x.checked=(f.startingInformation||[]).includes(x.value));$('sourceCount').textContent=String(getSelections().length);updateSprinklerTypeVisibility();previewName();
}
function reloadDraft(){
 const raw=localStorage.getItem(DRAFT_KEY);if(!raw){$('draftStatus').textContent='No saved draft';return}
 const d=U.restoreDraftPayload(raw);setForm(d.form);currentEstimate=d.estimate;renderEstimate();setSavedStatus('Draft reloaded');
}
function startNew(){
 const existing=localStorage.getItem(DRAFT_KEY);if(existing)localStorage.setItem(BACKUP_KEY,existing);
 currentEstimate=null;setForm(U.startNewForm());$('equipment').innerHTML='<div class="muted">No equipment quantities entered yet.</div>';$('reviewArea').innerHTML='<p class="muted">No estimate state yet.</p>';$('deviceCount').textContent=$('designHours').textContent=$('ppHours').textContent='—';$('audit').textContent='';$('inputError').classList.add('hidden');$('draftStatus').textContent='New estimate';$('draftStatus').style.color='#925400';$('draftStatus').style.background='#fff7e7';
}
function bind(){
 renderStartingInfo();
 ['projectName','customer','estimator','projectType','squareFootage','buildingUse','newFacp','sprinklerType','smoke','heat','pulls','notification','nac','remoteAnnunciator'].forEach(id=>$(id).addEventListener('change',()=>{previewName();markDirty()}));
 $('sprinklered').addEventListener('change',()=>{updateSprinklerTypeVisibility();markDirty()});
 $('occupancy').addEventListener('change',occupancyChanged);
 $('recalculate').onclick=recalc;$('addObservation').onclick=addObservation;$('saveDraft').onclick=saveDraft;$('reloadDraft').onclick=reloadDraft;$('newEstimate').onclick=startNew;
 setForm(U.startNewForm());previewName();
}
window.FireTekApp={formFromDom,recalc,renderEstimate,startNew,saveDraft,reloadDraft,getSelections,setForm,previewName};
bind();
