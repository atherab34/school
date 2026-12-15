
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var delay=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var MEM={};
var LS={
  get:function(k,d){try{var raw=localStorage.getItem('yal:'+k);if(raw!=null)return JSON.parse(raw)}catch(e){}return (k in MEM)?MEM[k]:d},
  set:function(k,v){MEM[k]=v;try{localStorage.setItem('yal:'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- content ---------- */
var ROLES=[
  {id:'student_m',label:'طالب',who:'للطالب',g:'m',kind:'student',sign:['ابنك','ابنكم']},
  {id:'student_f',label:'طالبة',who:'للطالبة',g:'f',kind:'student',sign:['ابنتك','ابنتكم']},
  {id:'teacher_m',label:'معلم',who:'للمعلم',g:'m',kind:'teacher',sign:['أخوك المعلم','أخوكم المعلم']},
  {id:'teacher_f',label:'معلمة',who:'للمعلمة',g:'f',kind:'teacher',sign:['أختك المعلمة','أختكم المعلمة']},
  {id:'staff_m',label:'منسوب للمدرسة',who:'للمنسوب',g:'m',kind:'staff',sign:['أخوك','أخوكم']},
  {id:'staff_f',label:'منسوبة للمدرسة',who:'للمنسوبة',g:'f',kind:'staff',sign:['أختك','أختكم']}
];
var STAGES={'ابتدائي':['الأول','الثاني','الثالث','الرابع','الخامس','السادس'],'متوسط':['الأول','الثاني','الثالث'],'ثانوي':['الأول','الثاني','الثالث']};
var STAGE_ADJ={'ابتدائي':'الابتدائي','متوسط':'المتوسط','ثانوي':'الثانوي'};
var SECS=[['greet','التحية','عبارة التحية والسلام'],['thanks','الشكر','عبارة الشكر والامتنان'],['dua','الدعاء','دعاء للجنود وللوطن'],['close','الختام','عبارة ختامية']];
var PHRASES={
  hero:{
    greet:['من مدرستي أبعث إليك تحية حبٍّ وتقدير.','إلى من ترك بيته ليحمي بيوتنا، أرفع لك تحية إجلال ووفاء.','سلامٌ عليك من قلبٍ يعتز بك ويدعو لك.','أكتب إليك وفي قلبي فخرٌ لا تسعه الكلمات.','صباحك عزٌّ وأنت على الثغور، وصباحنا أمنٌ بفضل الله ثم بفضلك.'],
    thanks:['شكرًا لأنك تسهر لننام بأمان، وتقف على الحدود لنبقى في بيوتنا مطمئنين.','شكرًا لأنك تحرس بلادنا ونحن نيام، وتحمل أمانة الوطن على عاتقك.','بفضل الله ثم بفضلك نصل إلى مدارسنا كل صباح آمنين مطمئنين.','نعلم أن وراء كل صباح هادئ جنديًا ساهرًا، وأنت ذلك الجندي.','فخري بك أكبر من أن تحمله الكلمات، فأنت قدوة في الشجاعة والتضحية.'],
    dua:['حفظك الله بعينه التي لا تنام، وأدام على وطننا نعمة الأمن والأمان.','اللهم احفظ جنودنا على الثغور، وردّهم إلى أهلهم سالمين غانمين.','أسأل الله أن يسدد خطاك ويثبت قدمك ويحفظك من كل سوء.','نرفع أكفّنا بالدعاء أن يحفظك الله ويحفظ بك الوطن.','اللهم احفظ بلادنا وقادتنا وجنودنا، واجعل أرضنا آمنة مطمئنة.'],
    close:['دمتَ للوطن درعًا، وعاش الوطن بك عزيزًا.','لك منا الدعاء والوفاء.. يامال العز.','سنبقى أوفياء لك، ونكمل بالعلم ما تحميه أنت بالعزم.','يامال العز.. وعزّ الوطن بأبنائه المخلصين.','مع خالص التقدير والاعتزاز.']
  },
  family:{
    greet:['نكتب إليكم بكل الاعتزاز والامتنان، وتحية إجلال من القلب.','سلامٌ عليكم وعلى صبركم الجميل.','من مدرستنا نرفع إليكم أصدق عبارات التقدير.','تحية وفاء لأسرةٍ قدّمت لوطنها أغلى ما تملك.','أبعث إليكم تحية محبةٍ تليق بصبركم وعطائكم.'],
    thanks:['شكرًا لكم على صبركم وعطائكم، فقد قدّمتم لنا أغلى ما تملكون.','ندرك أن غياب الأحبة ليس هيّنًا، فشكرًا لأنكم سندٌ لبطلنا في ميدانه.','بصبركم ودعمكم يقف بطلنا على الثغر ثابتًا، فلكم منا كل الشكر.','وراء كل جندي مرابط أسرةٌ صابرة، وأنتم عنوان الصبر والعطاء.','بدعواتكم وثباتكم يطمئن الوطن على أبنائه.'],
    dua:['نسأل الله أن يربط على قلوبكم، وأن يعيد إليكم بطلكم سالمًا غانمًا.','جعل الله صبركم في ميزان حسناتكم، وأدام عليكم الأمن والطمأنينة.','اللهم احفظ أبناءنا المرابطين وأقرّ بهم أعين أهليهم.','نرفع أكفّنا بالدعاء أن يكتب الله لكم الأجر والسكينة.','حفظ الله أسرتكم الكريمة وبارك فيكم وفي بطلكم.'],
    close:['أنتم جزء من عزّ هذا الوطن.. يامال العز.','لكم منا الدعاء والوفاء ما بقينا.','مع خالص التقدير والامتنان.','دمتم للوطن فخرًا وسندًا.','ويبقى الوطن بكم عزيزًا.']
  }
};

/* ---------- state ---------- */
var S={
  view:'wizard',step:0,role:null,name:'',stage:'',grade:'',subject:'',
  target:null,tab:'greet',pick:{},custom:{},mode:{},
  schoolCode:null,school:null,pickedSchool:'',
  issued:null,issuing:false,imgs:null,canv:null,
  admin:{mode:'login',code:null,q:'',err:'',newCred:null}
};
function role(){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===S.role)return ROLES[i];return null}
function schoolOf(){
  if(S.schoolCode)return {code:S.schoolCode,name:(S.school&&S.school.name)||''};
  if(S.pickedSchool){var l=S.schoolList||[];for(var i=0;i<l.length;i++)if(l[i].code===S.pickedSchool)return {code:l[i].code,name:l[i].name}}
  return {code:'general',name:''};
}

/* ---------- storage layer (Supabase, plain fetch) ---------- */
var CFG=window.YAL_CONFIG||{};
var SB_URL=String(CFG.SUPABASE_URL||'').replace(/\/+$/,''),SB_KEY=String(CFG.SUPABASE_KEY||'');
var CONFIGURED=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SB_URL)&&SB_KEY.length>20;
var MEMS={};
var store={
  get:function(k){try{var v=sessionStorage.getItem('yal:'+k);if(v!=null)return JSON.parse(v)}catch(e){}return MEMS[k]||null},
  set:function(k,v){MEMS[k]=v;try{sessionStorage.setItem('yal:'+k,JSON.stringify(v))}catch(e){}},
  del:function(k){delete MEMS[k];try{sessionStorage.removeItem('yal:'+k)}catch(e){}}
};
function apiErr(status,data){var er=new Error((data&&(data.message||data.msg||data.error_description))||'request_failed');er.status=status;er.data=data||{};return er}
async function sbFetch(path,body,jwt){
  var h={'apikey':SB_KEY,'Content-Type':'application/json'};
  var bearer=jwt||(SB_KEY.indexOf('eyJ')===0?SB_KEY:null);
  if(bearer)h['Authorization']='Bearer '+bearer;
  var r=await fetch(SB_URL+path,{method:'POST',headers:h,body:JSON.stringify(body||{})});
  var j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw apiErr(r.status,j);
  return j;
}
async function ownerJwt(){
  var t=store.get('owner');if(!t)return null;
  if(t.exp-Date.now()<60000){
    try{
      var j=await sbFetch('/auth/v1/token?grant_type=refresh_token',{refresh_token:t.refresh});
      t={access:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000};store.set('owner',t);
    }catch(e){store.del('owner');return null}
  }
  return t.access;
}
async function rpc(name,args,asOwner){
  var jwt=null;
  if(asOwner){jwt=await ownerJwt();if(!jwt)throw apiErr(401,{message:'سجّل الدخول أولًا.'})}
  return sbFetch('/rest/v1/rpc/'+name,args,jwt);
}
function schoolTok(){var s=store.get('school');return s&&s.token?s.token:null}
var API={
  clearLocal:function(){store.del('owner');store.del('school')},
  async me(){
    if(await ownerJwt())return {role:'owner'};
    var s=store.get('school');if(s&&s.token)return {role:'school',code:s.code};
    return {role:'none'};
  },
  async login(u,p){
    if(u.indexOf('@')>0){
      var j=await sbFetch('/auth/v1/token?grant_type=password',{email:u,password:p});
      store.set('owner',{access:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000});
      var ok=false;try{ok=await rpc('is_owner',{},true)}catch(e){}
      if(!ok){store.del('owner');throw apiErr(401,{message:'غير مصرّح.'})}
      return {role:'owner'};
    }
    var r=await rpc('school_login',{p_user:u,p_pass:p});
    if(!r||r.error)throw apiErr(401,{message:'bad_credentials'});
    store.set('school',{token:r.token,code:r.code});
    return {role:'school',code:r.code};
  },
  async logout(){
    var t=schoolTok();
    if(t){try{await rpc('school_logout',{p_token:t})}catch(e){}}
    API.clearLocal();
  },
  async getSchool(code){try{var l=await rpc('get_school',{p_code:code});return (l&&l[0])||null}catch(e){return null}},
  async listSchools(){try{return (await rpc('list_schools',{}))||[]}catch(e){return []}},
  async getBase(){
    var b='';
    try{b=(await rpc('get_base',{}))||''}catch(e){}
    return b||(location.origin+location.pathname);
  },
  async setBase(u){await rpc('owner_set_base',{p_url:u},true)},
  async schoolDash(code,viaOwner){
    return viaOwner?rpc('school_dashboard',{p_token:null,p_code:code},true):rpc('school_dashboard',{p_token:schoolTok(),p_code:code});
  },
  async overview(){return rpc('owner_overview',{},true)},
  async createSchool(o){return rpc('owner_create_school',{p_name:o.name,p_count:o.studentCount,p_user:o.user,p_pass:o.pass},true)},
  async resetPass(code){return rpc('owner_reset_pass',{p_code:code},true)},
  async deleteSchool(code){await rpc('owner_delete_school',{p_code:code},true)},
  async updateSub(code,viaOwner,id,name,parts,sign){
    return rpc('school_update_sub',{p_token:viaOwner?null:schoolTok(),p_code:code,p_id:id,p_name:name,p_parts:parts,p_sign:sign},viaOwner);
  },
  async deleteSub(code,viaOwner,id){
    return rpc('school_delete_sub',{p_token:viaOwner?null:schoolTok(),p_code:code,p_id:id},viaOwner);
  },
  async addSub(sub){
    try{await rpc('submit_message',{p_school:sub.school,p_role:sub.role,p_name:sub.name,p_detail:sub.detail,p_to:sub.to,p_parts:sub.parts,p_sign:sub.sign});return 'db'}
    catch(e){return 'local'}
  },
  async visit(code){
    var vid=LS.get('vid',null);
    if(!vid){vid=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,8);LS.set('vid',vid)}
    try{await rpc('record_visit',{p_school:code,p_vid:vid})}catch(e){}
  }
};

/* ---------- helpers ---------- */
function hijri(){
  try{
    var s=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
    return s.replace(/\s*هـ\s*$/,'')+' هـ';
  }catch(e){return new Date().toLocaleDateString('ar-SA')}
}
function normName(n){
  return String(n).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
}
function cleanName(n){return String(n).replace(/\s+/g,' ').trim()}
function nameOk(n){
  n=cleanName(n);
  if(!n||n.length>40)return false;
  if(!/^[ء-يـً-ْ ]+$/.test(n))return false;
  return n.split(' ').length>=2&&n.split(' ').length<=4;
}
function gradeLabel(){return 'الصف '+S.grade+' '+(STAGE_ADJ[S.stage]||'')}
function detailLine(){
  var r=role();if(!r)return '';
  if(r.kind==='student')return gradeLabel();
  if(r.kind==='teacher')return (r.g==='f'?'معلمة':'معلم')+(S.subject?' '+S.subject:'');
  return r.g==='f'?'من منسوبات المدرسة':'من منسوبي المدرسة';
}
function sectionText(k){
  if(S.mode[k]==='own')return (S.custom[k]||'').trim();
  var i=S.pick[k];
  return (i!=null&&S.target)?PHRASES[S.target][k][i]:'';
}
function parts(){return SECS.map(function(s){return sectionText(s[0])})}
function signLine(){
  var r=role();if(!r||!S.target)return '';
  var first=cleanName(S.name).split(' ')[0]||'';
  return r.sign[S.target==='family'?1:0]+': '+first+' — '+detailLine();
}
function addrLine(){return S.target==='family'?'إلى أسرة البطل..':'إلى بطل الوطن..'}
function letterTitleWord(){return S.target==='family'?'أسرة البطل':'بطل'}
function complete(){return parts().every(function(p){return !!p})}
function step1Valid(){
  var r=role();if(!r||!nameOk(S.name))return false;
  if(r.kind==='student'&&(!S.stage||!S.grade))return false;
  return true;
}
function toast(m){
  var t=$('#toast');if(!t)return;$('span',t).textContent=m;t.classList.add('on');
  clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},2200);
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);toast('تم النسخ');return}catch(e){}
  try{
    var ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();
    var ok=document.execCommand('copy');document.body.removeChild(ta);toast(ok?'تم النسخ':'تعذّر النسخ، حدّد النص وانسخه يدويًا');
  }catch(e){toast('تعذّر النسخ، حدّد النص وانسخه يدويًا')}
}
/* ---------- avatars ---------- */
function avatar(r){
  var f=r.g==='f';
  var head=f
    ? '<path d="M32 10c-11 0-17 8-17 18 0 8 4 15 6 18h22c2-3 6-10 6-18 0-10-6-18-17-18z" fill="#0F3F3A"/><ellipse cx="32" cy="30" rx="9" ry="10" fill="#EFC3A0"/>'
    : '<path d="M15 32c0-13 7-21 17-21s17 8 17 21c0 4-1 7-3 10h-5c2-3 3-6 3-10 0-8-4-13-12-13s-12 5-12 13c0 4 1 7 3 10h-5c-2-3-3-6-3-10z" fill="#FFFFFF"/><ellipse cx="32" cy="31" rx="9" ry="10.5" fill="#EFC3A0"/><path d="M19 19q13-7 26 0" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  var face='<circle cx="28.5" cy="30" r="1.3" fill="#3B2A20"/><circle cx="35.5" cy="30" r="1.3" fill="#3B2A20"/><path d="M29 35q3 2.4 6 0" stroke="#3B2A20" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  var icon={
    student:'<path d="M0-5L9 0 0 5-9 0z" fill="#fff"/><path d="M-5 3v4c3 2.4 7 2.4 10 0V3" stroke="#fff" stroke-width="1.6" fill="none"/>',
    teacher:'<path d="M-8-5h7v11h-7zM1-5h7v11H1z" fill="#fff"/>',
    staff:'<rect x="-7" y="-6" width="14" height="12" rx="2" fill="#fff"/><circle cx="-2" cy="-1" r="2" fill="#12853D"/><path d="M2 -1h3M-5 3h10" stroke="#12853D" stroke-width="1.4"/>'
  }[r.kind];
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#CFEBD9"/><path d="M8 64c0-13 10-20 24-20s24 7 24 20z" fill="#14504A"/>'+head+face+'<g transform="translate(51 51)"><circle r="11" fill="#12853D"/><g transform="scale(.78)">'+icon+'</g></g></svg>';
}
var ICON_SHIELD='<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M32 6l20 7v16c0 14-8 24-20 29C20 53 12 43 12 29V13z"/><path d="M22 32l7 7 13-14"/></svg>';
var ICON_HOME='<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 30L32 8l24 22"/><path d="M14 26v28h36V26"/><path d="M32 47c-8-5-10-8-10-11a5.5 5.5 0 0110-3 5.5 5.5 0 0110 3c0 3-2 6-10 11z"/></svg>';
var CHEV='<div class="chev" aria-hidden="true"><i></i><i></i><i></i></div>';

