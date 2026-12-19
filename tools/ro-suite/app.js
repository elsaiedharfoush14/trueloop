/* TrueLoop RO Design Suite — page logic: home, 10 tools, state in localStorage, AR/EN. Calculations live in engine.js (ROE). */
(function () {
'use strict';
var VER = '2026.12.19.1', E = window.ROE, KEY = 'tl_rosuite_v1', WA = 'https://wa.me/966560861304?text=';

/* ---------------- text ---------------- */
var D = {
ar: {
  short: 'تصميم RO', title2: 'RO Design Suite', foot: 'كل الحسابات في المتصفح، من غير نت',
  eyebrow: 'تحلية RO ومعالجة صرف', heroH: 'صمّم وراجع محطة RO في دقايق',
  heroP: 'احسب الـ recovery وصفّ الـ array بحدود FilmTec، اعرف الـ LSI في الـ concentrate ومحتاج antiscalant ولا لأ، واعمل اختبار SDI خطوة بخطوة، والجرعات وموديولات الـ MBR — كله في مكان واحد، عربي وإنجليزي، ويشتغل من غير نت.',
  heroA: 'افتح حساب الـ RO array', heroB: 'كلّم مهندس', facts: 'مجاني · من غير تسجيل · موبايل وكمبيوتر · عربي / English',
  toolsH: 'الأدوات الهندسية', toolsP: 'كل أداة مكتوب عليها بتجاوب على إيه، عشان تعرف تبدأ منين.', open: 'افتح ←',
  moreH: 'كمان في TrueLoop', normT: 'Normalization للمحطة (ASTM D4516)', normP: 'سجّل القراءات اليومية لكل train، طبّع الـ flow والـ salt passage والـ ΔP، واعرف إمتى الـ CIP.',
  reT: 'Reverse engineering لقطع الـ RO', reP: 'قيس القطعة القديمة، قارنها بالمطلوبة 2D و3D، وطلّع رسمة PDF بالمقاسات للمخرطة.',
  howH: 'بيشتغل إزاي', h1T: 'صمّم', h1P: 'دخّل التحليل والتصرف المطلوب، والأداة بتحسب الـ array وتراجعها على حدود المصنّع.',
  h2T: 'شغّل', h2P: 'المشغّل بيسجل القراءات اليومية من الموبايل في الموقع، حتى من غير نت.',
  h3T: 'حسّن', h3P: 'الـ trends المطبّعة بتبين الـ fouling والـ scaling بدري، فالـ CIP يبقى مخطط مش طوارئ.',
  back2: 'كل الأدوات', erase: 'مسح البيانات', eraseQ: 'اضغط تاني للمسح', how: 'الحساب بيتعمل إزاي؟',
  lgFixed: 'إنت دخلته', lgCalc: 'محسوب', tIn: 'مدخل', tCalc: 'محسوب',
  catPlant: 'محطة RO', catRO: 'RO', catChem: 'كيمياء', catPre: 'Pretreatment', catWW: 'صرف صحي', catCivil: 'مدني', catGen: 'عام',
  t_plant: 'محطة RO بالـ 3D', d_plant: 'محطة RO صغيرة كاملة. دوس على أي معدة تعرف بتعمل إيه وتفتح حسابها.',
  t_recovery: 'Recovery', d_recovery: 'الـ recovery من التصرفات أو من الـ TDS، وتقسيم الـ permeate والـ concentrate.',
  t_deploy: 'RO array', d_deploy: 'عدد الـ elements والـ vessels والـ array لتصرف permeate مطلوب، مع مراجعة حدود FilmTec وskid بالـ 3D.',
  t_vessel: 'Pressure vessels', d_vessel: 'عدد الـ vessels وتوزيعها على الـ stages.',
  t_lsi: 'LSI والـ scaling', d_lsi: 'Langelier index للـ feed والـ concentrate، ومحتاج antiscalant ولا acid.',
  t_sdi: 'اختبار SDI', d_sdi: 'Silt density index من أزمنة الفلتر، مع اختبار بخطوات وتايمر.',
  t_dosing: 'جرعات الكيماويات', d_dosing: 'الجرعة بالـ L/d والـ L/h وset point الطلمبة لأي كيماوي، أكتر من نقطة حقن.',
  t_mbr: 'MBR', d_mbr: 'عدد موديولات الـ MBR والمساحة والـ flux.',
  t_tank: 'حجم التانك', d_tank: 'حجم التانك من المقاسات أو من التصرف وزمن البقاء.',
  t_units: 'محوّل الوحدات', d_units: 'Flow وpressure وconductivity وتركيز وflux وغيرهم، في الاتجاهين.',
  /* recovery */
  rvFlowH: 'من التصرفات', rvFlowP: 'اكتب أي قيمتين من الأربعة والباقي بيتحسب.', rvTdsH: 'من الـ TDS', rvTdsP: 'بيفترض إن الأملاح كلها اترفضت (rejection ≈ 100 %).',
  feed: 'Feed flow', perm: 'Permeate flow', rec: 'Recovery', conc: 'Concentrate flow', cf: 'Concentration factor',
  tdsF: 'TDS الـ feed', tdsC: 'TDS الـ concentrate (reject)', twoOf: 'اكتب قيمتين بس.', badFlows: 'القيم دي مش ممكنة: الـ permeate لازم أقل من الـ feed والـ recovery بين 0 و100 %.',
  badTds: 'TDS الـ concentrate لازم يكون أكبر من الـ feed.',
  /* deploy */
  dpFlowH: 'التصرفات', dpArrH: 'الـ elements والـ array', flux: 'Design flux', area: 'مساحة الـ element', perPV: 'Elements / vessel',
  mode: 'طريقة الحساب', modeFlux: 'من الـ flux (احسب عدد الـ vessels)', modeFix: 'عدد vessels ثابت (احسب الـ flux)', vesselsIn: 'عدد الـ vessels',
  guideH: 'حدود DuPont FilmTec لعناصر 8 بوصة', feedType: 'نوع المياه / الـ pretreatment', stages: 'عدد الـ stages', last: 'Vessels آخر stage', lastPh: 'تلقائي',
  grade: 'درجة الـ element', press: 'ضغط الـ feed', optional: 'اختياري',
  ft_ro_permeate: 'RO permeate (SDI < 1)', ft_well: 'مياه آبار (SDI < 3)', ft_surface_uf: 'مياه سطحية، UF/MF (SDI < 2.5)', ft_surface_adv: 'مياه سطحية، معالجة متقدمة (SDI < 3)',
  ft_surface_conv: 'مياه سطحية، معالجة تقليدية (SDI < 5)', ft_waste_uf: 'صرف، UF (SDI < 2.5)', ft_waste_mf: 'صرف، MBR/MF/UF (SDI < 3)', ft_waste_conv: 'صرف، تقليدي (SDI < 5)',
  ft_sea_uf: 'مياه بحر، UF (SDI < 2.5)', ft_sea_open_mf: 'مياه بحر، سحب مفتوح، أغشية/متقدم (SDI < 3)', ft_sea_open_conv: 'مياه بحر، سحب مفتوح، تقليدي (SDI < 5)',
  kVessels: 'Vessels', kEls: 'Elements', kFlux: 'Flux الفعلي', kArray: 'الـ array', kConcPV: 'Concentrate / vessel (آخر stage)', kFeedPV: 'Feed / vessel (أول stage)', kElRec: 'Recovery الـ element (متوسط)', kArea: 'المساحة الكلية',
  dFlows: 'التصرفات ناقصة أو مش ممكنة: اكتب قيمتين من الـ feed والـ permeate والـ recovery والـ concentrate.',
  dArea: 'اكتب مساحة الـ element وعدد الـ elements في الـ vessel.', dFlux: 'اكتب الـ design flux.', dSplit: '{v} vessels مش كفاية لـ {s} stages.',
  dFluxLow: 'متوسط الـ flux \u2066{j} LMH\u2069 أقل من نطاق التصميم \u2066{a}–{b} LMH\u2069 (محافظ: elements أكتر من اللازم).',
  dFluxHigh: 'متوسط الـ flux \u2066{j} LMH\u2069 أعلى من نطاق التصميم \u2066{a}–{b} LMH\u2069: fouling أسرع، زوّد الـ elements.',
  dFluxOk: 'متوسط الـ flux \u2066{j} LMH\u2069 جوّه نطاق التصميم \u2066{a}–{b} LMH\u2069.',
  dConc: 'الـ concentrate لكل vessel في آخر stage = \u2066{q} m³/h\u2069 (أقل حاجة \u2066{min} m³/h\u2069).',
  dElRec: 'متوسط recovery الـ element ≈ \u2066{e} %\u2069 (أقصى \u2066{max} %\u2069).',
  dPress: 'ضغط الـ feed \u2066{p} bar\u2069 والـ element أقصاه \u2066{max} bar\u2069.',
  dFeedPV: 'الـ feed لكل vessel في أول stage = \u2066{q} m³/h\u2069 (أقصى \u2066{max} m³/h\u2069 حسب جدول FilmTec).',
  dNote: 'دي قيم استرشادية. أكّد الـ array النهائي بـ projection كامل (WAVE مثلاً)، وراجع الـ ΔP ميزيدش عن 3.5 bar لكل vessel.',
  skidH: 'الـ skid بالـ 3D', side: 'Side-port', end: 'End-port', drag: 'اسحب: لف · Scroll: زوم',
  lgFeed: 'Feed', lgPerm: 'Permeate', lgConc: 'Concentrate', lgFilt: 'Filtered feed', lgCip: 'CIP', loading3d: 'بيحمّل الـ 3D…', no3d: 'الجهاز ده مش بيدعم WebGL، الحسابات شغالة عادي.',
  /* vessel */
  pvCount: 'عدد الـ vessels', pvTotal: 'إجمالي الـ elements', pvArr: 'توزيع الـ stages المعتاد', pvSt: '{n} stage', pvNote: 'التوزيع المعتاد بيدّي أول stage أكتر vessels (2:1 لـ 2 stages و4:2:1 لـ 3) عشان سرعة المياه تفضل كويسة في آخر الـ train.',
  /* lsi */
  ph: 'pH', tds: 'TDS', temp: 'الحرارة', ca: 'Calcium', alk: 'Alkalinity', asCaCO3: 'as CaCO₃', asCa: 'as Ca²⁺', asHCO3: 'as HCO₃⁻', recOpt: 'Recovery (للـ concentrate)',
  feedRes: 'الـ feed', concRes: 'الـ concentrate', phs: 'pHs', lsiV: 'LSI', waitIn: 'مستني المدخلات…',
  lsiSevereCorr: 'تآكل شديد جداً', lsiSerious: 'تآكل شديد', lsiSlightCorr: 'تآكل خفيف من غير ترسيب', lsiBalanced: 'متوازن، بس ممكن pitting corrosion', lsiSlightScale: 'ترسيب خفيف وتآكل', lsiScale: 'بيرسّب ومش بيآكل', lsiSevereScale: 'ترسيب شديد',
  needNone: 'الـ LSI في الـ concentrate ≤ 0: مش محتاج antiscalant للـ CaCO₃.', needAnti: 'الـ LSI في الـ concentrate بين 0 و1.8: محتاج antiscalant (راجع برنامج مورّد الـ antiscalant للجرعة).',
  needAcid: 'الـ LSI في الـ concentrate أكبر من 1.8: الـ antiscalant لوحده غالباً مش كفاية، محتاج acid تقلّل الـ pH + antiscalant (راجع المورّد).',
  cfTxt: 'Concentration factor', phC: 'pH الـ concentrate',
  /* sdi */
  sdiGuided: 'اختبار SDI بالخطوات', sdiGuidedP: 'امشي ورا الرسمة. الشاشة هتفضل منوّرة لحد ما الاختبار يخلص.',
  ph1: 'جهّز', ph2: 'زمن أول 500 mL', ph3: 'استنى لحد {t}:00', ph4: 'زمن آخر 500 mL', ph5: 'النتيجة',
  prep1: 'اغسل خط العينة، وركّب فلتر 0.45 µm جديد وبلّه.', prep2: 'طلّع الهوا من الـ filter holder.', prep3: 'اظبط الـ regulator على 30 psi (2.07 bar) وسيبه ثابت طول الاختبار.', prep4: 'حط الـ cylinder 500 mL فاضي تحت المخرج.',
  start: 'افتح البلف وابدأ', got500: 'اتملى 500 mL', reset: 'اختبار جديد', stepT0: 'بيتملى أول 500 mL… دوس لما يوصل للعلامة.',
  stepWait: 'سيب المياه شغالة على نفس الضغط. فاضي الـ cylinder. هنبدأ نقيس تاني عند {t}:00.', stepT15: 'وصلنا {t}:00 — حط الـ cylinder فاضي ودوس لما يتملى 500 mL.',
  testClock: 'زمن الاختبار', sw: 'ساعة الـ 500 mL', manualH: 'أو اكتب الأزمنة', ti: 'Ti — زمن أول 500 mL', tf: 'Tf — زمن آخر 500 mL', min: 'دقيقة', sec: 'ثانية', total: 'زمن الاختبار T',
  sdiRes: 'SDI', plug: 'Plugging %', sdiExc: 'ممتاز (SDI15 أقل من 1، زي بعد UF/MF)', sdiGood: 'كويس (SDI15 أقل من 3، اللي FilmTec بتنصح بيه)', sdiRisk: 'مقبول بس فيه خطر fouling (3 لـ 5): flux محافظ وراجع الـ pretreatment',
  sdiBad: 'مش مقبول (أكبر من 5): الـ pretreatment محتاج تتصلح', sdiPlug: 'الـ plugging \u2066{p} %\u2069 أكبر من \u206675 %\u2069: الـ SDI15 مش صالح، أعِد الاختبار SDI5 أو SDI10', sdiShort: 'SDI{t}: قارنه بحدود الـ SDI{t} مش الـ SDI15',
  sdiOrder: 'Tf لازم يكون أكبر من أو بيساوي Ti.', rigFeed: 'Feed (مدخل الـ RO)', rigValve: 'بلف', rigReg: 'Regulator', rigHolder: 'Filter holder', rigCyl: 'Cylinder مدرّج',
  /* dosing */
  globQ: 'تصرف الـ feed الكلي', addPt: 'نقطة حقن جديدة', chem: 'الكيماوي', preset: 'جاهز', dose: 'الجرعة', concP: 'التركيز', dens: 'الكثافة', sf: 'Safety factor', pump: 'سعة الطلمبة', tankL: 'حجم تانك الكيماوي',
  theo: 'نظري', act: 'فعلي (\u2066+{s} %\u2069)', lh: 'L/h', mlmin: 'mL/min (للمعايرة)', setp: 'Set point الطلمبة', days: 'التانك يكفي', daysU: 'يوم', month: 'شهرياً', del: 'مسح', pureKg: 'مادة فعالة',
  newChem: 'كيماوي جديد', densNote: 'الكثافة والتركيز من الـ datasheet بتاع الكيماوي اللي عندك؛ القيم الجاهزة للأحماض والقلويات والكلور قيم معروفة تقريبية.',
  setHigh: 'الـ set point أعلى من 90 %: الطلمبة صغيرة، كبّرها أو زوّد التركيز.', setLow: 'الـ set point أقل من 10 %: الطلمبة كبيرة، الدقة هتقل عند الـ stroke الصغير.',
  /* mbr */
  mFlow: 'التصرف الكلي', mStreams: 'عدد الـ streams (trains)', mFlux: 'Design flux (net)', mArea: 'مساحة الموديول', mSf: 'Safety', mPeak: 'Peak factor', mPer: 'موديولات / stream', mTot: 'إجمالي الموديولات', mAreaT: 'المساحة الكلية',
  mNet: 'Flux الفعلي (net)', mPeakF: 'Flux عند الـ peak', mNote: 'الموديولات مقرّبة لأعلى لكل stream بعد الـ safety. راجع أقصى flux عند الـ peak مع المورّد.',
  /* tank */
  tCyl: 'أسطواني رأسي', tRect: 'مستطيل', tFlow: 'من التصرف وزمن البقاء', dia: 'القطر', hgt: 'الارتفاع', len: 'الطول', wid: 'العرض', q: 'التصرف', hrt: 'زمن البقاء', fill: 'نسبة الملء المفيدة',
  vol: 'الحجم الكلي', liters: 'لتر', useful: 'الحجم المفيد', hNeed: 'الارتفاع المطلوب للقطر ده', hrtRes: 'زمن البقاء عند التصرف ده', hr: 'ساعة',
  /* units */
  u_flow: 'Flow', u_pressure: 'Pressure', u_length: 'Length', u_volume: 'Volume', u_temperature: 'Temperature', u_area: 'Area', u_weight: 'Weight', u_power: 'Power', u_velocity: 'Velocity', u_flux: 'Flux', u_conductivity: 'Conductivity', u_concentration: 'Concentration',
  from: 'من', to: 'إلى', swap: 'اقلب', allEq: 'كل المكافئات لـ {v} {u} — دوس على أي وحدة تختارها، أو دوس مرتين تنسخ',
  concNote: 'تحويلات التركيز بتفترض كثافة المياه 1 kg/L (ppm = mg/L).',
  /* plant */
  plantP: 'دوس على أي معدة في الـ 3D أو في القايمة تعرف بتعمل إيه وتفتح حسابها.', plantEq: 'معدات المحطة', openCalc: 'افتح الحساب ←',
  e1: 'تانك المياه الخام / الـ feed', e1d: 'بيخزّن المياه الخام ويدّي الطلمبة سحب ثابت. حجمه عادة 1–2 ساعة من الـ feed.',
  e2: 'طلمبة الـ feed (booster)', e2d: 'بتدفع المياه في الفلاتر وتدّي الـ HP pump ضغط سحب كفاية (NPSH).',
  e3: 'فلاتر الـ multimedia', e3d: 'رمل وأنثراسيت بيشيلوا العكارة والـ suspended solids. نتيجتهم بتتقاس بالـ SDI.',
  e4: 'حقن الكيماويات (antiscalant، SMBS، acid)', e4d: 'الـ antiscalant يمنع الترسيب، والـ SMBS يشيل الكلور، والـ acid يقلل الـ pH والـ LSI.',
  e5: 'فلتر الـ cartridge (5 µm)', e5d: 'آخر حماية قبل الـ HP pump والأغشية. الـ ΔP عليه بيقولك إمتى تغيّر الشمعات.',
  e6: 'طلمبة الضغط العالي (HP pump)', e6d: 'بتدّي الضغط اللي يغلب الـ osmotic pressure. ليها حماية low suction pressure وhigh discharge.',
  e7: 'الـ pressure vessels', e7d: 'فيها الـ RO elements متوزعة على stages. الـ array والـ flux بيتحسبوا هنا.',
  e8: 'خط الـ concentrate وبلف التحكم', e8d: 'البلف ده بيظبط الـ recovery والضغط. الـ recovery = permeate ÷ feed.',
  e9: 'تانك الـ permeate (المنتج)', e9d: 'بيخزن المياه المنتجة، ومنه مياه الـ flushing والـ CIP.',
  e10: 'الـ CIP skid', e10d: 'تانك وطلمبة وفلتر للغسيل الكيماوي للأغشية لما الـ normalized flow يقل 10–15 %.',
  /* misc */
  waCta: 'عايز حد يراجع التصميم؟', waMsg: 'أهلاً TrueLoop، عايز مراجعة لتصميم RO: '
},
en: {
  short: 'RO design', title2: 'RO Design Suite', foot: 'all calculations run in your browser, offline',
  eyebrow: 'RO desalination & wastewater', heroH: 'Design and check an RO plant in minutes',
  heroP: 'Work out recovery, size the array against FilmTec limits, get the concentrate LSI and whether you need antiscalant, run a guided SDI test, dosing and MBR modules — all in one place, Arabic and English, working offline.',
  heroA: 'Open the RO array calculator', heroB: 'Talk to an engineer', facts: 'Free · no sign-up · phone and desktop · English / عربي',
  toolsH: 'Engineering tools', toolsP: 'Each tool says what it answers, so you know where to start.', open: 'Open →',
  moreH: 'Also on TrueLoop', normT: 'Plant normalization (ASTM D4516)', normP: 'Log daily readings per train, normalize flow, salt passage and ΔP, and see when a CIP is due.',
  reT: 'Reverse engineering for RO parts', reP: 'Measure the worn part, compare it with the required one in 2D and 3D, and export a dimensioned PDF for the machine shop.',
  howH: 'How it works', h1T: 'Design', h1P: 'Enter the analysis and target flow; the tool sizes the array and checks it against the maker\'s limits.',
  h2T: 'Operate', h2P: 'Operators log daily readings on the phone on site, even offline.',
  h3T: 'Improve', h3P: 'Normalized trends show fouling or scaling early, so cleaning is planned, not urgent.',
  back2: 'All tools', erase: 'Clear data', eraseQ: 'Tap again to clear', how: 'How is it calculated?',
  lgFixed: 'You entered it', lgCalc: 'Calculated', tIn: 'INPUT', tCalc: 'CALC',
  catPlant: 'RO plant', catRO: 'RO', catChem: 'Chemistry', catPre: 'Pretreatment', catWW: 'Wastewater', catCivil: 'Civil', catGen: 'General',
  t_plant: 'RO plant in 3D', d_plant: 'A full small RO plant. Tap any piece of equipment to see what it does and open its calculation.',
  t_recovery: 'Recovery', d_recovery: 'Recovery from flows or TDS, with the permeate and concentrate split.',
  t_deploy: 'RO array', d_deploy: 'Elements, vessels and array for a target permeate flow, checked against FilmTec limits, with a 3D skid.',
  t_vessel: 'Pressure vessels', d_vessel: 'Vessel count and arrangement per stage.',
  t_lsi: 'LSI scaling', d_lsi: 'Langelier index of the feed and the concentrate, and whether you need antiscalant or acid.',
  t_sdi: 'SDI test', d_sdi: 'Silt density index from filter timings, with a guided, timed test.',
  t_dosing: 'Chemical dosing', d_dosing: 'Dose in L/d and L/h and the pump set point for any chemical, several dosing points.',
  t_mbr: 'MBR', d_mbr: 'Membrane bioreactor module count, area and flux.',
  t_tank: 'Tank volume', d_tank: 'Tank size from its dimensions or from flow and retention time.',
  t_units: 'Unit converter', d_units: 'Flow, pressure, conductivity, concentration, flux and more, both ways.',
  rvFlowH: 'From flows', rvFlowP: 'Type any two of the four values; the rest is calculated.', rvTdsH: 'From TDS', rvTdsP: 'Assumes all salts are rejected (rejection ≈ 100 %).',
  feed: 'Feed flow', perm: 'Permeate flow', rec: 'Recovery', conc: 'Concentrate flow', cf: 'Concentration factor',
  tdsF: 'Feed TDS', tdsC: 'Concentrate (reject) TDS', twoOf: 'Type two values only.', badFlows: 'These values are not possible: permeate must be below feed and recovery between 0 and 100 %.',
  badTds: 'Concentrate TDS must be higher than feed TDS.',
  dpFlowH: 'Flows', dpArrH: 'Elements and array', flux: 'Design flux', area: 'Element area', perPV: 'Elements / vessel',
  mode: 'Sizing mode', modeFlux: 'From flux (calculate vessels)', modeFix: 'Fixed vessel count (calculate flux)', vesselsIn: 'Number of vessels',
  guideH: 'DuPont FilmTec limits for 8-inch elements', feedType: 'Feed water / pretreatment', stages: 'Stages in series', last: 'Last-stage vessels', lastPh: 'auto',
  grade: 'Element grade', press: 'Feed pressure', optional: 'optional',
  ft_ro_permeate: 'RO permeate (SDI < 1)', ft_well: 'Well water (SDI < 3)', ft_surface_uf: 'Surface water, UF/MF pretreatment (SDI < 2.5)', ft_surface_adv: 'Surface water, advanced conventional (SDI < 3)',
  ft_surface_conv: 'Surface water, conventional (SDI < 5)', ft_waste_uf: 'Wastewater, UF pretreatment (SDI < 2.5)', ft_waste_mf: 'Wastewater, MBR/MF/UF (SDI < 3)', ft_waste_conv: 'Wastewater, conventional (SDI < 5)',
  ft_sea_uf: 'Seawater, UF pretreatment (SDI < 2.5)', ft_sea_open_mf: 'Seawater, open intake, membrane/advanced (SDI < 3)', ft_sea_open_conv: 'Seawater, open intake, conventional (SDI < 5)',
  kVessels: 'Vessels', kEls: 'Elements', kFlux: 'Actual flux', kArray: 'Array', kConcPV: 'Concentrate / vessel (last stage)', kFeedPV: 'Feed / vessel (first stage)', kElRec: 'Average element recovery', kArea: 'Total area',
  dFlows: 'Flows missing or not possible: type two of feed, permeate, recovery and concentrate.',
  dArea: 'Enter the element area and elements per vessel.', dFlux: 'Enter the design flux.', dSplit: '{v} vessels are not enough for {s} stages.',
  dFluxLow: 'Average flux {j} LMH is below the design range {a}–{b} LMH (conservative: more elements than needed).',
  dFluxHigh: 'Average flux {j} LMH is above the design range {a}–{b} LMH: faster fouling, add elements.',
  dFluxOk: 'Average flux {j} LMH is inside the design range {a}–{b} LMH.',
  dConc: 'Concentrate flow per last-stage vessel {q} m³/h (min {min} m³/h).',
  dElRec: 'Average element recovery ≈ {e} % (max {max} %).',
  dPress: 'Feed pressure {p} bar vs element max {max} bar.',
  dFeedPV: 'Feed flow per first-stage vessel {q} m³/h (max {max} m³/h per the FilmTec table).',
  dNote: 'Guideline values only. Confirm the final array with a full projection (e.g. WAVE) and check ΔP stays below 3.5 bar per vessel.',
  skidH: '3D skid', side: 'Side-port', end: 'End-port', drag: 'Drag: orbit · Scroll: zoom',
  lgFeed: 'Feed', lgPerm: 'Permeate', lgConc: 'Concentrate', lgFilt: 'Filtered feed', lgCip: 'CIP', loading3d: 'Loading 3D…', no3d: 'This device has no WebGL; the calculations still work.',
  pvCount: 'Number of vessels', pvTotal: 'Total elements', pvArr: 'Usual stage split', pvSt: '{n} stage', pvNote: 'The usual taper gives the first stage the most vessels (2:1 for 2 stages, 4:2:1 for 3) so the cross-flow velocity stays high at the end of the train.',
  ph: 'pH', tds: 'TDS', temp: 'Temperature', ca: 'Calcium', alk: 'Alkalinity', asCaCO3: 'as CaCO₃', asCa: 'as Ca²⁺', asHCO3: 'as HCO₃⁻', recOpt: 'Recovery (for the concentrate)',
  feedRes: 'Feed', concRes: 'Concentrate', phs: 'pHs', lsiV: 'LSI', waitIn: 'Waiting for inputs…',
  lsiSevereCorr: 'Severe corrosion', lsiSerious: 'Serious corrosion', lsiSlightCorr: 'Slightly corrosive, non-scale forming', lsiBalanced: 'Balanced, pitting corrosion possible', lsiSlightScale: 'Slightly scale forming and corrosive', lsiScale: 'Scale forming, non-corrosive', lsiSevereScale: 'Severe scale forming',
  needNone: 'Concentrate LSI ≤ 0: no antiscalant needed for CaCO₃.', needAnti: 'Concentrate LSI between 0 and 1.8: antiscalant needed (use the antiscalant supplier\'s software for the dose).',
  needAcid: 'Concentrate LSI above 1.8: antiscalant alone is usually not enough; acid to lower the pH plus antiscalant (check with the supplier).',
  cfTxt: 'Concentration factor', phC: 'Concentrate pH',
  sdiGuided: 'Guided SDI test', sdiGuidedP: 'Follow the drawing. The screen stays on until the test ends.',
  ph1: 'Prepare', ph2: 'First 500 mL', ph3: 'Wait to {t}:00', ph4: 'Last 500 mL', ph5: 'Result',
  prep1: 'Flush the sample line, fit a new 0.45 µm filter and wet it.', prep2: 'Bleed the air from the filter holder.', prep3: 'Set the regulator to 30 psi (2.07 bar) and keep it there for the whole test.', prep4: 'Put the empty 500 mL cylinder under the outlet.',
  start: 'Open the valve and start', got500: '500 mL collected', reset: 'New test', stepT0: 'Filling the first 500 mL… tap when it reaches the mark.',
  stepWait: 'Keep the water flowing at the same pressure. Empty the cylinder. We measure again at {t}:00.', stepT15: '{t}:00 reached — put the empty cylinder under and tap when 500 mL is collected.',
  testClock: 'Test time', sw: '500 mL stopwatch', manualH: 'Or type the times', ti: 'Ti — first 500 mL time', tf: 'Tf — last 500 mL time', min: 'min', sec: 's', total: 'Test time T',
  sdiRes: 'SDI', plug: 'Plugging %', sdiExc: 'Excellent (SDI15 below 1, typical after UF/MF)', sdiGood: 'Good (SDI15 below 3, FilmTec recommendation)', sdiRisk: 'Acceptable but fouling risk (3 to 5): conservative flux, check pretreatment',
  sdiBad: 'Not acceptable (above 5): fix the pretreatment', sdiPlug: 'Plugging {p} % is above 75 %: SDI15 not valid, repeat as SDI5 or SDI10', sdiShort: 'SDI{t}: compare with SDI{t} limits, not SDI15',
  sdiOrder: 'Tf must be equal to or longer than Ti.', rigFeed: 'Feed (RO inlet)', rigValve: 'Valve', rigReg: 'Regulator', rigHolder: 'Filter holder', rigCyl: 'Graduated cylinder',
  globQ: 'Total feed flow', addPt: 'Add dosing point', chem: 'Chemical', preset: 'Preset', dose: 'Dose', concP: 'Concentration', dens: 'Density', sf: 'Safety factor', pump: 'Pump capacity', tankL: 'Chemical tank volume',
  theo: 'Theoretical', act: 'Actual (+{s} %)', lh: 'L/h', mlmin: 'mL/min (calibration)', setp: 'Pump set point', days: 'Tank lasts', daysU: 'days', month: 'per month', del: 'Delete', pureKg: 'Active product',
  newChem: 'New chemical', densNote: 'Take density and concentration from your chemical\'s datasheet; the presets for acids, caustic and hypochlorite are typical published values.',
  setHigh: 'Set point above 90 %: pump too small, use a bigger pump or a stronger solution.', setLow: 'Set point below 10 %: pump oversized, accuracy drops at short strokes.',
  mFlow: 'Total flow', mStreams: 'Number of streams (trains)', mFlux: 'Design flux (net)', mArea: 'Area per module', mSf: 'Safety', mPeak: 'Peak factor', mPer: 'Modules / stream', mTot: 'Total modules', mAreaT: 'Total area',
  mNet: 'Actual net flux', mPeakF: 'Flux at peak', mNote: 'Modules are rounded up per stream after the safety margin. Check the maximum peak flux with the supplier.',
  tCyl: 'Vertical cylinder', tRect: 'Rectangular', tFlow: 'From flow and retention time', dia: 'Diameter', hgt: 'Height', len: 'Length', wid: 'Width', q: 'Flow', hrt: 'Retention time', fill: 'Useful fill',
  vol: 'Total volume', liters: 'liters', useful: 'Useful volume', hNeed: 'Height needed for this diameter', hrtRes: 'Retention time at this flow', hr: 'h',
  u_flow: 'Flow', u_pressure: 'Pressure', u_length: 'Length', u_volume: 'Volume', u_temperature: 'Temperature', u_area: 'Area', u_weight: 'Weight', u_power: 'Power', u_velocity: 'Velocity', u_flux: 'Flux', u_conductivity: 'Conductivity', u_concentration: 'Concentration',
  from: 'From', to: 'To', swap: 'Swap', allEq: 'All equivalents of {v} {u} — tap a unit to pick it, tap twice to copy',
  concNote: 'Concentration conversions assume water density 1 kg/L (ppm = mg/L).',
  plantP: 'Tap any equipment in 3D or in the list to see what it does and open its calculation.', plantEq: 'Plant equipment', openCalc: 'Open the calculation →',
  e1: 'Raw water / feed tank', e1d: 'Stores raw water and gives the pump a steady suction. Usually 1–2 hours of feed.',
  e2: 'Feed (booster) pump', e2d: 'Pushes water through the filters and gives the HP pump enough suction pressure (NPSH).',
  e3: 'Multimedia filters', e3d: 'Sand and anthracite remove turbidity and suspended solids. Their result is measured with the SDI.',
  e4: 'Chemical dosing (antiscalant, SMBS, acid)', e4d: 'Antiscalant prevents scaling, SMBS removes chlorine, acid lowers pH and LSI.',
  e5: 'Cartridge filter (5 µm)', e5d: 'Last guard before the HP pump and membranes. Its ΔP tells you when to change cartridges.',
  e6: 'High-pressure pump', e6d: 'Delivers the pressure that beats the osmotic pressure. Protected by low suction and high discharge pressure trips.',
  e7: 'RO pressure vessels', e7d: 'Hold the RO elements arranged in stages. Array and flux are sized here.',
  e8: 'Concentrate line and control valve', e8d: 'This valve sets recovery and pressure. Recovery = permeate ÷ feed.',
  e9: 'Permeate (product) tank', e9d: 'Stores product water; also feeds flushing and the CIP.',
  e10: 'CIP skid', e10d: 'Tank, pump and filter for chemical cleaning when the normalized flow drops 10–15 %.',
  waCta: 'Want someone to check the design?', waMsg: 'Hello TrueLoop, I would like an RO design review: '
}};

/* ---------------- tools list ---------------- */
var TOOLS = [
  ['plant', 'catPlant', 'plant'], ['recovery', 'catRO', 'pct'], ['deploy', 'catRO', 'array'], ['vessel', 'catRO', 'vessel'],
  ['lsi', 'catChem', 'drop'], ['sdi', 'catPre', 'filter'], ['dosing', 'catChem', 'flask'], ['mbr', 'catWW', 'mbr'],
  ['tank', 'catCivil', 'tank'], ['units', 'catGen', 'swap']
];
var IC = {
  plant: '<path d="M3 21V10l5 3V10l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
  pct: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M19 5 5 19"/>',
  array: '<rect x="3" y="5" width="18" height="3" rx="1.5"/><rect x="3" y="10.5" width="18" height="3" rx="1.5"/><rect x="3" y="16" width="18" height="3" rx="1.5"/>',
  vessel: '<rect x="2" y="9" width="20" height="6" rx="3"/><path d="M6 9v6M18 9v6"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9 15h6"/>',
  filter: '<path d="M4 4h16l-6 8v6l-4 2v-8z"/>',
  flask: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7.5 15h9"/>',
  mbr: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7v10M12 7v10M16 7v10"/>',
  tank: '<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>'
};
function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }

/* ---------------- state ---------------- */
var DEF = {
  recovery: { feed: '100', perm: '50', rec: '', conc: '', order: ['perm', 'feed'], tf: '1000', tc: '', trec: '75', torder: ['trec', 'tf'] },
  deploy: { feed: '100', perm: '50', rec: '', conc: '', order: ['perm', 'feed'], flux: '20', area: '37.2', perPV: '6', mode: 'flux', vessels: '', feedType: 'well', stages: '2', last: '', grade: '41', pressure: '', port: 'side' },
  vessel: { perPV: '6', count: '12' },
  lsi: { ph: '7.6', tds: '1500', t: '25', ca: '180', caUnit: 'caco3', alk: '150', alkUnit: 'caco3', rec: '75' },
  sdi: { T: '15', tiM: '', tiS: '', tfM: '', tfS: '', run: null },
  dosing: { Q: '1000', pts: [{ name: 'Antiscalant', preset: '', dose: '5', conc: '100', density: '1.2', sf: '10', pump: '10', tank: '' }] },
  mbr: { flow: '1000', streams: '2', flux: '20', areaMod: '34.4', sf: '10', peak: '' },
  tank: { mode: 'cyl', d: '3', h: '4', l: '', w: '', q: '', hrt: '', fill: '90' },
  units: { cat: 'flow', from: 'm3/h', to: 'gpm (US)', v: '1' }
};
var S = {};
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function load() { var x = null; try { x = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} Object.keys(DEF).forEach(function (k) { S[k] = Object.assign(clone(DEF[k]), x && x[k] || {}); }); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------------- helpers ---------------- */
var $ = function (id) { return document.getElementById(id); };
var t = function (k, v) { return TL.t(k, v); };
var esc = function (s) { return TL.esc(s == null ? '' : s); };
function num(s) { if (s === '' || s == null) return null; var x = parseFloat(String(s).replace(',', '.')); return isFinite(x) ? x : null; }
function fmt(x, d) { if (x == null || !isFinite(x)) return '–'; return x.toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }); }
function fix(x, d) { if (x == null || !isFinite(x)) return ''; return String(+x.toFixed(d == null ? 2 : d)); }
function fld(id, lab, unit, val, o) {
  o = o || {};
  var inp = o.select ? '<select id="' + id + '">' + o.select + '</select>'
    : '<input id="' + id + '" type="' + (o.text ? 'text' : 'number') + '" ' + (o.text ? '' : 'inputmode="decimal" step="any" ') + 'value="' + esc(val) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.data ? ' ' + o.data : '') + '>';
  return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '" id="w_' + id + '"><span>' + esc(lab) + '<span class="tag2"></span></span><span class="in">' + inp + (unit ? '<span class="u">' + unit + '</span>' : '') + '</span></label>';
}
function kpi(lab, val, unit, cls) { return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><small>' + esc(lab) + '</small><b>' + val + (unit ? '<em>' + unit + '</em>' : '') + '</b></div>'; }
function msgs(list) { return (list || []).map(function (m) { return '<div class="msg ' + m[0] + '">' + esc(t(m[1], m[2])) + '</div>'; }).join(''); }
function opts(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
function how(html) { return '<details class="how"><summary>' + esc(t('how')) + '</summary><div style="display:grid;gap:8px">' + html + '</div></details>'; }
function formula(s) { return '<div class="formula">' + s + '</div>'; }
function mark(id, state) { var w = $('w_' + id); if (!w) return; w.classList.toggle('calc', state === 'calc'); w.classList.toggle('inp', state === 'inp'); var g = w.querySelector('.tag2'); if (g) g.textContent = state === 'calc' ? t('tCalc') : state === 'inp' ? t('tIn') : ''; }
function legend() { return '<div class="legend2"><span><i style="background:var(--water)"></i>' + esc(t('lgFixed')) + '</span><span><i style="background:var(--leaf)"></i>' + esc(t('lgCalc')) + '</span></div>'; }

/* ---------------- router ---------------- */
var cur = null, cleanup = null;
function route() {
  var id = (location.hash || '').replace('#', '');
  if (!TOOLS.some(function (x) { return x[0] === id; })) id = '';
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  cur = id;
  var v = $('view');
  if (!id) { v.innerHTML = home(); document.title = 'TrueLoop · ' + t('title2'); window.scrollTo(0, 0); return; }
  v.innerHTML = '<div class="thead"><a class="bk" href="#">' + (TL.lang === 'ar' ? '→ ' : '← ') + esc(t('back2')) + '</a><h1>' + esc(t('t_' + id)) + '</h1>' +
    '<button type="button" class="clr" id="clrBtn">' + esc(t('erase')) + '</button></div><p class="muted">' + esc(t('d_' + id)) + '</p><div id="tool" style="display:grid;gap:16px;min-width:0"></div>' +
    '<div class="cta no-print"><svg class="mk" aria-hidden="true"><use href="#mark"/></svg><div style="display:grid;gap:4px"><b>' + esc(t('waCta')) + '</b><a id="waLink" target="_blank" rel="noopener">WhatsApp ' + (TL.lang === 'ar' ? '←' : '→') + '</a></div></div>';
  document.title = 'TrueLoop · ' + t('t_' + id);
  var clr = $('clrBtn'), armed = false;
  clr.onclick = function () { if (!armed) { armed = true; clr.textContent = t('eraseQ'); setTimeout(function () { armed = false; if (clr.isConnected) clr.textContent = t('erase'); }, 2500); return; } S[id] = clone(DEF[id]); save(); route(); };
  $('waLink').href = WA + encodeURIComponent(t('waMsg') + location.href);
  R[id]($('tool'));
  window.scrollTo(0, 0);
}

/* ---------------- home ---------------- */
function home() {
  var cards = TOOLS.map(function (x) {
    var feat = x[0] === 'plant';
    return '<a class="tool' + (feat ? ' feat' : '') + '" href="#' + x[0] + '"><span class="ic">' + icon(x[2]) + '</span><span style="display:grid;gap:4px"><span class="cat">' + esc(t(x[1])) + '</span><h3>' + esc(t('t_' + x[0])) + '</h3><p>' + esc(t('d_' + x[0])) + '</p></span><span class="go">' + esc(t('open')) + '</span></a>';
  }).join('');
  return '<div class="hero"><div class="eyebrow">' + esc(t('eyebrow')) + '</div><h1>' + esc(t('heroH')) + '</h1><p>' + esc(t('heroP')) + '</p>' +
    '<div class="acts"><a class="p" href="#deploy">' + esc(t('heroA')) + '</a><a class="s" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(t('waMsg')) + '">' + esc(t('heroB')) + '</a></div>' +
    '<div class="facts">' + esc(t('facts')) + '</div>' +
    '<svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path fill="#16b9e0" fill-opacity=".35" d="M0 50 Q150 20 300 50 T600 50 T900 50 T1200 50 T1500 50 T1800 50 T2100 50 T2400 50 V90 H0Z"/><path fill="#1268d3" fill-opacity=".5" d="M0 62 Q150 40 300 62 T600 62 T900 62 T1200 62 T1500 62 T1800 62 T2100 62 T2400 62 V90 H0Z"/></svg></div>' +
    '<div class="card"><h2>' + esc(t('toolsH')) + '</h2><p class="muted">' + esc(t('toolsP')) + '</p><div class="tools">' + cards + '</div></div>' +
    '<div class="card"><h2>' + esc(t('moreH')) + '</h2><div class="tools">' +
    '<a class="tool" href="../ro-normalize/"><span class="ic">' + icon('array') + '</span><span class="cat">ASTM D4516</span><h3>' + esc(t('normT')) + '</h3><p>' + esc(t('normP')) + '</p><span class="go">' + esc(t('open')) + '</span></a>' +
    '<a class="tool" href="../re-adaptor/"><span class="ic">' + icon('vessel') + '</span><span class="cat">2D · 3D · PDF</span><h3>' + esc(t('reT')) + '</h3><p>' + esc(t('reP')) + '</p><span class="go">' + esc(t('open')) + '</span></a></div></div>' +
    '<div class="card"><h2>' + esc(t('howH')) + '</h2><div class="steps3">' +
    ['1', '2', '3'].map(function (i) { return '<div><b class="k">0' + i + '</b><h3>' + esc(t('h' + i + 'T')) + '</h3><p class="muted">' + esc(t('h' + i + 'P')) + '</p></div>'; }).join('') + '</div></div>';
}

/* ---------------- shared flow group (recovery + deploy) ---------------- */
var FK = ['feed', 'perm', 'rec', 'conc'];
function flowFields(st, p) {
  return '<div class="grid">' + fld(p + 'feed', t('feed'), 'm³/h', st.feed) + fld(p + 'perm', t('perm'), 'm³/h', st.perm) +
    fld(p + 'rec', t('rec'), '%', st.rec) + fld(p + 'conc', t('conc'), 'm³/h', st.conc) + '</div>';
}
function flowInput(st, p, k, val) {
  st[k] = val; st.order = [k].concat((st.order || []).filter(function (x) { return x !== k; }));
  if (val === '') st.order = st.order.filter(function (x) { return x !== k; });
  st.order = st.order.slice(0, 2);
}
function flowSolve(st, p) {
  var v = {}; st.order.forEach(function (k) { v[k] = num(st[k]); });
  var res = E.flows(v, st.order);
  FK.forEach(function (k) {
    var inTop = st.order.indexOf(k) >= 0;
    if (inTop) mark(p + k, 'inp');
    else if (res && !res.bad) { var x = fix(res[k], 2); st[k] = x; var el = $(p + k); if (el && el !== document.activeElement) el.value = x; mark(p + k, 'calc'); }
    else mark(p + k, '');
  });
  return res;
}

var R = {};
/* ---------------- 1. recovery ---------------- */
R.recovery = function (root) {
  var st = S.recovery;
  root.innerHTML = legend() + '<div class="cols"><div class="card"><h2>' + esc(t('rvFlowH')) + '</h2><p class="muted">' + esc(t('rvFlowP')) + '</p>' + formula('Recovery % = Permeate / Feed × 100') + flowFields(st, 'r_') + '<div id="rvOut"></div></div>' +
    '<div class="card"><h2>' + esc(t('rvTdsH')) + '</h2><p class="muted">' + esc(t('rvTdsP')) + '</p>' + formula('Recovery % = (1 − TDS<sub>feed</sub> / TDS<sub>conc</sub>) × 100') +
    '<div class="grid">' + fld('r_tf', t('tdsF'), 'mg/L', st.tf) + fld('r_tc', t('tdsC'), 'mg/L', st.tc) + fld('r_trec', t('rec'), '%', st.trec) + '</div><div id="rtOut"></div></div></div>' +
    how('<p>Concentration factor CF = 1 / (1 − R) = Feed / Concentrate = TDS<sub>conc</sub> / TDS<sub>feed</sub>.</p><p class="muted">' + esc(t('rvTdsP')) + '</p>');
  function upd(changed) {
    var res = flowSolve(st, 'r_');
    $('rvOut').innerHTML = !res ? '<div class="msg">' + esc(t('twoOf')) + '</div>' : res.bad ? '<div class="msg bad">' + esc(t('badFlows')) + '</div>' :
      '<div class="kpis">' + kpi(t('rec'), fmt(res.rec, 2), '%', 'hl') + kpi(t('cf'), fmt(res.cf, 2), '×') + kpi(t('conc'), fmt(res.conc, 2), 'm³/h') + '</div>';
    // TDS group: two most recent of tf / tc / trec
    var o = st.torder, v = { tf: num(st.tf), tc: num(st.tc), trec: num(st.trec) }, out = '', calc = {};
    var has = function (k) { return o.indexOf(k) >= 0 && v[k] != null; };
    if (has('tf') && has('tc')) { var a = E.recTds(v.tf, v.tc); if (a && !a.bad) { calc.trec = a.rec; } else out = '<div class="msg bad">' + esc(t('badTds')) + '</div>'; }
    else if (has('tf') && has('trec')) { var c = E.tdsFromRec(v.tf, v.trec); if (c) calc.tc = c; }
    else if (has('tc') && has('trec') && v.trec > 0 && v.trec < 100) calc.tf = v.tc * (1 - v.trec / 100);
    ['tf', 'tc', 'trec'].forEach(function (k) {
      if (calc[k] != null) { st[k] = fix(calc[k], k === 'trec' ? 2 : 1); var el = $('r_' + k); if (el !== document.activeElement) el.value = st[k]; mark('r_' + k, 'calc'); }
      else mark('r_' + k, o.indexOf(k) >= 0 ? 'inp' : '');
    });
    var R2 = num(st.trec);
    if (!out) out = (num(st.tf) && num(st.tc) && R2 > 0 && R2 < 100) ? '<div class="kpis">' + kpi(t('rec'), fmt(R2, 2), '%', 'hl') + kpi(t('cf'), fmt(num(st.tc) / num(st.tf), 2), '×') + '</div>' : '<div class="msg">' + esc(t('twoOf')) + '</div>';
    $('rtOut').innerHTML = out;
    save();
  }
  root.oninput = function (e) {
    var id = e.target.id; if (!id) return;
    var k = id.slice(2);
    if (FK.indexOf(k) >= 0) flowInput(st, 'r_', k, e.target.value);
    else if (['tf', 'tc', 'trec'].indexOf(k) >= 0) { st[k] = e.target.value; st.torder = [k].concat(st.torder.filter(function (x) { return x !== k; })); if (e.target.value === '') st.torder = st.torder.filter(function (x) { return x !== k; }); st.torder = st.torder.slice(0, 2); }
    upd();
  };
  upd();
};

/* ---------------- 2. RO array (deploy) ---------------- */
var skid3d = null, plant3d = null;
function load3d() { return import('./scene3d.js'); }
function hint3d(items) {
  return '<div class="hint"><span class="lg">' + items.map(function (x) { return '<span style="display:inline-flex;align-items:center;gap:5px;margin-inline-end:10px"><i style="margin:0;background:' + x[1] + '"></i>' + esc(t(x[0])) + '</span>'; }).join('') + '</span><span>' + esc(t('drag')) + '</span></div>';
}
R.deploy = function (root) {
  var st = S.deploy;
  var feedOpts = Object.keys(E.FEEDS).map(function (k) { return [k, t('ft_' + k)]; });
  root.innerHTML = legend() + '<div class="cols w"><div style="display:grid;gap:16px;align-content:start;min-width:0">' +
    '<div class="card"><h2>' + esc(t('dpFlowH')) + '</h2>' + flowFields(st, 'd_') + '</div>' +
    '<div class="card"><h2>' + esc(t('dpArrH')) + '</h2><div class="grid">' +
    fld('d_mode', t('mode'), '', '', { select: opts([['flux', t('modeFlux')], ['fix', t('modeFix')]], st.mode) }) +
    fld('d_flux', t('flux'), 'LMH', st.flux) + fld('d_vessels', t('vesselsIn'), 'PV', st.vessels) +
    fld('d_area', t('area'), 'm²', st.area, { data: 'list="areas"' }) + fld('d_perPV', t('perPV'), 'pcs', st.perPV) + '</div>' +
    '<datalist id="areas"><option value="37.2">400 ft²</option><option value="40.9">440 ft²</option><option value="33.9">365 ft²</option><option value="7.9">4-inch 85 ft²</option></datalist></div>' +
    '<div class="card"><h2>' + esc(t('guideH')) + '</h2><div class="grid">' +
    fld('d_feedType', t('feedType'), '', '', { select: opts(feedOpts, st.feedType) }) +
    fld('d_stages', t('stages'), '', '', { select: opts([['1', '1'], ['2', '2'], ['3', '3']], st.stages) }) +
    fld('d_last', t('last'), 'PV', st.last, { ph: t('lastPh') }) +
    fld('d_grade', t('grade'), '', '', { select: opts([['41', '41 bar: ' + E.GRADES[41]], ['83', '83 bar: ' + E.GRADES[83]], ['120', '120 bar: ' + E.GRADES[120]]], st.grade) }) +
    fld('d_pressure', t('press'), 'bar', st.pressure, { ph: t('optional') }) + '</div></div></div>' +
    '<div style="display:grid;gap:16px;align-content:start;min-width:0"><div class="card"><div class="kpis" id="dKpi"></div><div class="msgs" id="dMsg"></div><p class="muted" style="font-size:.8rem">' + esc(t('dNote')) + '</p></div>' +
    '<div class="card"><h2>' + esc(t('skidH')) + ' <span class="tag" id="skTag"></span></h2><div class="v3d" id="sk3d" style="min-height:340px"><div class="tbtn"><button type="button" id="pSide">' + esc(t('side')) + '</button><button type="button" id="pEnd">' + esc(t('end')) + '</button></div>' +
    hint3d([['lgFeed', '#1268d3'], ['lgPerm', '#16b9e0'], ['lgConc', '#c2561b']]) + '</div></div></div></div>' +
    how(formula('N<sub>elements</sub> = Q<sub>permeate</sub> × 1000 / (flux × A<sub>element</sub>)  →  vessels = ⌈N / elements per vessel⌉') +
      formula('actual flux = Q<sub>p</sub> × 1000 / (vessels × n × A)') + formula('element recovery ≈ 1 − (1 − R)<sup>1 / (stages × n)</sup>') +
      '<p>' + (TL.lang === 'ar' ? 'الـ vessels بتتوزع على الـ stages بنسبة 2:1 أو 4:2:1، والـ concentrate لكل vessel بيتحسب على vessels آخر stage (اللي الـ concentrate بيطلع منها فعلاً). الحدود من جدول DuPont FilmTec لعناصر 8 بوصة حسب نوع المياه.' : 'Vessels are split 2:1 or 4:2:1 over the stages, and concentrate per vessel is taken over the last-stage vessels (where the concentrate actually leaves). Limits from the DuPont FilmTec 8-inch design table by feed source.') + '</p>');
  function upd() {
    flowSolve(st, 'd_');
    $('w_d_flux').hidden = st.mode === 'fix'; $('w_d_vessels').hidden = st.mode !== 'fix';
    var o = E.deploy({ feed: num(st.feed), perm: num(st.perm), rec: num(st.rec), conc: num(st.conc), order: st.order, flux: num(st.flux), area: num(st.area), perPV: num(st.perPV),
      vessels: st.mode === 'fix' ? num(st.vessels) : null, stages: num(st.stages), last: num(st.last), feedType: st.feedType, grade: st.grade, pressure: num(st.pressure) });
    var k = '';
    if (o.split) {
      var lvl = function (key) { var m = o.msgs.filter(function (x) { return x[1] === key; })[0]; return m ? (m[0] === 'ok' ? 'good' : m[0] === 'bad' ? 'bad' : m[0] === 'warn' ? 'warn' : '') : ''; };
      k = kpi(t('kArray'), o.split.join(' : ') + ' × ' + Math.round(num(st.perPV)), '', 'hl') + kpi(t('kVessels'), o.vessels, 'PV') + kpi(t('kEls'), o.elements, 'pcs') +
        kpi(t('kFlux'), fmt(o.flux, 1), 'LMH', lvl(o.msgs[0][1])) + kpi(t('kConcPV'), fmt(o.concPerPV, 2), 'm³/h', lvl('dConc')) + kpi(t('kElRec'), fmt(o.elRec, 1), '%', lvl('dElRec')) +
        kpi(t('kFeedPV'), fmt(o.feedPerPV, 2), 'm³/h', lvl('dFeedPV')) + kpi(t('rec'), fmt(o.flows.rec, 1), '%') + kpi(t('kArea'), fmt(o.area, 0), 'm²');
      $('skTag').textContent = o.split.map(function (x, i) { return 'S' + (i + 1) + ': ' + x; }).join(' · ');
    }
    $('dKpi').innerHTML = k; $('dMsg').innerHTML = msgs(o.msgs);
    $('pSide').setAttribute('aria-pressed', st.port === 'side'); $('pEnd').setAttribute('aria-pressed', st.port === 'end');
    if (o.split && skid3d) skid3d.update({ split: o.split, perPV: Math.round(num(st.perPV)), port: st.port });
    lastCfg = o.split ? { split: o.split, perPV: Math.round(num(st.perPV)), port: st.port } : null;
    save();
  }
  var lastCfg = null;
  root.oninput = root.onchange = function (e) {
    var id = e.target.id; if (!id || id.indexOf('d_') !== 0) return;
    var k = id.slice(2);
    if (FK.indexOf(k) >= 0) { if (e.type === 'input') flowInput(st, 'd_', k, e.target.value); }
    else st[k] = e.target.value;
    upd();
  };
  $('pSide').onclick = function () { st.port = 'side'; upd(); };
  $('pEnd').onclick = function () { st.port = 'end'; upd(); };
  upd();
  var box = $('sk3d'), alive = true;
  load3d().then(function (m) {
    if (!alive) return;
    skid3d = m.skid(box, lastCfg || { split: [2, 1], perPV: 6, port: 'side' });
    if (lastCfg) skid3d.update(lastCfg);
  }).catch(function () { if (alive) box.insertAdjacentHTML('beforeend', '<div class="err">' + esc(t('no3d')) + '</div>'); });
  cleanup = function () { alive = false; if (skid3d) { skid3d.dispose(); skid3d = null; } };
};

/* ---------------- 3. pressure vessels ---------------- */
R.vessel = function (root) {
  var st = S.vessel;
  root.innerHTML = '<div class="card"><div class="grid">' + fld('v_perPV', t('perPV'), 'pcs', st.perPV) + fld('v_count', t('pvCount'), 'PV', st.count) + '</div>' + formula('Total elements = elements per vessel × vessels') +
    '<div class="kpis" id="vK"></div></div><div class="card"><h2>' + esc(t('pvArr')) + '</h2><div id="vA" style="display:grid;gap:14px"></div><p class="muted">' + esc(t('pvNote')) + '</p></div>';
  function draw(split, n) {
    var W = 640, rowH = 22, gap = 8, y = 14, out = '', maxRows = Math.max.apply(null, split), colW = (W - 40) / split.length;
    var H = 30 + maxRows * (rowH + gap);
    split.forEach(function (cnt, s) {
      var x0 = 20 + s * colW;
      out += '<text x="' + (x0 + 4) + '" y="11">Stage ' + (s + 1) + ' · ' + cnt + ' PV</text>';
      for (var i = 0; i < cnt; i++) {
        var yy = 20 + i * (rowH + gap), w = colW - 30;
        out += '<rect x="' + x0 + '" y="' + yy + '" width="' + w + '" height="' + rowH + '" rx="11" fill="color-mix(in srgb,var(--water) 16%,var(--card))" stroke="var(--water)"/>';
        for (var e = 1; e < n; e++) out += '<line x1="' + (x0 + w * e / n) + '" y1="' + (yy + 4) + '" x2="' + (x0 + w * e / n) + '" y2="' + (yy + rowH - 4) + '" stroke="var(--water)" stroke-opacity=".45"/>';
      }
      if (s < split.length - 1) out += '<path d="M' + (x0 + colW - 26) + ' ' + (H / 2) + ' h18" stroke="#c2561b" stroke-width="2.5" marker-end="url(#ar)"/>';
    });
    return '<div class="pvdraw"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#c2561b"/></marker></defs>' + out + '</svg></div>';
  }
  function upd() {
    var r = E.vessels(num(st.perPV), num(st.count));
    if (!r) { $('vK').innerHTML = ''; $('vA').innerHTML = '<div class="msg">' + esc(t('waitIn')) + '</div>'; save(); return; }
    var n = Math.round(num(st.perPV));
    $('vK').innerHTML = kpi(t('pvTotal'), r.total, 'pcs', 'hl') + kpi(t('pvCount'), Math.round(num(st.count)), 'PV') + kpi(t('perPV'), n, 'pcs');
    $('vA').innerHTML = [1, 2, 3].filter(function (s) { return r.arrays[s]; }).map(function (s) { return '<div style="display:grid;gap:6px"><h3>' + esc(t('pvSt', { n: s })) + ' · ' + r.arrays[s].join(' : ') + '</h3>' + draw(r.arrays[s], n) + '</div>'; }).join('');
    save();
  }
  root.oninput = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; upd(); } };
  upd();
};

