/* AironTech careers: each Apply button opens that role's application form.
   GOOGLE_FORMS: paste a Google Form link between the quotes and that role's
   Apply button opens the Google Form instead. */
const GOOGLE_FORMS={cofounder:'',plasma:'',power:'',mechanical:'',simulation:''};
const SEND_TO='https://formspree.io/f/xwpqdpwj'; // same address as the contact form

const ROLES={
 cofounder:{"title":"Co-founder","questions":[["checks","Which part of the company would you lead?",["Propulsion and engineering","Electronics and software","Business, sales and partnerships","Funding and finance","Operations and manufacturing"]],["long","What have you built, led or started from nothing? What was your own part, and how did it end?"],["long","Describe the hardest technical or business problem you have solved. How did you approach it?"],["long","Who would you approach first as a customer for a satellite engine, and why would they buy it?"],["long","How would you fund a space hardware company in India through its first two years?"],["long","What would you do in your first 90 days at AironTech?"],["text","How many hours a week can you commit, and from when?"]]},
 plasma:{"title":"Propulsion Engineer","questions":[["choice","At constant input power and efficiency, what happens to thrust when specific impulse is doubled?",["It doubles","It halves","It stays the same","It becomes four times larger"]],["choice","What does the Debye length describe?",["The distance over which a plasma screens out electric fields","The average distance between collisions","The radius of an electron orbit in a magnetic field","The length of the visible plume"]],["long","A thruster produces 20 mN at a specific impulse of 1,300 s from 400 W of input power. Calculate the propellant mass flow rate and the thrust efficiency."],["long","Explain how a diverging magnetic field can turn electron thermal energy into directed ion motion. What makes the plasma detach from the field?"],["long","What limits the life of a cathode in a plasma thruster, and how would you reduce the erosion?"],["long","How would you measure electron temperature and plasma density in a plume? Name the main sources of error."]]},
 power:{"title":"Electrical and Power Electronics Engineer","questions":[["choice","An electric arc often has a falling voltage as current rises. Which supply behaviour keeps it stable?",["Constant voltage with very low output impedance","Controlled current","Unregulated AC","Any supply with enough power"]],["choice","What is the main purpose of a flyback diode across a coil?",["To increase the coil current","To give the coil current a path when the switch turns off","To measure the current","To convert AC to DC"]],["long","You need 400 W for a thruster from a 28 V satellite bus. Which converter topology would you choose and why? Estimate the bus current at 90% efficiency."],["long","A coil has an inductance of 5 mH and carries 8 A. Calculate the stored energy, and explain how you would switch it off safely."],["long","How would you design an ignition circuit that starts an arc with a high-voltage pulse and then hands over to a low-voltage, high-current supply?"],["long","How would you stop arc noise from upsetting a nearby microcontroller and its sensors?"]]},
 mechanical:{"title":"Mechanical Engineer","questions":[["choice","In high vacuum, how does a hot part with no solid contact mainly lose heat?",["Convection","Radiation","Evaporation","It cannot lose heat"]],["choice","Which material property matters most for low contamination inside a vacuum chamber?",["Low outgassing","High density","High electrical conductivity","Bright colour"]],["long","A 100 mm long molybdenum part heats from 20 °C to 1,000 °C. Taking thermal expansion as 5.5 × 10⁻⁶ per °C, calculate the growth and explain how you would mount the part."],["long","Describe a test stand that can measure a thrust of about 20 mN in a vacuum chamber. How would you calibrate it?"],["long","A chamber stops at 10⁻³ mbar when it should reach 10⁻⁵ mbar. What steps would you take to find the cause?"],["long","How would you seal and electrically insulate a joint between a metal and a ceramic that heats and cools many times?"]]},
 simulation:{"title":"Simulation Engineer","questions":[["choice","What does a mesh independence study show?",["That the model matches experiment","That the result no longer changes much as the mesh gets finer","That the solver runs quickly","That the geometry is correct"]],["choice","When does the usual continuum flow model stop being reliable?",["When the Knudsen number is no longer small","When the flow is steady","When the Mach number is below 0.3","When the gas is heated"]],["long","Which physics would you couple to model an electric arc heating a gas inside a small nozzle? Which effects would you leave out first, and why?"],["long","Your magnetic field model of a coil disagrees with a gaussmeter reading by 20%. How would you find out which one is wrong?"],["long","A coupled simulation will not converge. Describe the steps you would take, in order."],["long","Describe one simulation you built yourself: the tool, the boundary conditions, and how you checked that the result was right."]]}};