/* ---------- header / footer ---------- */
function paintTop(){
  var h='<div class="wrap"><button class="brand" data-act="home" aria-label="الصفحة الرئيسية"><b>يامال العز</b><small>اعتزاز</small></button>';
  if(S.view==='admin'){
    h+='<button class="toplink" data-act="leave-admin">العودة إلى الموقع</button>';
  }else if(S.step>0){
    h+='<nav class="steps" aria-label="خطوات الرسالة">';
    var names=['بياناتي','لمن الرسالة','رسالتي','شهادتي'];
    names.forEach(function(n,i){
      var k=i+1,cur=S.step===k,done=k<S.step&&!S.issued;
      h+='<button class="pill" '+(cur?'aria-current="step" ':'')+(done?'data-act="goto" data-v="'+k+'"':'disabled')+'><span>0'+k+'</span>'+n+'</button>';
    });
    h+='</nav>';
  }
  h+='</div>';
  $('#top').innerHTML=h;
}
function paintFoot(){
  $('#foot').innerHTML='<div class="wrap"><div><b>يامال العز</b><p>مبادرة وطنية لشكر جنودنا المرابطين وأسر الأبطال.</p></div><div><p class="tags">#يامال_العز</p><button data-act="go-admin">لوحة متابعة المدرسة</button></div></div>';
}