/* ---------------- 4. LSI ---------------- */
R.lsi = function (root) {
  var st = S.lsi;
  root.innerHTML = '<div class="cols"><div class="card"><div class="grid">' + fld('l_ph', t('ph'), '', st.ph) + fld('l_tds', t('tds'), 'mg/L', st.tds) + fld('l_t', t('temp'), '°C', st.t) +
    fld('l_ca', t('ca'), 'mg/L', st.ca) + fld('l_caUnit', t('ca') + ' —', '', '', { select: opts([['caco3', t('asCaCO3')], ['ca', t('asCa')]], st.caUnit) }) +
    fld('l_alk', t('alk'), 'mg/L', st.alk) + fld('l_alkUnit', t('alk') + ' —', '', '', { select: opts([['caco3', t('asCaCO3')], ['hco3', t('asHCO3')]], st.alkUnit) }) +
    fld('l_rec', t('recOpt'), '%', st.rec, { ph: t('optional') }) + '</div></div><div class="card" id="lOut"></div></div>' +
    how(formula('pHs = (9.3 + A + B) − (C + D)') + formula('A = (log<sub>10</sub> TDS − 1) / 10 ; B = −13.12 × log<sub>10</sub>(T°C + 273.15) + 34.55') +
      formula('C = log<sub>10</sub>(Ca as CaCO₃) − 0.4 ; D = log<sub>10</sub>(Alk as CaCO₃) ; LSI = pH − pHs') +
      formula('Concentrate: TDS, Ca, Alk × CF ; pH<sub>c</sub> ≈ pH<sub>f</sub> + log<sub>10</sub>(CF)  (CO₂ passes the membrane)') +
      '<p class="muted">Ca²⁺ × 2.497 = as CaCO₃ ; HCO₃⁻ × 0.820 = as CaCO₃</p>');
  function bar(l1, l2) {
    var p = function (x) { return Math.max(0, Math.min(100, (x + 3) / 6 * 100)); };
    return '<div class="scale" aria-hidden="true"><i style="left:' + p(l1) + '%"></i>' + (l2 != null ? '<i class="c" style="left:' + p(l2) + '%"></i>' : '') +
      ['-3', '-2', '-1', '0', '+1', '+2', '+3'].map(function (s, i) { return '<span style="left:' + (i * 100 / 6) + '%">' + s + '</span>'; }).join('') + '</div>';
  }
  function upd() {
    var o = E.lsi({ ph: num(st.ph), tds: num(st.tds), t: num(st.t), ca: num(st.ca), caUnit: st.caUnit, alk: num(st.alk), alkUnit: st.alkUnit, rec: num(st.rec) });
    if (!o) { $('lOut').innerHTML = '<div class="msg">' + esc(t('waitIn')) + '</div>'; save(); return; }
    var cls = function (b) { return b[0] === 'ok' ? 'good' : b[0]; };
    var h = '<h2>' + esc(t('feedRes')) + '</h2><div class="kpis">' + kpi(t('phs'), fmt(o.phs, 2), '') + kpi(t('lsiV'), (o.lsi > 0 ? '+' : '') + fmt(o.lsi, 2), '', cls(o.band)) + '</div><div class="msg ' + o.band[0] + '">' + esc(t(o.band[1])) + '</div>';
    if (o.conc) {
      var c = o.conc;
      h += '<h2>' + esc(t('concRes')) + ' <span class="tag">CF ' + fmt(c.cf, 2) + '</span></h2><div class="kpis">' + kpi(t('phC'), fmt(c.ph, 2), '') + kpi(t('phs'), fmt(c.phs, 2), '') + kpi(t('lsiV'), (c.lsi > 0 ? '+' : '') + fmt(c.lsi, 2), '', cls(c.band)) + kpi('TDS', fmt(c.tds, 0), 'mg/L') + '</div>' +
        '<div class="msg ' + c.band[0] + '">' + esc(t(c.band[1])) + '</div><div class="msg ' + (c.need === 'none' ? 'ok' : c.need === 'antiscalant' ? 'warn' : 'bad') + '">' + esc(t(c.need === 'none' ? 'needNone' : c.need === 'antiscalant' ? 'needAnti' : 'needAcid')) + '</div>';
    }
    h += bar(o.lsi, o.conc ? o.conc.lsi : null);
    $('lOut').innerHTML = h; save();
  }
  root.oninput = root.onchange = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; upd(); } };
  upd();
};

