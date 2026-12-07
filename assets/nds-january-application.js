(() => {
 const es=document.documentElement.lang==='es',T=(en,sp)=>es?sp:en;
 const f=document.querySelector('[data-test-form]'); if(!f)return;
 const all=(x,sel)=>[...x.querySelectorAll(sel)];
 const steps=all(f,'[data-form-step]'), jumps=all(document,'[data-step-jump]'), prev=f.querySelector('[data-back-step]'), btn=f.querySelector('[data-submit]');
 const future=f.querySelector('[data-future-fields]'), slot=all(f,'[name=slot]'), neither=slot.find(x=>x.value==='neither'), err=f.querySelector('[data-slot-error]');
 const result=document.querySelector('#test-result'), meter=document.querySelector('.apply-meter'), progress=document.querySelector('#apply-progress'), label=document.querySelector('[data-step-status]');
 const endpoint=f.dataset.endpoint;
 const testKey=new URLSearchParams(location.hash.slice(1)).get('preview')||'';
 const notice=document.querySelector('[data-setup-notice]');
 const postError=f.querySelector('[data-post-error]');
 const opens=Date.parse('2026-12-09T09:00:00-05:00');
 const allowed=()=>Boolean(endpoint)&&(testKey!==''||Date.now()>=opens);
 if(allowed())notice.hidden=true;
 let step=0, sending=false, requestId=null;

 function refresh(){
   future.hidden=!neither.checked;
   all(future,'input').forEach(i=>i.disabled=!neither.checked);
   f.elements.preferred.required=neither.checked;f.elements.timezone.required=neither.checked;
   f.querySelector('[data-app-only]').hidden=neither.checked;
   f.elements.terms.required=!neither.checked;f.elements.terms.disabled=neither.checked;f.elements.updates.disabled=neither.checked;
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
       show(i);valid(i);return;
     }
   }
   const data=new FormData(f), route=neither.checked?'future_interest':'application';
   const record={id:requestId??=crypto.randomUUID(),test_key:testKey,contact_confirmation:data.get('contact_confirmation'),route,language:es?'es':'en',name:data.get('name'),email:data.get('email'),source:data.get('source')};
   if(neither.checked)Object.assign(record,{preferred_times:data.get('preferred'),timezone:data.get('timezone'),future_opt_in:data.has('future')});
   else Object.assign(record,{linkedin:data.get('linkedin'),role:data.get('role'),organization:data.get('organization'),organization_website:data.get('organization_website'),country:data.get('country'),city:data.get('city'),democracy_connection:data.get('democracy_connection'),motivation:data.get('motivation'),ai_skill:data.get('skill')==='other'?'other':Number(data.get('skill')),...(data.get('skill')==='other'?{ai_skill_details:data.get('skill_details')}:{}),schedule_options:data.getAll('slot'),terms_accepted:data.has('terms'),mailing_list:data.has('updates')});
   sending=true;refresh();postError.hidden=true;f.setAttribute('aria-busy','true');
   btn.textContent=T('Submitting…','Enviando…');
   try{
     const reply=await fetch(endpoint,{method:'POST',credentials:'omit',body:new URLSearchParams({record:JSON.stringify(record)}),signal:AbortSignal.timeout(20000)});
     const saved=await reply.json();
     if(!reply.ok||!saved.ok||saved.id!==requestId)throw Error('No verified response');
     result.querySelector('[data-result-title]').textContent=neither.checked?T('Future cohort interest received','Recibimos tu interés en futuras cohortes'):T('Application received','Recibimos tu solicitud');
     result.querySelector('[data-result-reference]').textContent=T('Reference: ','Referencia: ')+saved.id;
     f.hidden=meter.hidden=true;
     f.reset();
     jumps.forEach(x=>{x.disabled=true;x.removeAttribute('aria-current');});
     result.querySelector('[data-application-next]').hidden=route!=='application';
     result.hidden=false;result.focus();
   }catch{
     postError.textContent=T('We couldn’t confirm that your submission was received. Please try again.','No pudimos confirmar la recepción. Vuelve a intentarlo.');
     postError.hidden=false;
   }finally{
     sending=false;f.removeAttribute('aria-busy');
     if(!f.hidden)refresh();
   }
 });
 show(0,false);
})();