/* ---------- wizard views ---------- */
function band(num,eyebrow,title,sub){
  return '<section class="band">'+CHEV+'<div class="wrap"><div class="bignum" aria-hidden="true">'+num+'</div><div class="btext"><p class="eyebrow">'+eyebrow+'</p><h1>'+title+'</h1><p class="sub">'+sub+'</p></div></div></section>';
}
function schoolChip(){
  var sc=schoolOf();
  return '<span class="chip" data-chip '+(sc.name?'':'hidden')+'>مدرسة <b data-school>'+esc(sc.name)+'</b></span>';
}
function introHTML(){
  return '<section class="intro">'+CHEV+'<div class="wrap">'+schoolChip()+
    '<h1 class="mark" aria-label="يامال العز"><span>يامال</span><span>العز</span></h1>'+
    '<p class="tag">يامال العز نردّدها.. وجنودنا تجسّدها</p>'+
    '<p class="thanks">شكرًا لمن يقف على الجبهات حاميًا لهذه البلاد..</p>'+
    '<p class="lede">في كل صباح هادئ جندي ساهر، وفي كل بيت آمن بطل يحرس. هذه الحملة فرصتك لتقول لهم شكرًا بكلماتك: اكتب رسالة قصيرة إلى بطل الوطن أو إلى أسرته، ثم احصل على شهادة شكر وتقدير باسمك.</p>'+
    '<button class="btn btn-p" data-act="start">ابدأ رسالتك</button></div></section>'+
    '<div class="wrap"><section class="sheet"><ol class="how">'+
    '<li><div><b>عرّفنا بك</b><span>صفتك واسمك كما يظهر في الشهادة</span></div></li>'+
    '<li><div><b>لمن الرسالة</b><span>بطل الوطن أو أسرة البطل</span></div></li>'+
    '<li><div><b>اكتب رسالتك</b><span>عبارات جاهزة أو بكلماتك أنت</span></div></li>'+
    '<li><div><b>أصدر شهادتك</b><span>احفظها وشاركها بوسم #يامال_العز</span></div></li></ol></section></div>';
}
function roleCards(){
  return '<div class="roles" role="radiogroup" aria-label="صفتك">'+ROLES.map(function(r){
    return '<button type="button" class="role" role="radio" aria-checked="'+(S.role===r.id)+'" data-act="role" data-v="'+r.id+'">'+avatar(r)+'<span>'+r.label+'</span></button>';
  }).join('')+'</div>';
}
function classBlock(){
  var r=role();
  if(!r)return '<p class="hint">اختر صفتك أولًا.</p>';
  if(r.kind==='student'){
    var st=Object.keys(STAGES);
    var grades=S.stage?STAGES[S.stage]:[];
    return '<div class="fields"><div><label class="lab" for="f-stage">المرحلة</label><select id="f-stage" class="inp" data-in="stage"><option value="">اختر المرحلة</option>'+
      st.map(function(s){return '<option value="'+s+'"'+(S.stage===s?' selected':'')+'>'+STAGE_ADJ[s]+'</option>'}).join('')+'</select></div>'+
      '<div><label class="lab" for="f-grade">الصف</label><select id="f-grade" class="inp" data-in="grade"'+(S.stage?'':' disabled')+'><option value="">اختر الصف</option>'+
      grades.map(function(g){return '<option value="'+g+'"'+(S.grade===g?' selected':'')+'>'+g+'</option>'}).join('')+'</select></div></div>';
  }
  if(r.kind==='teacher'){
    return '<label class="lab" for="f-subject">المادة (اختياري)</label><input id="f-subject" class="inp" data-in="subject" maxlength="30" placeholder="مثال: اللغة العربية" value="'+esc(S.subject)+'">';
  }
  return '<p class="hint">لا تحتاج إلى بيانات إضافية.</p>';
}
function schoolBlock(){
  if(S.schoolCode){
    return '<div class="q"><div class="qh"><span class="n">04</span><h2>المدرسة</h2></div><p><b data-school>'+esc(schoolOf().name||'')+'</b></p><p class="hint" data-schoolhint '+(schoolOf().name?'hidden':'')+'>تعذّر العثور على اسم المدرسة لهذا الرابط، وستُسجَّل مشاركتك دون مدرسة.</p></div>';
  }
  var l=S.schoolList||[];
  if(!l.length)return '';
  return '<div class="q"><div class="qh"><span class="n">04</span><h2>المدرسة (اختياري)</h2></div><select id="f-school" class="inp" data-in="school"><option value="">بدون مدرسة محددة</option>'+
    l.map(function(s){return '<option value="'+esc(s.code)+'"'+(S.pickedSchool===s.code?' selected':'')+'>'+esc(s.name)+'</option>'}).join('')+'</select></div>';
}
function step1HTML(){
  return band('01','بياناتي','عرّفنا بك','هذه البيانات تُكتب في شهادة الشكر والتقدير، فلتكن صحيحة وكاملة.')+
    '<div class="wrap"><section class="sheet">'+
    '<div class="q"><div class="qh"><span class="n">01</span><h2>أنا</h2></div>'+roleCards()+'</div>'+
    '<div class="q"><div class="qh"><span class="n">02</span><h2>الاسم كما يظهر في الشهادة</h2></div><label class="lab" for="f-name" hidden>الاسم</label><input id="f-name" class="inp" data-in="name" maxlength="40" autocomplete="name" placeholder="مثال: سارة محمد الأحمد" value="'+esc(S.name)+'"><p class="hint">الاسم الثنائي أو الثلاثي، بالحروف العربية فقط.</p><p class="err" id="e-name" aria-live="polite"></p></div>'+
    '<div class="q"><div class="qh"><span class="n">03</span><h2>'+(role()&&role().kind==='student'?'المرحلة والصف':(role()&&role().kind==='teacher'?'التخصص':'بياناتي في المدرسة'))+'</h2></div><div id="classBlock">'+classBlock()+'</div></div>'+
    schoolBlock()+
    '<div class="actions"><button class="btn" data-act="home">رجوع</button><span class="grow"></span><button class="btn btn-p" id="next1" data-act="to2"'+(step1Valid()?'':' disabled')+'>التالي</button></div>'+
    '</section></div>';
}
function step2HTML(){
  return band('02','لمن الرسالة','لمن الرسالة؟','تبدأ الرسالة بإحدى العبارتين كما في دليل الحملة.')+
    '<div class="wrap"><section class="sheet"><div class="targets">'+
    '<button class="tcard" data-act="target" data-v="hero"><div class="tt">'+CHEV+ICON_SHIELD+'</div><div class="tb"><b>إلى بطل الوطن</b><p>رسالة شكر إلى جنودنا البواسل المرابطين في الميدان.</p><em>إلى بطل الوطن..</em></div></button>'+
    '<button class="tcard" data-act="target" data-v="family"><div class="tt">'+CHEV+ICON_HOME+'</div><div class="tb"><b>إلى أسرة البطل</b><p>رسالة امتنان لأسرة البطل على صبرهم وعطائهم.</p><em>إلى أسرة البطل..</em></div></button>'+
    '</div><div class="actions"><button class="btn" data-act="goto" data-v="1">رجوع</button></div></section></div>';
}
function letterPaper(){
  var ps=parts(),sig=signLine();
  return '<div class="paper"><div class="p-head"><span class="wm">يامال العز</span><span class="pb">اعتزاز</span></div>'+
    '<h3 class="p-title">رسالة إلى <u>'+letterTitleWord()+'</u></h3>'+
    '<div class="lines"><p class="addr">'+addrLine()+'</p>'+ps.map(function(p){return p?'<p>'+esc(p)+'</p>':''}).join('')+'</div>'+
    '<div class="p-sign">'+esc(sig)+'</div><div class="p-foot"><span>#يامال_العز</span><span>برنامج اعتزاز</span></div></div>';
}
function optsHTML(k){
  var list=PHRASES[S.target][k];
  var h='<div class="opts" role="radiogroup" aria-label="اختر عبارة">'+list.map(function(t,i){
    var on=S.mode[k]!=='own'&&S.pick[k]===i;
    return '<button type="button" class="opt" role="radio" aria-checked="'+on+'" data-act="pick" data-i="'+i+'"><span class="rd"></span><span class="otxt">'+esc(t)+'</span></button>';
  }).join('')+'</div>';
  var own=S.mode[k]==='own';
  h+='<div class="own"><button type="button" class="toggle" data-act="own">'+(own?'العودة إلى العبارات الجاهزة':'أو اكتب بكلماتك')+'</button>';
  if(own)h+='<label class="lab" for="f-own" hidden>نصك</label><textarea id="f-own" class="inp" data-in="own" maxlength="150" placeholder="اكتب هنا جملة واحدة أو جملتين">'+esc(S.custom[k]||'')+'</textarea><p class="hint">حتى 150 حرفًا.</p>';
  return h+'</div>';
}
function step3HTML(){
  var k=S.tab,sec=SECS.filter(function(s){return s[0]===k})[0];
  var tabs='<div class="tabs" role="tablist">'+SECS.map(function(s,i){
    return '<button class="tab" role="tab" aria-selected="'+(s[0]===k)+'" data-act="tab" data-v="'+s[0]+'"><span>0'+(i+1)+'</span>'+s[1]+(sectionText(s[0])?'<i class="ck" aria-hidden="true">✓</i>':'')+'</button>';
  }).join('')+'</div>';
  return band('03','رسالتي','اكتب رسالتك','اختر عبارة لكل جزء، أو اكتبها بكلماتك. أربعة أجزاء قصيرة فقط.')+
    '<div class="wrap"><section class="sheet"><div class="compose"><div>'+tabs+
    '<div class="thead"><h2>'+sec[1]+'</h2><p>'+sec[2]+'</p></div><div id="optsBox">'+optsHTML(k)+'</div>'+
    '<div class="actions"><button class="btn" data-act="goto" data-v="2">رجوع</button><button class="btn" data-act="random">رسالة عشوائية</button><span class="grow"></span><button class="btn btn-p" id="next3" data-act="to4"'+(complete()?'':' disabled')+'>التالي</button></div>'+
    '</div><aside class="preview" aria-label="معاينة الرسالة"><div id="prev">'+letterPaper()+'</div></aside></div></section></div>';
}
function step4HTML(){
  var r=role(),sc=schoolOf();
  if(!S.issued){
    return band('04','شهادتي','رسالتك جاهزة','راجع البيانات التي ستظهر في الشهادة، ثم أصدرها.')+
      '<div class="wrap"><section class="sheet"><div class="done"><div class="sumbox"><h3>بيانات الشهادة</h3><p style="color:#BFD9D0">قبل إصدار الشهادة، يُرجى مراجعة البيانات التي ستظهر فيها:</p>'+
      '<dl><dt>الاسم</dt><dd>'+esc(cleanName(S.name))+'</dd><dt>الصفة</dt><dd>'+esc(detailLine())+'</dd>'+(sc.name?'<dt>المدرسة</dt><dd>'+esc(sc.name)+'</dd>':'')+'</dl>'+
      '<div class="actions"><button class="btn btn-p" id="issue" data-act="issue"'+(S.issuing?' disabled':'')+'>'+(S.issuing?'جارٍ الإصدار…':'إصدار الشهادة')+'</button><button class="toplink" data-act="goto" data-v="1">تعديل البيانات</button></div></div>'+
      '<div>'+letterPaper()+'</div></div><div class="actions"><button class="btn" data-act="goto" data-v="3">رجوع إلى الرسالة</button></div></section></div>';
  }
  var where=S.issued.where;
  var note=where==='db'
    ? '<div class="note">حُفظت رسالتك'+(sc.name?' في سجل مدرسة '+esc(sc.name):'')+'. شكرًا لمشاركتك.</div>'
    : '<div class="note warn">تعذّر تسجيل مشاركتك في السجل بسبب الاتصال، لكن شهادتك ورسالتك جاهزتان للحفظ.</div>';
  var canSave=true;
  return band('04','شهادتي','شهادتك جاهزة','احفظ الشهادة والرسالة، وشاركهما بوسم #يامال_العز.')+
    '<div class="wrap"><section class="sheet"><div class="done">'+
    '<div class="imgbox"><img id="img-cert" alt="شهادة شكر وتقدير" src="'+(S.imgs?S.imgs.cert:'')+'"><div class="actions"><button class="btn btn-p btn-s" data-act="save" data-v="cert">'+(canSave?'حفظ الشهادة':'حفظ الشهادة (اضغط مطوّلًا على الصورة)')+'</button></div></div>'+
    '<div class="imgbox"><img id="img-letter" alt="رسالتك" src="'+(S.imgs?S.imgs.letter:'')+'"><div class="actions"><button class="btn btn-s" data-act="save" data-v="letter">'+(canSave?'حفظ الرسالة':'حفظ الرسالة (اضغط مطوّلًا على الصورة)')+'</button><button class="btn btn-s" data-act="copytext">نسخ نص الرسالة</button></div></div>'+
    '</div>'+note+
    '<div class="actions"><button class="btn" data-act="copytag">نسخ الوسم #يامال_العز</button><button class="btn" data-act="again">رسالة جديدة</button></div>'+
    '<p class="hint" style="margin-top:14px">المشاركة في الحسابات تكون بوسم #يامال_العز.</p></section></div>';
}
function wizardHTML(){
  switch(S.step){case 0:return introHTML();case 1:return step1HTML();case 2:return step2HTML();case 3:return step3HTML();default:return step4HTML()}
}