/* ---------------- 5. SDI ---------------- */
R.sdi = function (root) {
  var st = S.sdi, timer = null, lock = null;
  function T() { return +st.T || 15; }
  function now() { return Date.now(); }
  function mmss(ms, dec) { if (ms < 0) ms = 0; var s = ms / 1000, m = Math.floor(s / 60), r = s - m * 60; return String(m).padStart(2, '0') + ':' + (dec ? r.toFixed(1).padStart(4, '0') : String(Math.floor(r)).padStart(2, '0')); }
  function rig(active) {
    var on = function (k) { return active === k ? 'var(--aqua)' : 'var(--line)'; }, sw = function (k) { return active === k ? 3 : 1.5; };
    return '<svg viewBox="0 0 420 300" role="img" aria-label="SDI rig">' +
      '<path d="M10 60 H330 V150" fill="none" stroke="#1268d3" stroke-width="5"/>' +
      '<text x="10" y="48">' + esc(t('rigFeed')) + '</text>' +
      '<g><path d="M70 50 l20 10 -20 10z M110 50 l-20 10 20 10z" fill="var(--card)" stroke="' + on('valve') + '" stroke-width="' + sw('valve') + '"/><text x="72" y="90">' + esc(t('rigValve')) + '</text></g>' +
      '<g><rect x="150" y="45" width="44" height="30" rx="5" fill="var(--card)" stroke="' + on('reg') + '" stroke-width="' + sw('reg') + '"/><circle cx="172" cy="25" r="16" fill="var(--card)" stroke="' + on('reg') + '" stroke-width="' + sw('reg') + '"/><path d="M172 25 l8 -8" stroke="var(--ink)" stroke-width="2"/><text x="140" y="96">' + esc(t('rigReg')) + '</text><text x="140" y="110">30 psi (2.07 bar)</text></g>' +
      '<g><rect x="300" y="110" width="60" height="40" rx="6" fill="var(--card)" stroke="' + on('holder') + '" stroke-width="' + sw('holder') + '"/><line x1="304" y1="130" x2="356" y2="130" stroke="#ffb21e" stroke-width="3" stroke-dasharray="4 3"/><text x="292" y="126" text-anchor="end">' + esc(t('rigHolder')) + '</text><text x="292" y="140" text-anchor="end">0.45 µm, Ø47 mm</text></g>' +
      '<path d="M330 150 V178" stroke="#16b9e0" stroke-width="3" stroke-dasharray="3 5"><animate attributeName="stroke-dashoffset" from="16" to="0" dur=".6s" repeatCount="indefinite"/></path>' +
      '<g><path d="M300 185 h60 v95 h-60z" fill="color-mix(in srgb,var(--aqua) 12%,var(--card))" stroke="' + on('cyl') + '" stroke-width="' + sw('cyl') + '"/>' +
      (active === 'cyl' ? '<rect x="302" y="278" width="56" height="0" fill="#16b9e0" fill-opacity=".6"><animate attributeName="height" from="0" to="80" dur="20s" repeatCount="indefinite"/><animate attributeName="y" from="278" to="198" dur="20s" repeatCount="indefinite"/></rect>' : '') +
      '<line x1="300" y1="200" x2="312" y2="200" stroke="var(--ink)"/><text x="294" y="204" text-anchor="end">500 mL</text><text x="292" y="250" text-anchor="end">' + esc(t('rigCyl')) + '</text></g></svg>';
  }
  function phaseIdx() { var r = st.run; if (!r) return 0; if (r.tf != null) return 4; if (r.t15 != null) return 3; if (r.ti != null) return 2; return 1; }
  function phases() { var i = phaseIdx(); return '<div class="phase">' + ['ph1', 'ph2', 'ph3', 'ph4', 'ph5'].map(function (k, j) { return '<span class="' + (j === i ? 'on' : j < i ? 'done' : '') + '">' + esc(t(k, { t: T() })) + '</span>'; }).join('') + '</div>'; }
  function guided() {
    var i = phaseIdx(), r = st.run, body = '', act = 'valve';
    if (i === 0) body = '<ol>' + ['prep1', 'prep2', 'prep3', 'prep4'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ol><button class="pri big" id="sStart">' + esc(t('start')) + '</button>';
    else if (i === 1) { act = 'cyl'; body = '<p>' + esc(t('stepT0')) + '</p><div class="clock" id="sw1">00:00.0<small>' + esc(t('sw')) + '</small></div><button class="pri big" id="sGot">' + esc(t('got500')) + '</button>'; }
    else if (i === 2) { act = 'reg'; body = '<p>' + esc(t('stepWait', { t: T() })) + '</p><div class="clock" id="tc">00:00<small>' + esc(t('testClock')) + ' / ' + T() + ':00</small></div>'; }
    else if (i === 3) { act = 'cyl'; body = '<p>' + esc(t('stepT15', { t: T() })) + '</p><div class="clock" id="sw2">00:00.0<small>' + esc(t('sw')) + '</small></div><button class="pri big" id="sGot2">' + esc(t('got500')) + '</button>'; }
    else { act = 'holder'; var s = E.sdi(r.ti / 1000, r.tf / 1000, T()); body = resHtml(s) + '<p class="muted n">Ti ' + mmss(r.ti, true) + ' · Tf ' + mmss(r.tf, true) + '</p>'; }
    if (i > 0) body += '<button id="sReset" type="button">' + esc(t('reset')) + '</button>';
    $('sG').innerHTML = phases() + '<div class="rig"><div>' + rig(act) + '</div><div style="display:grid;gap:10px;align-content:start">' + body + '</div></div>';
    var b;
    if ((b = $('sStart'))) b.onclick = function () { st.run = { t0: now() }; save(); wake(true); guided(); };
    if ((b = $('sGot'))) b.onclick = function () { st.run.ti = now() - st.run.t0; save(); guided(); };
    if ((b = $('sGot2'))) b.onclick = function () { st.run.tf = now() - st.run.t15; save(); wake(false); buzz(); guided(); fillManual(); };
    if ((b = $('sReset'))) b.onclick = function () { st.run = null; save(); wake(false); guided(); };
  }
  function fillManual() { var r = st.run; if (!r || r.tf == null) return; var a = r.ti / 1000, c = r.tf / 1000; st.tiM = String(Math.floor(a / 60)); st.tiS = fix(a % 60, 1); st.tfM = String(Math.floor(c / 60)); st.tfS = fix(c % 60, 1); ['tiM', 'tiS', 'tfM', 'tfS'].forEach(function (k) { $('s_' + k).value = st[k]; }); manual(); }
  function buzz() { try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} }
  function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); else if (!on && lock) { lock.release(); lock = null; } } catch (e) {} }
  function tick() {
    var r = st.run; if (!r) return; var n = now(), el;
    if (r.ti == null && (el = $('sw1'))) el.firstChild.nodeValue = mmss(n - r.t0, true);
    if (r.ti != null && r.t15 == null) {
      if ((el = $('tc'))) el.firstChild.nodeValue = mmss(n - r.t0);
      if (n - r.t0 >= T() * 60000) { r.t15 = r.t0 + T() * 60000; save(); buzz(); guided(); }
    }
    if (r.t15 != null && r.tf == null && (el = $('sw2'))) el.firstChild.nodeValue = mmss(n - r.t15, true);
  }
  function resHtml(s) {
    if (!s) return '<div class="msg">' + esc(t('waitIn')) + '</div>';
    if (s.bad) return '<div class="msg bad">' + esc(t('sdiOrder')) + '</div>';
    var c = s.band[0] === 'ok' ? 'good' : s.band[0] === 'info' ? '' : s.band[0];
    return '<div class="kpis">' + kpi(t('sdiRes') + s.T, fmt(s.sdi, 2), '', c || 'hl') + kpi(t('plug'), fmt(s.p, 1), '%') + '</div><div class="msg ' + s.band[0] + '">' + esc(t(s.band[1], s.band[2])) + '</div>';
  }
  function manual() {
    var a = (num(st.tiM) || 0) * 60 + (num(st.tiS) || 0), b = (num(st.tfM) || 0) * 60 + (num(st.tfS) || 0);
    $('sM').innerHTML = resHtml(a > 0 && b > 0 ? E.sdi(a, b, T()) : null); save();
  }
  root.innerHTML = '<div class="card"><h2>' + esc(t('sdiGuided')) + '</h2><p class="muted">' + esc(t('sdiGuidedP')) + '</p>' +
    '<div class="grid" style="max-width:280px">' + fld('s_T', t('total'), 'min', '', { select: opts([['15', '15'], ['10', '10'], ['5', '5']], st.T) }) + '</div><div id="sG" style="display:grid;gap:12px"></div></div>' +
    '<div class="card"><h2>' + esc(t('manualH')) + '</h2><div class="grid">' + fld('s_tiM', t('ti'), t('min'), st.tiM) + fld('s_tiS', '​', t('sec'), st.tiS) + fld('s_tfM', t('tf'), t('min'), st.tfM) + fld('s_tfS', '​', t('sec'), st.tfS) + '</div><div id="sM"></div></div>' +
    how(formula('P% = (1 − T<sub>i</sub> / T<sub>f</sub>) × 100 ; SDI<sub>T</sub> = P% / T') + '<p>ASTM D4189: 0.45 µm, Ø47 mm, 30 psi (2.07 bar), T = 15 min. ' + (TL.lang === 'ar' ? 'لو الـ P% أكبر من 75 % النتيجة مش صالحة، قصّر الـ T لـ 10 أو 5 دقايق.' : 'If P% is above 75 % the result is not valid; shorten T to 10 or 5 minutes.') + '</p>');
  root.oninput = root.onchange = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; if (k === 'T') guided(); manual(); } };
  guided(); manual();
  if (st.run && st.run.tf == null) wake(true);
  timer = setInterval(tick, 100);
  cleanup = function () { clearInterval(timer); wake(false); };
};

