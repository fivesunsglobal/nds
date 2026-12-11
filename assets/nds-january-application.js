(() => {
 const es=document.documentElement.lang==='es',T=(en,sp)=>es?sp:en;
 const f=document.querySelector('[data-test-form]'); if(!f)return;
 const all=(x,sel)=>[...x.querySelectorAll(sel)];
 const steps=all(f,'[data-form-step]'), jumps=all(document,'[data-step-jump]'), prev=f.querySelector('[data-back-step]'), btn=f.querySelector('[data-submit]');
 const future=f.querySelector('[data-future-fields]'), slot=all(f,'[name=slot]'), neither=slot.find(x=>x.value==='neither'), err=f.querySelector('[data-slot-error]');
 const result=document.querySelector('#test-result'), meter=document.querySelector('.apply-meter'), progress=document.querySelector('#apply-progress'), label=document.querySelector('[data-step-status]');
 const terms=f.elements.terms, termsError=f.querySelector('#terms-error');
 const endpoint=f.dataset.endpoint;
 const notice=document.querySelector('[data-setup-notice]');
 const postError=f.querySelector('[data-post-error]');
 const closes=Date.parse('2027-01-08T23:59:59-05:00');
 const allowed=()=>Boolean(endpoint)&&Date.now()<=closes;
 function updateNotice(){
   notice.hidden=allowed();
   if(Date.now()>closes)notice.textContent=T('Applications for the Winter 2027 cohort are closed.','Ya cerraron las solicitudes para la cohorte de invierno de 2027.');
 }
 let step=0, sending=false, requestId=null;

 // Analytics must never interrupt form navigation or submission.
 function trackAnalytics(eventName, parameters) {
   try { window.ndsTrack?.(eventName, parameters); }
   catch {}
 }
 let measuring = false;
 const stepEvents = ['application_about_view', 'application_experience_view', 'application_logistics_view'];
 const viewedSteps = new Set();
 function trackStep() {
   if (!measuring || viewedSteps.has(step)) return;
   trackAnalytics(stepEvents[step]);
   viewedSteps.add(step);
 }
 document.addEventListener('nds:analytics-ready', () => {
   measuring = true;
   trackStep();
   f.addEventListener('input', () => trackAnalytics('cohort_application_start'), {once: true});
 }, {once: true});

 function refresh(){
   future.hidden=!neither.checked;
   all(future,'input').forEach(i=>i.disabled=!neither.checked);
   f.elements.preferred.required=neither.checked;f.elements.timezone.required=neither.checked;
   f.querySelector('[data-app-only]').hidden=neither.checked;
   f.elements.terms.required=!neither.checked;f.elements.terms.disabled=neither.checked;f.elements.updates.disabled=neither.checked;
   if(termsError&&(terms.checked||neither.checked)){
     termsError.hidden=true;
     terms.removeAttribute('aria-invalid');
   }
   btn.textContent=step<steps.length-1?T('Continue','Continuar'):neither.checked?T('Submit interest','Enviar interés'):T('Submit application','Enviar solicitud');
   btn.disabled=sending||(step===steps.length-1&&!allowed());
   prev.hidden=step===0;
   const picked=f.querySelector('[name=skill]:checked')?.value;
   const free=picked==='other';
   f.querySelector('[data-skill-other]').hidden=!free;
   f.elements.skill_details.disabled=!free;
   f.elements.skill_details.required=free;
   f.querySelector('[data-skill-note]').hidden=!['4','5'].includes(picked);
   if(slot.some(x=>x.checked))err.hidden=true;
 }
 function show(no,focus=true){
   step=no;
   trackStep();
   steps.forEach((x,i)=>x.hidden=i!==step);
   jumps.forEach((x,i)=>{x.disabled=false;if(i===step)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current');});
   progress.value=no+1;
   label.textContent=T('Step '+(no+1)+' of '+steps.length,'Paso '+(no+1)+' de '+steps.length);
   refresh();
   if(focus){steps[no].querySelector('legend').focus({preventScroll:true});document.querySelector('#apply-card').scrollIntoView({block:'start'});}
 }
 function invalidField(no){
   const inputs=all(steps[no],'input,textarea,select');
   const fields=neither.checked&&no<steps.length-1 ? inputs.filter(el=>['name','email'].includes(el.name)) : inputs;
   return fields.find(el=>el.willValidate&&!el.validity.valid);
 }
 function valid(no){
   if(no===steps.length-1&&!slot.some(x=>x.checked)){err.hidden=false;slot[0].focus();return false;}
   const invalid=invalidField(no);
   if(invalid===terms&&termsError){
     termsError.hidden=false;
     terms.setAttribute('aria-invalid','true');
     terms.focus();
     return false;
   }
   if(invalid){invalid.reportValidity();return false;} return true;
 }
 f.addEventListener('change',e=>{
   if(e.target===neither&&neither.checked)slot.filter(x=>x!==neither).forEach(x=>x.checked=false);
   else if(slot.includes(e.target)&&e.target.checked)neither.checked=false;
   refresh();
 });
 prev.addEventListener('click',()=>{if(step)show(step-1);});
 jumps.forEach((x,i)=>x.addEventListener('click',()=>{show(i);}));
 f.addEventListener('submit',async e=>{
   e.preventDefault();
   if(step<steps.length-1){show(step+1);return;}
   if(sending||!allowed())return;
   for(let i=0;i<steps.length;i++){
     if(invalidField(i)||(i===steps.length-1&&!slot.some(x=>x.checked))){
       trackAnalytics('application_validation_error', {step_number: i + 1});
       show(i);valid(i);return;
     }
   }
   const data=new FormData(f), route=neither.checked?'future_interest':'application';
   if(data.get('_gotcha'))return;
   const record={
     submission_id: requestId??=crypto.randomUUID(),
     form_type: route,
     form_language: es?'es':'en',
     source_page:location.pathname,
     name: data.get('name'),
     email: data.get('email'),
     how_did_you_hear_about_us: data.get('source'),
     _subject:(route==='application'?'Winter 2027 Accelerator application':'Winter 2027 future cohort interest')+(es?' [ES]':' [EN]')
   };
   if(neither.checked)Object.assign(record,{
     preferred_times:data.get('preferred'),time_zone:data.get('timezone'),future_cohort_updates:data.has('future')?'Yes':'No'
   });
   else Object.assign(record,{
     linkedin:data.get('linkedin'),job_title:data.get('role'),organization:data.get('organization'),
     organization_website:data.get('organization_website'),country:data.get('country'),city:data.get('city'),
     democracy_work:data.get('democracy_connection'),motivation:data.get('motivation'),ai_experience:data.get('skill'),
     ...(data.get('skill')==='other'?{ai_experience_details:data.get('skill_details')}:{}),
     available_schedules:data.getAll('slot').map(slot=>({tuesday:'Tuesday, 1–3 p.m. ET',wednesday:'Wednesday, noon–2 p.m. ET'})[slot]).join('; '),
     terms_accepted:'Yes',mailing_list:data.has('updates')?'Yes':'No'
   });
   const body=new FormData();
   Object.entries(record).forEach(([key,value])=>{if(value!==null&&value!=='')body.append(key,value);});
   sending=true;refresh();postError.hidden=true;f.setAttribute('aria-busy','true');
   btn.textContent=T('Submitting…','Enviando…');
   try{
     const reply=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json'},credentials:'omit',body,signal:AbortSignal.timeout(20000)});
     const resultData=await reply.json();
     if(!reply.ok||!resultData||resultData.ok===false||resultData.errors?.length)throw Error('No verified Formspree response');
     trackAnalytics(route === 'application' ? 'cohort_application_success' : 'cohort_future_interest');
     result.querySelector('[data-result-title]').textContent=neither.checked?T('Future cohort interest received','Recibimos tu interés en futuras cohortes'):T('Thank you for your application','Gracias por tu solicitud');
     result.querySelector('[data-result-reference]').textContent=T('Reference: ','Referencia: ')+requestId;
     f.hidden=meter.hidden=true;
     f.reset();
     jumps.forEach(x=>{x.disabled=true;x.removeAttribute('aria-current');});
     result.querySelector('[data-application-next]').hidden=route!=='application';
     result.hidden=false;result.focus();
   }catch{
     trackAnalytics('application_submit_error');
     postError.textContent=T('We couldn’t confirm that your submission was received. Please try again.','No pudimos confirmar la recepción. Vuelve a intentarlo.');
     postError.hidden=false;
   }finally{
     sending=false;f.removeAttribute('aria-busy');
     if(!f.hidden)refresh();
   }
 });
 function syncAvailability(){
   updateNotice();
   refresh();
   const now=Date.now();
   const next=closes+1;
   if(now<next)setTimeout(syncAvailability,Math.min(next-now,2147483647));
 }
 show(0,false);
 syncAvailability();
})();