/* ---------- canvas ---------- */
async function fontsReady(){
  try{await Promise.all([
    document.fonts.load('700 40px "Aref Ruqaa"','يامال العز'),
    document.fonts.load('400 40px "Aref Ruqaa"','رسالة'),
    document.fonts.load('400 30px "IBM Plex Sans Arabic"','شهادة'),
    document.fonts.load('600 30px "IBM Plex Sans Arabic"','شهادة'),
    document.fonts.load('700 60px "Reem Kufi"','اعتزاز')
  ])}catch(e){}
}
function wrapLines(ctx,text,maxW){
  var words=String(text).split(/\s+/),lines=[],cur='';
  words.forEach(function(w){
    var t=cur?cur+' '+w:w;
    if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t;
  });
  if(cur)lines.push(cur);return lines;
}
function chevPath(ctx,x,y,h,w){
  var pw=w;ctx.beginPath();
  ctx.moveTo(x+pw*.58,y);ctx.lineTo(x+pw,y);ctx.lineTo(x+pw*.42,y+h/2);ctx.lineTo(x+pw,y+h);ctx.lineTo(x+pw*.58,y+h);ctx.lineTo(x,y+h/2);ctx.closePath();
}
function drawCert(){
  var W=1240,H=1754,c=document.createElement('canvas');c.width=W;c.height=H;
  var x=c.getContext('2d'),r=role(),sc=schoolOf();
  x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
  x.fillStyle='#FFFFFF';x.fillRect(0,0,W,H);
  x.fillStyle='#EEF3F0';chevPath(x,W-520,H-640,520,300);x.fill();chevPath(x,W-390,H-560,360,210);x.fill();
  x.strokeStyle='#14504A';x.lineWidth=8;x.strokeRect(60,60,W-120,H-120);
  x.lineWidth=2;x.strokeStyle='#12853D';x.strokeRect(88,88,W-176,H-176);
  x.fillStyle='#12853D';chevPath(x,60,1050,180,110);x.fill();
  x.fillStyle='#14504A';x.font='700 130px "Reem Kufi",sans-serif';x.fillText('اعتزاز',W/2,280);
  try{x.letterSpacing='10px'}catch(e){}
  x.font='700 34px "IBM Plex Sans Arabic",sans-serif';x.fillText('EATIZAZ',W/2,336);
  try{x.letterSpacing='0px'}catch(e){}
  x.font='700 84px "Reem Kufi",sans-serif';x.fillText('شهادة شكر وتقدير',W/2,520);
  x.strokeStyle='#15A04A';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(W/2-120,556);x.lineTo(W/2+120,556);x.stroke();
  x.fillStyle='#4A625D';x.font='400 38px "IBM Plex Sans Arabic",sans-serif';
  x.fillText('يُقدّم برنامج «اعتزاز» شكره وتقديره '+r.who,W/2,690);
  var name=cleanName(S.name),fs=124;
  x.fillStyle='#12853D';
  do{x.font='700 '+fs+'px "Aref Ruqaa",serif';fs-=4}while(x.measureText(name).width>W-300&&fs>50);
  x.fillText(name,W/2,850);
  x.strokeStyle='#9DB5AE';x.lineWidth=3;x.setLineDash([3,12]);x.beginPath();x.moveTo(190,915);x.lineTo(W-190,915);x.stroke();x.setLineDash([]);
  var y=1000;
  if(sc.name){x.fillStyle='#14504A';x.font='600 48px "IBM Plex Sans Arabic",sans-serif';x.fillText(sc.name,W/2,y);y+=64}
  x.fillStyle='#4A625D';x.font='400 38px "IBM Plex Sans Arabic",sans-serif';x.fillText(detailLine(),W/2,y);
  y+=140;x.fillStyle='#4A625D';x.font='400 38px "IBM Plex Sans Arabic",sans-serif';
  x.fillText('تقديرًا '+(r.g==='f'?'لمشاركتها':'لمشاركته')+' في حملة «يامال العز»',W/2,y);
  x.fillText('و'+(r.g==='f'?'اعتزازها':'اعتزازه')+' بأبطال الوطن',W/2,y+64);
  x.fillStyle='#14504A';x.font='700 170px "Aref Ruqaa",serif';x.fillText('يامال العز',W/2,y+300);
  x.fillStyle='#7A8A85';x.font='400 28px "IBM Plex Sans Arabic",sans-serif';x.fillText('حُرّرت في '+hijri(),W/2,H-150);
  return c;
}
function drawLetter(){
  var W=1240,M=96,LH=72,c0=document.createElement('canvas'),ctx0=c0.getContext('2d');
  ctx0.direction='rtl';ctx0.font='400 44px "Aref Ruqaa",serif';
  var maxW=W-2*M-40,lines=[];
  parts().forEach(function(p){if(p)wrapLines(ctx0,p,maxW).forEach(function(l){lines.push(l)})});
  var n=Math.max(lines.length+1,11);
  var top=360,H=top+n*LH+250;
  var c=document.createElement('canvas');c.width=W;c.height=H;
  var x=c.getContext('2d');x.direction='rtl';x.textBaseline='alphabetic';
  x.fillStyle='#FDFBF4';x.fillRect(0,0,W,H);
  x.fillStyle='#14504A';x.fillRect(0,0,W,16);
  x.textAlign='left';x.fillStyle='#12853D';x.font='700 54px "Aref Ruqaa",serif';x.fillText('يامال العز',M,120);
  x.textAlign='right';x.fillStyle='#14504A';x.font='700 56px "Reem Kufi",sans-serif';x.fillText('اعتزاز',W-M,118);
  x.textAlign='center';x.font='700 72px "Reem Kufi",sans-serif';
  var word=letterTitleWord(),full='رسالة إلى '+word;x.fillText(full,W/2,262);
  x.strokeStyle='#15A04A';x.lineWidth=6;x.lineCap='round';
  var wW=x.measureText(word).width;x.beginPath();x.moveTo(W/2-x.measureText(full).width/2,292);x.lineTo(W/2-x.measureText(full).width/2+wW,292);x.stroke();
  x.strokeStyle='#E6E1D1';x.lineWidth=2;
  for(var i=0;i<n;i++){var yy=top+(i+1)*LH;x.beginPath();x.moveTo(M,yy);x.lineTo(W-M,yy);x.stroke()}
  x.textAlign='right';x.fillStyle='#1A3A5E';
  x.font='700 46px "Aref Ruqaa",serif';x.fillText(addrLine(),W-M-20,top+LH-20);
  x.font='400 44px "Aref Ruqaa",serif';
  lines.forEach(function(l,i){x.fillText(l,W-M-20,top+(i+2)*LH-20)});
  var sy=top+n*LH+90;
  x.strokeStyle='#CFC9B4';x.beginPath();x.moveTo(M+30,sy-50);x.lineTo(W-M-30,sy-50);x.stroke();
  x.font='700 40px "Aref Ruqaa",serif';x.fillStyle='#1A3A5E';x.fillText(signLine(),W-M-30,sy);
  x.fillStyle='#F0EFE7';x.fillRect(0,H-96,W,96);
  x.textAlign='left';x.fillStyle='#12853D';x.font='700 32px "IBM Plex Sans Arabic",sans-serif';x.fillText('#يامال_العز',M,H-36);
  x.textAlign='right';x.fillStyle='#5C6B66';x.font='400 28px "IBM Plex Sans Arabic",sans-serif';x.fillText('برنامج اعتزاز',W-M,H-36);
  return c;
}
async function renderImages(){
  await fontsReady();
  var a=drawCert(),b=drawLetter();
  S.canv={cert:a,letter:b};S.imgs={cert:a.toDataURL('image/png'),letter:b.toDataURL('image/png')};
}
function toBlob(c){return new Promise(function(res){c.toBlob(res,'image/png')})}