/* ---------------- 6. dosing ---------------- */
var PRESETS = { as: ['Antiscalant', 100, 1.2], hcl: ['HCl 33 %', 33, 1.16], h2so4: ['H2SO4 98 %', 98, 1.84], naoh50: ['NaOH 50 %', 50, 1.52], naoh32: ['NaOH 32 %', 32, 1.35], naocl: ['NaOCl 12.5 %', 12.5, 1.2] };
R.dosing = function (root) {
  var st = S.dosing;
  function pt(p, i) {
    return '<div class="dpt" data-i="' + i + '"><div class="grid">' + fld('p' + i + '_name', t('chem'), '', p.name, { text: 1 }) +
      fld('p' + i + '_preset', t('preset'), '', '', { select: '<option value="">—</option>' + opts(Object.keys(PRESETS).map(function (k) { return [k, PRESETS[k][0]]; }), p.preset) }) +
      fld('p' + i + '_dose', t('dose'), 'mg/L', p.dose) + fld('p' + i + '_conc', t('concP'), '%', p.conc) + fld('p' + i + '_density', t('dens'), 'kg/L', p.density) +
      fld('p' + i + '_sf', t('sf'), '%', p.sf) + fld('p' + i + '_pump', t('pump'), 'L/h', p.pump) + fld('p' + i + '_tank', t('tankL'), 'L', p.tank, { ph: t('optional') }) + '</div>' +
      '<div class="dres" id="pr' + i + '"></div><div class="msgs" id="pm' + i + '"></div>' + (st.pts.length > 1 ? '<button type="button" class="x" data-del="' + i + '" style="justify-self:end;border-color:var(--crit);color:var(--crit)">' + esc(t('del')) + '</button>' : '') + '</div>';
  }
  function build() {
    root.innerHTML = '<div class="card"><div class="rowx"><div style="flex:1 1 200px">' + fld('g_Q', t('globQ'), 'm³/d', st.Q) + '</div><button class="pri" type="button" id="addPt">+ ' + esc(t('addPt')) + '</button></div>' +
      '<p class="muted" style="font-size:.8rem">' + esc(t('densNote')) + '</p></div><div id="pts" style="display:grid;gap:12px">' + st.pts.map(pt).join('') + '</div>' +
      how(formula('kg/d (active) = Q [m³/d] × dose [mg/L] / 1000') + formula('L/d = kg/d / (conc / 100) / density') + formula('actual = L/d × (1 + SF/100) ; set point % = actual L/h / pump capacity L/h × 100'));
    $('addPt').onclick = function () { st.pts.push({ name: t('newChem'), preset: '', dose: '0', conc: '100', density: '1.0', sf: '0', pump: '10', tank: '' }); build(); };
    root.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { st.pts.splice(+b.getAttribute('data-del'), 1); build(); }; });
    upd();
  }
  function upd() {
    var Q = num(st.Q);
    st.pts.forEach(function (p, i) {
      var o = E.dose(Q, { dose: num(p.dose), conc: num(p.conc), density: num(p.density), sf: num(p.sf), pump: num(p.pump), tank: num(p.tank) });
      var el = $('pr' + i); if (!el) return;
      if (!o) { el.innerHTML = '<div><small>' + esc(t('waitIn')) + '</small></div>'; $('pm' + i).innerHTML = ''; return; }
      var c = function (l, v, u) { return '<div><small>' + esc(l) + '</small><b>' + v + ' ' + u + '</b></div>'; };
      el.innerHTML = c(t('theo'), fmt(o.theoLd, 2), 'L/d') + c(t('act', { s: fmt(num(p.sf) || 0, 0) }), fmt(o.actLd, 2), 'L/d') + c(t('lh'), fmt(o.actLh, 3), 'L/h') + c(t('mlmin'), fmt(o.mlMin, 1), 'mL/min') +
        (o.setPct != null ? c(t('setp'), fmt(o.setPct, 1), '%') : '') + c(t('pureKg'), fmt(o.pureKgD, 2), 'kg/d') + c(t('month'), fmt(o.monthL, 0), 'L') + (o.days != null ? c(t('days'), fmt(o.days, 1), t('daysU')) : '');
      var m = [];
      if (o.setPct != null && o.setPct > 90) m.push(['bad', 'setHigh']); else if (o.setPct != null && o.setPct > 0 && o.setPct < 10) m.push(['warn', 'setLow']);
      $('pm' + i).innerHTML = msgs(m);
    });
    save();
  }
  root.oninput = root.onchange = function (e) {
    var id = e.target.id || '';
    if (id === 'g_Q') { st.Q = e.target.value; return upd(); }
    var m = id.match(/^p(\d+)_(\w+)$/); if (!m) return;
    var p = st.pts[+m[1]]; p[m[2]] = e.target.value;
    if (m[2] === 'preset' && PRESETS[p.preset]) { var pr = PRESETS[p.preset]; p.name = pr[0]; p.conc = String(pr[1]); p.density = String(pr[2]); ['name', 'conc', 'density'].forEach(function (k) { $('p' + m[1] + '_' + k).value = p[k]; }); }
    upd();
  };
  build();
};