{
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const field=(label,input,hint)=>{const l=el('label',{},label);if(hint)l.append(el('small',{textContent:hint}));l.append(input);return l};
const text=(name,label,type='text',more={},hint)=>field(label,el('input',{name,type,required:true,...more}),hint);
const pick=(name,label,options,type='radio')=>{const f=el('fieldset',{},el('legend',{textContent:label}));
  for(const o of options)f.append(el('label',{className:'opt'},el('input',{type,name,value:o,required:type==='radio'}),o));
  if(type==='checkbox'){const all=[...f.querySelectorAll('input')],check=()=>all[0].setCustomValidity(all.some(b=>b.checked)?'':'Choose at least one.');all.forEach(b=>b.addEventListener('change',check));check()}
  return f};

function openForm(key){
  const role=ROLES[key],form=el('form',{action:SEND_TO,method:'POST'});
  form.append(el('h3',{textContent:'Your details'}),
    text('Full name','Full name','text',{autocomplete:'name'}),
    text('email','Email','email',{autocomplete:'email'}),
    text('Phone number','Phone number','tel',{autocomplete:'tel',pattern:'[+]?[0-9 \\-]{8,18}',title:'Digits, spaces, + or - only'},'With country code, for example +91'),
    text('Date of birth','Date of birth','date',{autocomplete:'bday',min:'1930-01-01',max:new Date().toISOString().slice(0,10)}),
    pick('Highest qualification','Highest qualification',['Diploma',"Bachelor's degree","Master's degree",'PhD','Currently studying','Other']),
    text('Degree, college and year','Degree subject, college and year of completion'));
  form.append(text('Years of experience','Years of relevant experience'));
  form.append(text('CV or profile link','Link to your CV, LinkedIn or portfolio'),
    el('h3',{textContent:key==='cofounder'?'Co-founder questions':'Technical questions'}));
  for(const [type,q,options] of role.questions)form.append(
    type==='choice'?pick(q,q,options):type==='checks'?pick(q,q,options,'checkbox'):type==='text'?text(q,q):field(q,el('textarea',{name:q,required:true})));
  form.append(field('Why do you want to join AironTech?',el('textarea',{name:'Why AironTech?',required:true})),
    el('input',{type:'hidden',name:'Role',value:role.title}),
    el('input',{type:'hidden',name:'_subject',value:'Job application: '+role.title}),
    el('input',{type:'hidden',name:'_next',value:'https://airontech.co/thankyou.html'}),
    el('p',{className:'fine',textContent:'We use your details only to review your application. Please do not include confidential information from an employer.'}),
    el('button',{type:'submit',className:'btn',textContent:'Send application'}));
  const close=el('button',{type:'button',className:'close',textContent:'Close'}),
    box=el('dialog',{id:'apply'},el('div',{className:'head'},el('h2',{id:'applyTitle',textContent:role.title}),close),form);
  box.setAttribute('aria-labelledby','applyTitle');
  let dirty=false;form.addEventListener('input',()=>{dirty=true});
  const leave=()=>{if(dirty&&close.textContent==='Close'){close.textContent='Discard and close';return}box.close();done()};
  const done=()=>{box.remove();document.documentElement.style.overflow=''};
  close.onclick=leave;box.addEventListener('cancel',e=>{e.preventDefault();leave()});
  box.addEventListener('close',done);
  document.body.append(box);document.documentElement.style.overflow='hidden';box.showModal();
}

document.querySelectorAll('#careers [data-role]').forEach(a=>{const key=a.dataset.role,link=GOOGLE_FORMS[key];
  if(link){a.href=link;a.target='_blank';a.rel='noopener'}
  else{a.setAttribute('role','button');a.addEventListener('click',e=>{e.preventDefault();openForm(key)});
    a.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();openForm(key)}})}});
}