/* ---------- issue ---------- */
function buildSub(){
  var r=role(),sc=schoolOf();
  return {
    id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),
    school:sc.code,role:r.id,name:cleanName(S.name),key:r.kind+':'+normName(S.name),
    detail:detailLine(),to:S.target,parts:parts(),sign:signLine(),createdAt:Date.now()
  };
}
async function issue(){
  if(S.issuing||S.issued)return;
  S.issuing=true;paintWizard();
  var sub=buildSub();
  var where=await API.addSub(sub);
  await renderImages();
  S.issued={sub:sub,where:where};S.issuing=false;paintWizard();
}

/* ---------- admin ---------- */
function fullLink(base,code,hash){
  var b=(base||'').split('#')[0];
  return (b||'')+'#'+(hash||('s-'+code));
}
function computeStats(school,subs,visits){
  var uniq={},uniqStu={};
  subs.forEach(function(s){uniq[s.key]=1;if(String(s.role).indexOf('student')===0)uniqStu[s.key]=1});
  var participants=Object.keys(uniq).length,stu=Object.keys(uniqStu).length;
  var visitors=visits,part=subs.length,act,basis;
  if(school&&school.studentCount>0){act=Math.min(100,Math.round(stu/school.studentCount*100));basis='طلاب مشاركون '+stu+' من '+school.studentCount}
  else{act=visitors?Math.min(100,Math.round(participants/visitors*100)):0;basis='مشاركون '+participants+' من '+visitors+' زائر'}
  return {visitors:visitors,participants:participants,participations:part,act:act,basis:basis};
}
function dayBars(subs){
  var days=[],now=new Date();now.setHours(0,0,0,0);
  for(var i=13;i>=0;i--){var d=new Date(now);d.setDate(d.getDate()-i);days.push({k:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),l:d.getDate(),n:0})}
  var idx={};days.forEach(function(d,i){idx[d.k]=i});
  subs.forEach(function(s){var d=new Date(s.createdAt);var k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(idx[k]!=null)days[idx[k]].n++});
  var max=Math.max(1,Math.max.apply(null,days.map(function(d){return d.n})));
  var W=600,H=170,pl=34,pr=8,pt=18,pb=26,bw=(W-pl-pr)/14;
  var g='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+(H-pb)+'" y2="'+(H-pb)+'" stroke="var(--line)" stroke-width="1.5"/>'+
    '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+pt+'" y2="'+pt+'" stroke="var(--line)" stroke-dasharray="3 5"/>'+
    '<text x="'+(pl-6)+'" y="'+(pt+4)+'" text-anchor="end" font-size="12" fill="var(--ink-2)">'+max+'</text>'+
    '<text x="'+(pl-6)+'" y="'+(H-pb+4)+'" text-anchor="end" font-size="12" fill="var(--ink-2)">0</text>';
  days.forEach(function(d,i){
    var h=(H-pb-pt)*d.n/max,x=pl+i*bw+bw*.18,y=H-pb-h;
    if(d.n)g+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="var(--accent)"/>';
    if(i%2===1||i===13)g+='<text x="'+(pl+i*bw+bw/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="12" fill="var(--ink-2)">'+d.l+'</text>';
  });
  return '<svg viewBox="0 0 '+W+' '+H+'" style="direction:ltr" role="img" aria-label="عدد المشاركات في آخر 14 يومًا" font-family="IBM Plex Sans Arabic,sans-serif">'+g+'</svg>';
}
function kpiHTML(st){
  return '<div class="kpis"><div class="kpi"><div class="k">عدد الزوار</div><div class="v">'+st.visitors+'</div><div class="s">زوّار فريدون لرابط المدرسة</div></div>'+
    '<div class="kpi"><div class="k">المشاركون</div><div class="v">'+st.participants+'</div><div class="s">أشخاص أصدروا شهادة</div></div>'+
    '<div class="kpi"><div class="k">المشاركات</div><div class="v">'+st.participations+'</div><div class="s">رسائل مكتوبة</div></div>'+
    '<div class="kpi hi"><div class="k">نسبة التفعيل</div><div class="v">'+st.act+'%</div><div class="s">'+esc(st.basis)+'</div><div class="meter"><i style="width:'+st.act+'%"></i></div></div></div>';
}
function roleBars(subs){
  var cnt={};subs.forEach(function(s){cnt[s.role]=(cnt[s.role]||0)+1});
  var max=Math.max(1,Math.max.apply(null,ROLES.map(function(r){return cnt[r.id]||0})));
  var h=ROLES.map(function(r){var n=cnt[r.id]||0;return '<div class="bar"><span>'+r.label+'</span><div class="tr"><i style="width:'+(n/max*100)+'%"></i></div><b>'+n+'</b></div>'}).join('');
  var hero=subs.filter(function(s){return s.to==='hero'}).length,fam=subs.filter(function(s){return s.to==='family'}).length;
  h+='<div style="border-top:1px dashed var(--line);margin-top:12px;padding-top:10px">'+
    '<div class="bar"><span>إلى الأبطال</span><div class="tr"><i style="width:'+(subs.length?hero/subs.length*100:0)+'%"></i></div><b>'+hero+'</b></div>'+
    '<div class="bar"><span>إلى الأسر</span><div class="tr"><i style="width:'+(subs.length?fam/subs.length*100:0)+'%"></i></div><b>'+fam+'</b></div></div>';
  return h;
}
function roleLabel(id){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===id)return ROLES[i].label;return ''}
function listHTML(subs,q){
  var l=subs.slice().sort(function(a,b){return b.createdAt-a.createdAt});
  if(q){var nq=normName(q);l=l.filter(function(s){return normName(s.name).indexOf(nq)>=0})}
  if(!l.length)return '<div class="empty">'+(subs.length?'لا توجد نتائج مطابقة.':'لا توجد مشاركات بعد. شارك رابط المدرسة مع الطلاب لتظهر هنا.')+'</div>';
  var A=S.admin;
  return l.slice(0,80).map(function(s){
    if(A.editId===s.id){
      var labs=['التحية','الشكر','الدعاء','الختام'];
      return '<div class="subm" style="padding:14px 4px"><label class="lab" for="e-name">الاسم</label><input class="inp" id="e-name" maxlength="40" value="'+esc(s.name)+'">'+
        labs.map(function(t,i){return '<label class="lab" for="e-p'+i+'" style="margin-top:10px">'+t+'</label><textarea class="inp" id="e-p'+i+'" maxlength="500">'+esc((s.parts||[])[i]||'')+'</textarea>'}).join('')+
        '<p class="err" id="e-err" aria-live="polite"></p><div class="actions" style="margin-top:4px"><button class="btn btn-p btn-s" data-act="sub-save" data-v="'+esc(s.id)+'">حفظ التعديل</button><button class="btn btn-s" data-act="sub-cancel">إلغاء</button></div></div>';
    }
    var dt=new Date(s.createdAt).toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'short'});
    return '<details class="subm"><summary><span class="nm">'+esc(s.name)+'</span><span class="x">'+esc(roleLabel(s.role))+' · '+esc(s.detail||'')+'</span><span class="x">'+(s.to==='family'?'إلى أسرة البطل':'إلى بطل الوطن')+'</span><span>'+dt+'</span></summary><div class="msg">'+
      esc(((s.to==='family'?'إلى أسرة البطل..':'إلى بطل الوطن..')+' '+(s.parts||[]).join(' ')+' — '+(s.sign||'')))+'</div>'+
      '<div class="actions" style="margin:0 6px 14px"><button class="btn btn-s" data-act="sub-edit" data-v="'+esc(s.id)+'">تعديل</button><button class="btn btn-s btn-d" data-act="sub-del" data-v="'+esc(s.id)+'">'+(A.confirmSub===s.id?'تأكيد الحذف':'حذف')+'</button></div></details>';
  }).join('')+(l.length>80?'<div class="empty">تُعرض أحدث 80 مشاركة.</div>':'');
}
function refreshList(){var l=$('#subList');if(l)l.innerHTML=listHTML(S.admin._subs||[],S.admin.q)}
async function saveSubEdit(id){
  var s=(S.admin._subs||[]).filter(function(x){return x.id===id})[0];if(!s)return;
  var er=$('#e-err'),nm=cleanName($('#e-name').value||'');
  var parts=[0,1,2,3].map(function(i){return ($('#e-p'+i).value||'').trim()});
  if(!nameOk(nm)){er.textContent='اكتب الاسم بالحروف العربية، اسمان على الأقل.';return}
  if(parts.some(function(p){return !p||p.length>500})){er.textContent='كل قسم من الرسالة مطلوب (حتى 500 حرف).';return}
  var sign=String(s.sign||'').replace(/: [^—]*—/,': '+nm.split(' ')[0]+' —');
  try{await API.updateSub(S.admin.code,!!S.admin.viaOwner,id,nm,parts,sign);S.admin.editId=null;paintAdmin()}
  catch(e){if(e.status===401){API.clearLocal();S.admin.mode='login';S.admin.err='انتهت الجلسة، سجّل الدخول من جديد.';return paintAdmin()}er.textContent=(e.data&&e.data.message)||'تعذّر الحفظ.'}
}
function loginHTML(owner){
  return '<div class="wrap"><div class="login"><section class="sheet"><h1 style="font-family:var(--f-disp);font-size:28px">لوحة متابعة المدرسة</h1><p class="hint" style="margin-bottom:18px">أدخل اسم المستخدم وكلمة السر المرسلة إلى إدارة المدرسة.</p>'+
    '<label class="lab" for="a-user">اسم المستخدم</label><input id="a-user" class="inp mono" autocomplete="username" autocapitalize="off" spellcheck="false">'+
    '<label class="lab" for="a-pass" style="margin-top:12px">كلمة السر</label><input id="a-pass" class="inp mono" type="password" autocomplete="current-password">'+
    '<p class="err" id="a-err" aria-live="polite">'+esc(S.admin.err)+'</p>'+
    '<div class="actions" style="margin-top:6px"><button class="btn btn-p" data-act="login">دخول</button></div>'+
    (owner?'<div class="actions"><button class="btn" data-act="owner-open">دخول إدارة المبادرة</button></div>':'')+
    '</section></div></div>';
}
async function paintAdmin(){
  var A=S.admin,app=$('#app');
  if(A.mode==='login'){
    app.innerHTML='<div class="wrap dash"><div class="skel"></div></div>';
    var me=await API.me();
    if(me.role==='owner'){S.admin.mode='owner';return paintAdmin()}
    if(me.role==='school'){S.admin.mode='school';S.admin.code=me.code;return paintAdmin()}
    app.innerHTML=loginHTML(false);
    return;
  }
  app.innerHTML='<div class="wrap dash"><div class="skel"></div></div>';
  if(A.mode==='school')return paintSchoolDash();
  if(A.mode==='owner')return paintOwner();
}
async function paintSchoolDash(){
  var A=S.admin,app=$('#app');
  var school,subs,visits,base;
  try{var d=await API.schoolDash(A.code,!!A.viaOwner);school=d.school;subs=d.subs;visits=d.visits;base=await API.getBase()}
  catch(e){API.clearLocal();A.mode='login';A.err=(e.status===401||e.status===403)?'انتهت الجلسة، سجّل الدخول من جديد.':'تعذّر تحميل البيانات.';return paintAdmin()}
  var st=computeStats(school,subs,visits);
  var link=fullLink(base,A.code);
  app.innerHTML='<div class="wrap dash"><div class="dh"><div><p class="hint" style="margin:0">لوحة متابعة المدرسة</p><h1>'+esc(school.name)+'</h1></div>'+
    '<div class="actions" style="margin:0"><button class="btn btn-s" data-act="refresh">تحديث</button><button class="btn btn-s" data-act="logout">خروج</button>'+(A.viaOwner?'<button class="btn btn-s" data-act="owner-open">العودة للإدارة</button>':'')+'</div></div>'+
    kpiHTML(st)+
    '<div class="cols"><section class="panel"><h2>المشاركات في آخر 14 يومًا</h2>'+dayBars(subs)+'</section><section class="panel"><h2>من شارك</h2>'+roleBars(subs)+'</section></div>'+
    '<section class="panel" style="margin-top:14px"><h2>رابط المشاركة لهذه المدرسة</h2><div class="srow"><input class="inp mono" readonly value="'+esc(link)+'" id="l-link" aria-label="رابط المدرسة"><button class="btn" data-act="copy-link" data-v="'+esc(link)+'">نسخ الرابط</button></div>'+
    (base?'':'<p class="hint">يكتمل الرابط عندما تضيف إدارة المبادرة رابط الموقع الأساسي.</p>')+'</section>'+
    '<section class="panel list" style="margin-top:14px"><h2>سجل المشاركات</h2><div class="srow" style="margin-bottom:8px"><input class="inp" id="s-q" placeholder="ابحث بالاسم" value="'+esc(A.q)+'" data-in="sq" aria-label="بحث"></div><div id="subList">'+listHTML(subs,A.q)+'</div></section></div>';
  A._subs=subs;A._visits=visits;
}
async function paintOwner(){
  var A=S.admin,app=$('#app');
  var ov;
  try{ov=await API.overview()}catch(e){API.clearLocal();A.mode='login';A.err='انتهت الجلسة، سجّل الدخول من جديد.';return paintAdmin()}
  var schools=ov.schools,base=await API.getBase();
  var stats=schools.map(function(s){return [s.subs,s.visits]});
  var rows=schools.map(function(s,i){
    var st=computeStats(s,stats[i][0],stats[i][1]),link=fullLink(base,s.code);
    return '<div class="owner-row"><div><h3>'+esc(s.name)+'</h3><div class="mini"><span>الزوار <b>'+st.visitors+'</b></span><span>المشاركون <b>'+st.participants+'</b></span><span>المشاركات <b>'+st.participations+'</b></span><span>التفعيل <b>'+st.act+'%</b></span></div>'+
      '<p class="hint mono" style="margin-top:6px">'+esc(link)+'</p></div>'+
      '<div class="row-actions"><button class="btn btn-s" data-act="o-open" data-v="'+esc(s.code)+'">فتح اللوحة</button><button class="btn btn-s" data-act="o-link" data-v="'+esc(s.code)+'">نسخ الرابط</button><button class="btn btn-s" data-act="o-reset" data-v="'+esc(s.code)+'">كلمة سر جديدة</button><button class="btn btn-s btn-d" data-act="o-del" data-v="'+esc(s.code)+'">'+(A.confirmDel===s.code?'تأكيد الحذف':'حذف')+'</button></div></div>';
  }).join('');
  var cred=A.newCred?'<section class="panel" style="margin-bottom:14px"><h2>بيانات دخول '+esc(A.newCred.name)+' (تظهر مرة واحدة)</h2><div class="cred">'+esc(A.newCred.text)+'</div><div class="actions"><button class="btn btn-p btn-s" data-act="copy-cred">نسخ الرسالة</button><button class="btn btn-s" data-act="dismiss-cred">إخفاء</button></div></section>':'';
  app.innerHTML='<div class="wrap dash"><div class="dh"><div><p class="hint" style="margin:0">إدارة المبادرة</p><h1>مدارس يامال العز</h1></div><div class="actions" style="margin:0"><button class="btn btn-s" data-act="refresh">تحديث</button><button class="btn btn-s" data-act="logout">خروج</button></div></div>'+
    cred+
    '<section class="panel"><h2>رابط الموقع الأساسي</h2><div class="srow"><input class="inp mono" id="o-base" placeholder="https://…" value="'+esc(base)+'" aria-label="رابط الموقع"><button class="btn" data-act="save-base">حفظ</button></div><p class="hint">الصق رابط الموقع كما يفتحه الطلاب، لتُبنى منه روابط المدارس.</p></section>'+
    '<section class="panel" style="margin-top:14px"><h2>إضافة مدرسة</h2><div class="fields"><div><label class="lab" for="o-name">اسم المدرسة</label><input id="o-name" class="inp" maxlength="60" placeholder="مثال: ابتدائية أبي تمام"></div>'+
    '<div><label class="lab" for="o-count">عدد الطلاب (اختياري)</label><input id="o-count" class="inp" type="number" min="0" inputmode="numeric"></div>'+
    '<div><label class="lab" for="o-user">اسم المستخدم (اختياري)</label><input id="o-user" class="inp mono" autocapitalize="off" spellcheck="false"></div>'+
    '<div><label class="lab" for="o-pass">كلمة السر (اختياري)</label><input id="o-pass" class="inp mono" autocapitalize="off" spellcheck="false"></div></div>'+
    '<p class="err" id="o-err" aria-live="polite"></p><div class="actions" style="margin-top:0"><button class="btn btn-p" data-act="add-school">إنشاء المدرسة</button></div><p class="hint">إذا تركت اسم المستخدم أو كلمة السر فارغين، يُنشآن تلقائيًا.</p></section>'+
    '<section class="panel list" style="margin-top:14px"><h2>المدارس ('+schools.length+')</h2>'+(rows||'<div class="empty">لم تُضف مدارس بعد.</div>')+'</section></div>';
  A._schools=schools;A._base=base;
}
function credText(s,base,pass){
  return 'السلام عليكم ورحمة الله،\nمبادرة «يامال العز» — '+s.name+'\nرابط المشاركة للطلاب والمنسوبين:\n'+fullLink(base,s.code)+'\nرابط لوحة المتابعة:\n'+fullLink(base,'','admin')+'\nاسم المستخدم: '+s.user+'\nكلمة السر: '+pass;
}
async function doLogin(){
  var u=($('#a-user').value||'').trim().toLowerCase(),p=$('#a-pass').value||'';
  if(!u||!p){S.admin.err='أدخل اسم المستخدم وكلمة السر.';return paintAdmin()}
  try{
    var me=await API.login(u,p);
    S.admin=me.role==='owner'?{mode:'owner',code:null,q:'',err:''}:{mode:'school',code:me.code,q:'',err:''};
  }catch(e){
    S.admin.err=e.status===429?'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.':'اسم المستخدم أو كلمة السر غير صحيحة.';
    return paintAdmin();
  }
  paintAdmin();
}
async function addSchool(){
  var name=($('#o-name').value||'').trim(),cnt=parseInt($('#o-count').value,10)||0,u=($('#o-user').value||'').trim().toLowerCase(),p=($('#o-pass').value||'').trim();
  var er=$('#o-err');
  if(!name){er.textContent='اكتب اسم المدرسة.';return}
  try{
    var r=await API.createSchool({name:name,studentCount:cnt,user:u,pass:p});
    var base=await API.getBase();
    S.admin.newCred={name:name,text:credText(r.school,base,r.pass)};
  }catch(e){
    if(e.status===401){S.admin.mode='login';S.admin.err='انتهت الجلسة، سجّل الدخول من جديد.';return paintAdmin()}
    er.textContent=(e.data&&e.data.message)||'تعذّر الحفظ.';return;
  }
  paintAdmin();
}
async function resetPass(code){
  try{
    var r=await API.resetPass(code);
    var base=await API.getBase();
    S.admin.newCred={name:r.school.name,text:credText(r.school,base,r.pass)};paintAdmin();
  }catch(e){toast('تعذّر الحفظ')}
}