/* ---------------- 7. MBR ---------------- */
R.mbr = function (root) {
  var st = S.mbr;
  root.innerHTML = '<div class="cols"><div class="card"><div class="grid">' + fld('m_flow', t('mFlow'), 'm³/d', st.flow) + fld('m_streams', t('mStreams'), '', st.streams) + fld('m_flux', t('mFlux'), 'LMH', st.flux) +
    fld('m_areaMod', t('mArea'), 'm²', st.areaMod) + fld('m_sf', t('mSf'), '%', st.sf) + fld('m_peak', t('mPeak'), '×', st.peak, { ph: t('optional') }) + '</div></div><div class="card" id="mO"></div></div>' +
    how(formula('A = (Q / streams) / 24 × 1000 / flux') + formula('modules / stream = ⌈A / A<sub>module</sub> × (1 + SF/100)⌉') + formula('net flux = Q / 24 × 1000 / (modules × A<sub>module</sub>)'));
  function upd() {
    var o = E.mbr({ flow: num(st.flow), streams: num(st.streams), flux: num(st.flux), areaMod: num(st.areaMod), sf: num(st.sf), peak: num(st.peak) });
    $('mO').innerHTML = !o ? '<div class="msg">' + esc(t('waitIn')) + '</div>' : '<div class="kpis">' + kpi(t('mPer'), o.modsPerStream, 'pcs') + kpi(t('mTot'), o.modules, 'pcs', 'hl') + kpi(t('mAreaT'), fmt(o.area, 1), 'm²') +
      kpi(t('mNet'), fmt(o.netFlux, 1), 'LMH') + (o.peakFlux != null ? kpi(t('mPeakF'), fmt(o.peakFlux, 1), 'LMH') : '') + '</div><p class="muted">' + esc(t('mNote')) + '</p>';
    save();
  }
  root.oninput = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; upd(); } };
  upd();
};

/* ---------------- 8. tank ---------------- */
R.tank = function (root) {
  var st = S.tank;
  function build() {
    var f = st.mode === 'cyl' ? fld('k_d', t('dia'), 'm', st.d) + fld('k_h', t('hgt'), 'm', st.h) + fld('k_q', t('q'), 'm³/h', st.q, { ph: t('optional') })
      : st.mode === 'rect' ? fld('k_l', t('len'), 'm', st.l) + fld('k_w', t('wid'), 'm', st.w) + fld('k_h', t('hgt'), 'm', st.h) + fld('k_q', t('q'), 'm³/h', st.q, { ph: t('optional') })
      : fld('k_q', t('q'), 'm³/h', st.q) + fld('k_hrt', t('hrt'), 'h', st.hrt) + fld('k_d', t('dia'), 'm', st.d, { ph: t('optional') });
    root.innerHTML = '<div class="card"><div class="chips" role="group">' + [['cyl', 'tCyl'], ['rect', 'tRect'], ['flow', 'tFlow']].map(function (x) { return '<button type="button" data-m="' + x[0] + '" aria-pressed="' + (st.mode === x[0]) + '">' + esc(t(x[1])) + '</button>'; }).join('') + '</div>' +
      '<div class="grid">' + f + fld('k_fill', t('fill'), '%', st.fill) + '</div></div><div class="card" id="kO"></div>' +
      how(formula('V = π / 4 × D² × H') + formula('V = L × W × H') + formula('V = Q × HRT'));
    root.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { st.mode = b.getAttribute('data-m'); build(); }; });
    upd();
  }
  function upd() {
    var o = E.tank({ mode: st.mode, d: num(st.d), h: num(st.h), l: num(st.l), w: num(st.w), q: num(st.q), hrt: num(st.hrt), fill: num(st.fill) });
    $('kO').innerHTML = !o ? '<div class="msg">' + esc(t('waitIn')) + '</div>' : '<div class="kpis">' + kpi(t('vol'), fmt(o.vol, 2), 'm³', 'hl') + kpi(t('liters'), fmt(o.liters, 0), 'L') +
      (o.useful != null ? kpi(t('useful'), fmt(o.useful, 2), 'm³') : '') + (o.hNeed != null ? kpi(t('hNeed'), fmt(o.hNeed, 2), 'm') : '') + (o.hrt != null ? kpi(t('hrtRes'), fmt(o.hrt, 2), t('hr')) : '') + '</div>';
    save();
  }
  root.oninput = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; upd(); } };
  build();
};