/* ---------- router / render ---------- */
function paintWizard(){
  paintTop();$('#app').innerHTML=wizardHTML();paintFoot();paintSchool();
}
function paintSchool(){
  var sc=schoolOf();
  $$('[data-school]').forEach(function(e){e.textContent=sc.name});
  $$('[data-chip]').forEach(function(e){e.hidden=!sc.name});
  $$('[data-schoolhint]').forEach(function(e){e.hidden=!!sc.name});
}
function paint(){
  if(S.view==='admin'){paintTop();paintFoot();paintAdmin()}
  else paintWizard();
}
function setStep(n){S.step=n;paint();try{window.scrollTo(0,0)}catch(e){}}
async function route(){
  var h=(location.hash||'').replace('#','');
  if(h==='admin'){S.view='admin';if(S.admin.mode==='login')S.admin.err='';paint();return}
  S.view='wizard';
  var code=h.indexOf('s-')===0?h.slice(2):null;
  if(code!==S.schoolCode||!S.schoolList){
    S.schoolCode=code;S.school=null;
    if(!code){API.listSchools().then(function(l){S.schoolList=l.map(function(s){return {code:s.code,name:s.name}});if(S.step===1&&!document.activeElement.matches('input,select,textarea'))paint()})}
    paint();
    var key=code||'general';
    if(code){
      API.getSchool(code).then(function(s){S.school=s?{code:code,name:s.name}:{code:code,name:'',unknown:true};paintSchool()});
    }
    API.visit(key);
  }else paint();
}
function goHash(h){try{location.hash=h}catch(e){}route()}