/* ---------------- 9. units ---------------- */
R.units = function (root) {
  var st = S.units, cats = Object.keys(E.UNITS), lastTap = null;
  function units() { return E.UNITS[st.cat].u.map(function (x) { return x[0]; }); }
  function build() {
    var us = units(); if (us.indexOf(st.from) < 0) st.from = us[0]; if (us.indexOf(st.to) < 0) st.to = us[1] || us[0];
    var uo = us.map(function (u) { return [u, u]; });
    root.innerHTML = '<div class="card"><div class="chips" role="group">' + cats.map(function (c) { return '<button type="button" data-c="' + c + '" aria-pressed="' + (st.cat === c) + '">' + esc(t('u_' + c)) + '</button>'; }).join('') + '</div>' +
      '<div class="conv"><div style="display:grid;gap:8px">' + fld('u_from', t('from'), '', '', { select: opts(uo, st.from) }) + fld('u_v', '', '', st.v) + '</div>' +
      '<button type="button" class="sw" id="uSwap" aria-label="' + esc(t('swap')) + '">⇄</button>' +
      '<div style="display:grid;gap:8px">' + fld('u_to', t('to'), '', '', { select: opts(uo, st.to) }) + fld('u_r', '', '', '') + '</div></div>' +
      '<p class="oneline" id="uLine"></p>' + (st.cat === 'concentration' ? '<p class="muted">' + esc(t('concNote')) + '</p>' : '') + '</div>' +
      '<div class="card"><h3 id="uAllH"></h3><div class="eqv" id="uAll"></div></div>';
    root.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { st.cat = b.getAttribute('data-c'); var u = units(); st.from = u[0]; st.to = u[1] || u[0]; build(); }; });
    $('uSwap').onclick = function () { var a = st.from; st.from = st.to; st.to = a; var r = $('u_r').value; if (r) st.v = r; build(); };
    upd();
  }
  function upd(fromResult) {
    var v = num(st.v);
    if (fromResult) { var rv = num($('u_r').value); v = rv == null ? null : E.convert(st.cat, rv, st.to, st.from); st.v = v == null ? '' : E.fmt(v); $('u_v').value = st.v; }
    else { var r = E.convert(st.cat, v, st.from, st.to); if ($('u_r') !== document.activeElement) $('u_r').value = r == null ? '' : E.fmt(r); }
    $('uLine').textContent = '1 ' + st.from + ' = ' + E.fmt(E.convert(st.cat, 1, st.from, st.to)) + ' ' + st.to;
    var base = v == null ? 1 : v;
    $('uAllH').textContent = t('allEq', { v: E.fmt(base), u: st.from });
    $('uAll').innerHTML = units().map(function (u) { return '<button type="button" data-u="' + esc(u) + '" aria-pressed="' + (u === st.to) + '"><span>' + esc(u) + '</span><b>' + E.fmt(E.convert(st.cat, base, st.from, u)) + '</b></button>'; }).join('');
    $('uAll').querySelectorAll('[data-u]').forEach(function (b) { b.onclick = function () { var u = b.getAttribute('data-u'); if (lastTap === u) { TL.copy(b.querySelector('b').textContent); } lastTap = u; st.to = u; $('u_to').value = u; upd(); }; });
    save();
  }
  root.oninput = root.onchange = function (e) {
    var id = e.target.id;
    if (id === 'u_v') { st.v = e.target.value; upd(); } else if (id === 'u_r') upd(true);
    else if (id === 'u_from' || id === 'u_to') { st[id.slice(2)] = e.target.value; upd(); }
  };
  build();
};