/* ---------- events ---------- */
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-act]');if(!el)return;
  var a=el.getAttribute('data-act'),v=el.getAttribute('data-v');
  switch(a){
    case 'home':if(S.view==='admin'){goHash(S.schoolCode?'s-'+S.schoolCode:'')}else if(S.step===0){try{window.scrollTo(0,0)}catch(e){}}else setStep(0);break;
    case 'start':setStep(1);break;
    case 'goto':setStep(parseInt(v,10));break;
    case 'role':S.role=v;S.grade=S.grade;paintWizard();break;
    case 'to2':if(step1Valid())setStep(2);break;
    case 'target':if(S.target!==v){S.target=v;S.pick={};S.custom={};S.mode={}}S.tab='greet';setStep(3);break;
    case 'tab':S.tab=v;paintWizard();break;
    case 'pick':{
      var k=S.tab,i=parseInt(el.getAttribute('data-i'),10),was=!!sectionText(k);
      S.pick[k]=i;S.mode[k]='ready';paintWizard();
      var idx=SECS.map(function(s){return s[0]}).indexOf(k);
      if(!was&&idx<3){setTimeout(function(){if(S.step===3&&S.tab===k){S.tab=SECS[idx+1][0];paintWizard()}},260)}
      break}
    case 'own':{var k2=S.tab;S.mode[k2]=S.mode[k2]==='own'?'ready':'own';paintWizard();if(S.mode[k2]==='own'){var t=$('#f-own');if(t)t.focus()}break}
    case 'random':SECS.forEach(function(s){S.mode[s[0]]='ready';S.pick[s[0]]=Math.floor(Math.random()*PHRASES[S.target][s[0]].length)});paintWizard();break;
    case 'to4':if(complete())setStep(4);break;
    case 'issue':issue();break;
    case 'save':saveImg(v);break;
    case 'copytext':copy(addrLine()+'\n'+parts().join('\n')+'\n'+signLine()+'\n#يامال_العز');break;
    case 'copytag':copy('#يامال_العز');break;
    case 'again':S.target=null;S.pick={};S.custom={};S.mode={};S.issued=null;S.imgs=null;S.canv=null;setStep(2);break;
    case 'go-admin':goHash('admin');try{window.scrollTo(0,0)}catch(e){}break;
    case 'leave-admin':S.admin={mode:'login',code:null,q:'',err:'',newCred:null};goHash(S.schoolCode?'s-'+S.schoolCode:'');break;
    case 'login':doLogin();break;
    case 'logout':API.logout().then(function(){S.admin={mode:'login',code:null,q:'',err:'',newCred:null};paint()});break;
    case 'refresh':paintAdmin();break;
    case 'owner-open':S.admin.mode='owner';S.admin.viaOwner=true;paintAdmin();break;
    case 'copy-link':copy(v);break;
    case 'o-open':S.admin.mode='school';S.admin.code=v;S.admin.viaOwner=true;paintAdmin();break;
    case 'o-link':API.getBase().then(function(b){copy(fullLink(b,v))});break;
    case 'o-reset':resetPass(v);break;
    case 'o-del':
      if(S.admin.confirmDel===v){S.admin.confirmDel=null;API.deleteSchool(v).then(paintAdmin).catch(function(){toast('تعذّر الحذف')})}
      else{S.admin.confirmDel=v;paintAdmin();setTimeout(function(){if(S.admin.confirmDel===v){S.admin.confirmDel=null;if(S.admin.mode==='owner')paintAdmin()}},4000)}
      break;
    case 'save-base':{var u=($('#o-base').value||'').trim();if(u&&u.indexOf('https://')!==0){toast('الرابط يبدأ بـ https://');break}API.setBase(u).then(function(){toast('تم حفظ الرابط');paintAdmin()}).catch(function(){toast('تعذّر الحفظ')});break}
    case 'add-school':addSchool();break;
    case 'sub-edit':S.admin.editId=v;S.admin.confirmSub=null;refreshList();break;
    case 'sub-cancel':S.admin.editId=null;refreshList();break;
    case 'sub-save':saveSubEdit(v);break;
    case 'sub-del':
      if(S.admin.confirmSub===v){S.admin.confirmSub=null;API.deleteSub(S.admin.code,!!S.admin.viaOwner,v).then(paintAdmin).catch(function(){toast('تعذّر الحذف')})}
      else{S.admin.confirmSub=v;refreshList();setTimeout(function(){if(S.admin.confirmSub===v){S.admin.confirmSub=null;refreshList()}},4000)}
      break;
    case 'copy-cred':copy(S.admin.newCred.text);break;
    case 'dismiss-cred':S.admin.newCred=null;paintAdmin();break;
  }
});
document.addEventListener('input',function(ev){
  var el=ev.target,k=el.getAttribute&&el.getAttribute('data-in');if(!k)return;
  if(k==='name'){
    S.name=el.value;var e=$('#e-name'),ok=nameOk(S.name);
    if(e)e.textContent=(!S.name.trim()||ok)?'':'اكتب الاسم بالحروف العربية، اسمان على الأقل.';
    var n=$('#next1');if(n)n.disabled=!step1Valid();
  }else if(k==='subject'){S.subject=el.value}
  else if(k==='own'){
    S.custom[S.tab]=el.value;var p=$('#prev');if(p)p.innerHTML=letterPaper();
    var n3=$('#next3');if(n3)n3.disabled=!complete();
  }else if(k==='sq'){
    S.admin.q=el.value;var l=$('#subList');if(l)l.innerHTML=listHTML(S.admin._subs||[],S.admin.q);
  }
});
document.addEventListener('change',function(ev){
  var el=ev.target,k=el.getAttribute&&el.getAttribute('data-in');if(!k)return;
  if(k==='stage'){S.stage=el.value;S.grade='';var b=$('#classBlock');if(b)b.innerHTML=classBlock();var n=$('#next1');if(n)n.disabled=!step1Valid()}
  else if(k==='grade'){S.grade=el.value;var n2=$('#next1');if(n2)n2.disabled=!step1Valid()}
  else if(k==='school'){S.pickedSchool=el.value}
});
document.addEventListener('keydown',function(ev){
  if(ev.key==='Enter'&&ev.target&&(ev.target.id==='a-user'||ev.target.id==='a-pass')){ev.preventDefault();doLogin()}
});
window.addEventListener('hashchange',route);
setInterval(function(){
  if(document.hidden||S.view!=='admin'||S.admin.mode!=='school'||S.admin.editId)return;
  var ae=document.activeElement;if(ae&&ae.matches&&ae.matches('input,textarea,select'))return;
  if(document.querySelector('details.subm[open]'))return;
  API.schoolDash(S.admin.code,!!S.admin.viaOwner).then(function(d){
    if(S.admin.mode!=='school')return;
    if(d.subs.length!==(S.admin._subs||[]).length||d.visits!==S.admin._visits)paintSchoolDash();
  }).catch(function(){});
},15000);

async function saveImg(which){
  var c=S.canv&&S.canv[which];if(!c)return;
  var fname=which==='cert'?'yamal-alaz-certificate.png':'yamal-alaz-letter.png';
  try{
    var b=await toBlob(c),url=URL.createObjectURL(b);
    var a=document.createElement('a');a.href=url;a.download=fname;a.style.display='none';
    document.body.appendChild(a);a.click();document.body.removeChild(a);
    setTimeout(function(){URL.revokeObjectURL(url)},10000);
    toast('تم الحفظ');
  }catch(e){toast('تعذّر الحفظ، اضغط مطوّلًا على الصورة')}
}

if(!CONFIGURED){
  document.addEventListener('DOMContentLoaded',function(){});
  var nb=document.createElement('div');nb.className='note warn';nb.style.cssText='margin:12px auto;max-width:1040px';
  nb.textContent='لم يتم ربط قاعدة البيانات بعد. افتح ملف config.js وضع رابط Supabase والمفتاح.';
  document.body.insertBefore(nb,document.body.firstChild);
}
route();
})();