/* ---------------- 10. plant 3D ---------------- */
var EQ = [['tank'], ['units'], ['sdi'], ['dosing'], ['sdi'], ['deploy'], ['deploy'], ['recovery'], ['tank'], ['tank']];
R.plant = function (root) {
  var sel = -1;
  root.innerHTML = '<div class="plant"><div class="v3d" id="pl3d"><div class="tbtn"><button type="button" id="plReset" aria-label="Reset view">⟲</button></div>' +
    hint3d([['lgFeed', '#1268d3'], ['lgFilt', '#16b9e0'], ['lgPerm', '#1db57a'], ['lgConc', '#c2561b'], ['lgCip', '#8a99a6']]) + '</div>' +
    '<div style="display:grid;gap:10px;align-content:start"><h3>' + esc(t('plantEq')) + '</h3><div class="eqlist" id="eqL"></div><div class="eqinfo" id="eqI" hidden></div></div></div>';
  function list() {
    $('eqL').innerHTML = EQ.map(function (e, i) { return '<button type="button" data-e="' + i + '" aria-pressed="' + (i === sel) + '"><span class="b">' + (i + 1) + '</span><span>' + esc(t('e' + (i + 1))) + '</span><span class="c">' + icon(TOOLS.filter(function (x) { return x[0] === e[0]; })[0][2]).replace('<svg ', '<svg width="16" height="16" ') + '</span></button>'; }).join('');
    $('eqL').querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-e'), true); }; });
  }
  function pick(i, from) {
    sel = i; list();
    var I = $('eqI'); I.hidden = false;
    I.innerHTML = '<b>' + (i + 1) + '. ' + esc(t('e' + (i + 1))) + '</b><p>' + esc(t('e' + (i + 1) + 'd')) + '</p><a href="#' + EQ[i][0] + '">' + esc(t('openCalc')) + ' ' + esc(t('t_' + EQ[i][0])) + '</a>';
    if (from && plant3d) plant3d.select(i);
  }
  list();
  var box = $('pl3d'), alive = true;
  load3d().then(function (m) {
    if (!alive) return;
    plant3d = m.plant(box, { onPick: function (i) { pick(i, false); } });
    $('plReset').onclick = function () { plant3d.reset(); };
  }).catch(function () { if (alive) box.insertAdjacentHTML('beforeend', '<div class="err">' + esc(t('no3d')) + '</div>'); });
  cleanup = function () { alive = false; if (plant3d) { plant3d.dispose(); plant3d = null; } };
};

/* ---------------- boot ---------------- */
load();
TL.init({ root: '../../', dict: D, title: 'title2', ver: VER, id: 'tools/ro-suite/', onLang: function () { route(); } });
TL.applyLang();
$('verTxt').textContent = 'v' + VER;
$('printBtn').onclick = function () { window.print(); };
window.addEventListener('hashchange', route);
})();
