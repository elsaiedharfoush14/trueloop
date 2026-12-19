/* TrueLoop RO Design Suite — page logic: home, 10 tools, state in localStorage, AR/EN. Calculations live in engine.js (ROE). */
(function () {
'use strict';
var VER = '2026.12.19.4', E = window.ROE, KEY = 'tl_rosuite_v1', WA = 'https://wa.me/966560861304?text=';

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
  t_deploy: 'RO array', d_deploy: 'عدد الـ elements والـ vessels والـ array لتصرف permeate مطلوب، مع مراجعة حدود FilmTec وprojection عنصر بعنصر وskid بالـ 3D.',
  t_vessel: 'Pressure vessels', d_vessel: 'عدد الـ vessels وتوزيعها على الـ stages.',
  t_lsi: 'LSI / S&DSI', d_lsi: 'Langelier للمياه العذبة وStiff & Davis للمياه المالحة (فوق \u206610,000 mg/L\u2069)، للـ feed والـ concentrate، ومحتاج antiscalant ولا acid.',
  t_sdi: 'اختبار SDI', d_sdi: 'Silt density index من أزمنة الفلتر، مع اختبار بخطوات وتايمر.',
  t_dosing: 'جرعات الكيماويات', d_dosing: 'الجرعة بالـ L/d والـ L/h وset point الطلمبة لأي كيماوي، أكتر من نقطة حقن، وجرعة الـ acid لـ pH مطلوب والـ SMBS من الكلور.',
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
  dBig: 'الرقم ده بيطلع أكتر من {v} vessel. راجع الـ design flux ومساحة الـ element (غالبًا في وحدة أو فاصلة غلط).', pvBig: 'راجع الأرقام: الأداة بتقبل لحد {v} vessel ولحد 8 elements في الـ vessel.', drawCap: 'الرسمة بتعرض لحد {v} vessel في الـ stage بس؛ الحسابات على العدد الكامل.',
  dArea: 'اكتب مساحة الـ element وعدد الـ elements في الـ vessel.', dFlux: 'اكتب الـ design flux.', dSplit: '{v} vessels مش كفاية لـ {s} stages.',
  dFluxLow: 'متوسط الـ flux \u2066{j} LMH\u2069 أقل من نطاق التصميم \u2066{a}–{b} LMH\u2069 (محافظ: elements أكتر من اللازم).',
  dFluxHigh: 'متوسط الـ flux \u2066{j} LMH\u2069 أعلى من نطاق التصميم \u2066{a}–{b} LMH\u2069: fouling أسرع، زوّد الـ elements.',
  dFluxOk: 'متوسط الـ flux \u2066{j} LMH\u2069 جوّه نطاق التصميم \u2066{a}–{b} LMH\u2069.',
  dConc: 'الـ concentrate لكل vessel في آخر stage = \u2066{q} m³/h\u2069 (أقل حاجة \u2066{min} m³/h\u2069).',
  dElRec: 'متوسط recovery الـ element ≈ \u2066{e} %\u2069 (أقصى لأول element \u2066{max} %\u2069) — أول element بيبقى أعلى من المتوسط، شوف الـ projection تحت.',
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
  needNone: 'الـ {idx} في الـ concentrate ≤ 0: مش محتاج antiscalant للـ CaCO₃ (معيار FilmTec).', needAnti: 'الـ {idx} في الـ concentrate بين 0 و1.8: محتاج antiscalant (phosphonate أو polymer) بجرعة من برنامج المورّد. الـ SHMP مش منصوح بيه عادة (بيتحلل في التانك ويعمل calcium phosphate).',
  needAcid: 'الـ {idx} في الـ concentrate أكبر من 1.8: الـ antiscalant لوحده غالباً مش كفاية، محتاج acid تقلّل الـ pH + antiscalant (راجع المورّد). الـ H₂SO₄ بيزوّد الـ sulfate: راجع الـ CaSO₄ والـ BaSO₄ في أداة الـ Scaling، ولو قريبين من الحد استخدم HCl.',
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
  e6: 'طلمبة الضغط العالي (HP pump)', e6d: 'بتدّي الضغط اللي يغلب الـ osmotic pressure. ليها حماية low suction pressure وhigh discharge، وبتقوم بـ VFD أو soft starter مع ramp للضغط عشان الأغشية، وحماية overload للموتور. قدرتها والـ kWh/m³ في أداة الـ RO array.',
  e7: 'الـ pressure vessels', e7d: 'فيها الـ RO elements متوزعة على stages. الـ array والـ flux بيتحسبوا هنا.',
  e8: 'خط الـ concentrate وبلف التحكم', e8d: 'البلف ده بيظبط الـ recovery والضغط. الـ recovery = permeate ÷ feed.',
  e9: 'تانك الـ permeate (المنتج)', e9d: 'بيخزن المياه المنتجة، ومنه مياه الـ flushing والـ CIP.',
  e10: 'الـ CIP skid', e10d: 'تانك وطلمبة وفلتر للغسيل الكيماوي للأغشية لما الـ normalized flow يقل 10–15 %.',

  /* new: S&DSI, projection, scale, acid, smbs */
  ionI: 'Ionic strength', ionIph: 'من الـ TDS', sdsiV: 'S&DSI', idxUsed: 'المعتمد',
  idxLsi: 'TDS أقل من \u206610,000 mg/L\u2069: FilmTec بتحكم بالـ LSI.', idxSd: 'TDS فوق \u206610,000 mg/L\u2069: الـ LSI مش صالح هنا، FilmTec بتحكم بالـ Stiff & Davis (S&DSI).',
  iEst: 'الـ ionic strength متقدّر من الـ TDS (\u2066I ≈ {i}\u2069). لو عندك تحليل كامل حطه أو استخدم أداة الـ scaling.',
  t_scale: 'Scaling للأملاح', d_scale: 'تحليل كامل للمياه: ion balance والـ ionic strength وتشبّع CaSO₄ وBaSO₄ وSrSO₄ وCaF₂ والسيليكا، وأقصى recovery من غير antiscalant.',
  scIons: 'التحليل (mg/L)', scRes: 'النتيجة', scSalt: 'الملح', scFeed: 'الـ feed', scConc: 'الـ concentrate', scLim: 'حد FilmTec', scMax: 'أقصى recovery', scNever: 'مش هيوصل', scNow: 'مشبّع من الأول',
  scBal: 'Ion balance', scBalBad: 'الـ ion balance \u2066{b} %\u2069 أكبر من \u20665 %\u2069: التحليل غالباً ناقص أو فيه غلط، راجعه قبل ما تعتمد النتيجة.',
  scTds: 'TDS محسوب', scCc: 'الـ \u2066{i}\u2069 للـ CaCO₃ في الـ concentrate', scOver: '\u2066{s}\u2069 في الـ concentrate عند \u2066{r} %\u2069 من الـ Ksp والحد \u2066{l} %\u2069: محتاج antiscalant أو recovery أقل.',
  scOk: 'كل الأملاح تحت حدود FilmTec عند الـ recovery ده من غير antiscalant.', scLimit: 'أقصى recovery من غير antiscalant ≈ \u2066{r} %\u2069، والملح اللي بيحدده \u2066{s}\u2069.',
  scNote: 'الـ Ksp للـ CaSO₄ والـ BaSO₄ من معادلات USBR لرسومات DuPont، والـ SrSO₄ والـ CaF₂ والسيليكا متقرية من رسومات كتالوج FilmTec. الـ Ksp للـ sulfates والـ CaF₂ عند 25 °C (الحرارة مش بتغيّرهم هنا). السيليكا بأحوط pH بين الـ feed والـ concentrate. الحسبة بتفترض rejection 100 %. الـ Al والـ Fe لازم يكونوا أقل من \u20660.05 mg/L\u2069.',
  dStgAdv: 'FilmTec بيقترح \u2066{s}\u2069 stage لـ recovery \u2066{r} %\u2069 بـ vessels فيها 6 elements (جدول 25/26).', dPerPV: '\u2066{n}\u2069 elements في الـ vessel أكتر من المعتاد (أقصى 8).', pStgFeed: 'الـ feed لكل vessel في stage \u2066{s}\u2069 = \u2066{q} m³/h\u2069 (أقصى \u2066{max}\u2069).', pStgConc: 'الـ concentrate لكل vessel في stage \u2066{s}\u2069 = \u2066{q} m³/h\u2069 (أقل حاجة \u2066{min}\u2069).', pStgOk: 'كل الـ stages جوه حدود الـ feed والـ concentrate لكل vessel.', pVessel: 'الضغط على الـ vessel \u2066{p} bar\u2069 والـ vessel \u2066{psi} psi\u2069 أقصاه \u2066{max} bar\u2069 (سيب هامش للـ trip).', pBwSea: 'element مياه آبار على مياه بحر: مش مناسب، اختار element مياه بحر.', pHot: 'الحرارة \u2066{t} °C\u2069: فوق 35 °C الضغط الأقصى للـ element بيقل، راجع الـ datasheet.', pFf: 'الـ flow factor أكبر من 1: ده element أحسن من الـ datasheet، اتأكد.', pPp: 'ضغط الـ permeate \u2066{p} bar\u2069: FilmTec بينصح بأقل من 0.3 bar إلا لو لازم، وراجع rating الـ permeate port للـ vessel.', pjTemp: 'الحرارة لازم تكون من 1 لـ 45 °C (حدود الأغشية).', pjHyd: 'الـ array ده مش هيعدّي التصرف: الـ ΔP بياكل الضغط كله. زوّد الـ vessels أو قلّل الـ feed.', pjFf: 'الـ flow factor لازم يكون أكبر من صفر.', pjPp: 'ضغط الـ permeate مينفعش يكون سالب.', pVes: 'rating الـ vessel', pVesNone: 'من غير مراجعة', pLoss: 'خسارة المواسير والمحابس بعد الطلمبة', lsiNoScale: 'مفيش ترسيب CaCO₃', scAcidK: 'acid قبل الـ RO', scAcidPh: 'الـ pH بعد الـ acid', scAcidNone: 'من غير acid', scAcidMsg: 'الـ acid \u2066{d} mg/L\u2069 خلّى الـ pH \u2066{p}\u2069. الجدول بعد الـ acid؛ الـ CaSO₄ في الـ concentrate كان \u2066{c0} %\u2069 وبقى \u2066{c1} %\u2069.', acLow: 'pH أقل من 5.5: معظم الـ alkalinity راحت والجرعة بتزيد بسرعة.', acLowAlk: 'فاضل أقل من 10 % alkalinity: التحكم في الـ pH هيبقى مش ثابت.', pumpSmall: 'الطلمبة أصغر من الجرعة × (1 + معامل الأمان): كبّرها.',
  pjH: 'Projection عنصر بعنصر (معادلات FilmTec)', pjP: 'بيحسب ضغط الـ feed والـ flux والـ recovery والـ ΔP لكل element بمعادلات كتالوج FilmTec. ده للمراجعة السريعة ومش بديل عن WAVE.',
  posm: 'الضغط الأسموزي من', posmNa: 'الـ TDS كـ NaCl (أحوط)', posmIons: 'التحليل الكامل في أداة الـ Scaling (أدق)', posmNote: 'الضغط الأسموزي من التحليل الكامل: \u2066π<sub>f</sub> = {p} bar\u2069.', posmNaNote: 'الضغط الأسموزي من الـ TDS كأنه NaCl (\u2066{p} bar\u2069). لو المياه فيها sulfate وcalcium كتير ده بيطلّع الضغط أعلى من الحقيقي؛ دخّل التحليل في أداة الـ Scaling واختار «التحليل الكامل».',
  memb: 'الـ element', ff: 'Flow factor', ffPh: '1 جديد · 0.85 بعد 3 سنين', ppL: 'ضغط الـ permeate', pwH: 'طلمبة الضغط العالي والطاقة', pwS: 'ضغط السحب', pwEp: 'كفاءة الطلمبة', pwEm: 'كفاءة الموتور', pwErd: 'استرجاع الطاقة (ERD)', pwNone: 'من غير ERD', pwPx: 'Isobaric (PX)', pwHp: 'كهرباء طلمبة الـ HP', pwMot: 'موتور الـ HP (IEC)', pwBo: 'كهرباء الـ booster', pwBoM: 'موتور الـ booster', pwSec: 'الطاقة النوعية', pwSave: 'الـ ERD بيوفّر {p} % (من غير ERD: {s} kWh/m³).', pwNote: 'القدرة على عمود الطلمبة + 10 % ومقرّبة لأقرب مقاس IEC. المحسوب هو طلمبة الـ HP (والـ booster) بس، من غير طلمبة التغذية والـ dosing. الموتور الكبير يقوم بـ VFD أو soft starter مع ramp للضغط.', pxMix: 'الـ mixing في الـ PX', pxLub: 'الـ lubrication flow', pwMix: 'الـ mixing في الـ PX بيزوّد ملوحة الـ feed عند الأغشية ⁦{p} %⁩ (داخلة في الـ projection فوق)، والـ lubrication ⁦{l} m³/h⁩ بتطلع مع الـ brine فطلمبة الـ HP بتعوّضها. القيم الافتراضية تقريبية: خد الأرقام من برنامج مصنّع الـ ERD.', npsh: 'NPSH available', npshMsg: 'الـ NPSHa عند سحب الطلمبة ⁦{h} m⁩ (من ضغط السحب ⁦{p} bar g⁩ والحرارة؛ ضغط البخار ⁦{v} bar⁩). لازم يزيد عن الـ NPSHr بتاع الطلمبة عند فلو التشغيل بـ 1 m على الأقل.', npshLow: 'الـ NPSHa ⁦{h} m⁩ بس: خطر cavitation. زوّد ضغط السحب (booster أو feed pump) أو قلّل الفواقد قبل الطلمبة.', pipeH: 'مقاسات المواسير المقترحة', pipeS: 'سحب طلمبة الـ HP', pipeHp: 'الـ HP feed', pipePerm: 'الـ permeate', pipeConc: 'الـ concentrate (HP)', pipeQ: 'الفلو', pipeV: 'السرعة', pipeMax: 'أقصى', pipeNote: 'أصغر مقاس يخلّي السرعة تحت الحد المعتاد في الـ RO. القطر الداخلي Sch 40S لحد DN 300 وstandard wall فوقها؛ راجع الـ schedule الحقيقي والـ pressure class.', matLo: 'الـ concentrate حوالي \u2066{c} mg/L\u2069 (أقل من 7,000): أقل خامة للمواسير الـ HP هي 316L (C < 0.03 %)؛ 316 مقبولة للأجزاء اللي مش ملحومة. (FilmTec 3.15.1)', matHi: 'الـ concentrate حوالي \u2066{c} mg/L\u2069 (أكتر من 7,000): 904L للمواسير والأكواع، و254 SMO أو ما يعادلها (Mo ≥ 6 %) عند الفلانشات والمحابس والطلمبات؛ وفي مياه البحر super duplex هو المعتاد. (FilmTec 3.15.2)', pipeSlow: 'سرعة الـ HP أقل من \u2066{v} m/s\u2069 في مقاس منهم: FilmTec بيطلب سرعة أعلى من كده في الـ stainless عشان الـ passive film؛ خد المقاس الأصغر لو الـ ΔP يسمح.', pBal: 'الـ flux مش متوازن (أول element ÷ متوسط آخر stage = \u2066{r}\u2069). الحلول المعتادة: booster بين الـ stages، أو back-pressure على permeate الـ stage الأولى، أو elements أقل نفاذية في الأول (hybrid)، أو vessels أكتر في آخر stage.', fillCap: 'نسبة الملء أكبر من 100 %: اتحسبت على 100 %.', lsiPh: 'الـ pH برّه 4–11: راجع القراءة (المعادلة مش معمولة للمدى ده).', lsiT: 'الحرارة برّه 0–50 °C: راجع الوحدة (°F؟).', lsiSum: 'الكالسيوم والقلوية (كـ CaCO3) أكبر من ضعف الـ TDS: غالبًا وحدة غلط (mg/L as Ca مقابل as CaCO3) أو الـ TDS ناقص.', lsiTds: 'الـ TDS أعلى من 70,000 mg/L: برّه مدى معادلات الـ S&DSI.', gradeSync: 'اتغيّر الـ grade لـ ⁦{g} bar⁩ على حسب الـ element المختار.', pwBad: 'الكفاءة لازم تكون من 1 لـ 100 % وضغط السحب أقل من ضغط الـ feed.', pjTds: 'TDS الـ feed', pjT: 'الحرارة',
  pjPf: 'ضغط الـ feed عند مدخل الأغشية', pjCp: 'TDS الـ permeate', pjLeadK: 'Flux أول element', pjRecK: 'أعلى recovery لـ element', pjDpK: 'أعلى ΔP لـ vessel', pjPc: 'ضغط الـ concentrate',
  pjBad: 'الضغط المطلوب كبير جداً: الـ array أو الـ element مش مناسبين للتصرف ده.', pjArea: 'مساحة الـ element المختار \u2066{a} m²\u2069 مش زي اللي فوق \u2066{b} m²\u2069، فالـ flux هنا هيختلف.',
  pLead: 'Flux أول element \u2066{j} LMH\u2069 (أقصى \u2066{max} LMH\u2069 حسب FilmTec).', pElRec: 'أعلى recovery لـ element \u2066{e} %\u2069 (أقصى \u2066{max} %\u2069).',
  pDpEl: 'أعلى ΔP لـ element \u2066{d} bar\u2069 (أقصى \u2066{max} bar\u2069).', pDpPV: 'أعلى ΔP لـ vessel \u2066{d} bar\u2069 (أقصى \u2066{max} bar\u2069).', pPress: 'ضغط الـ feed \u2066{p} bar\u2069 والـ element أقصاه \u2066{max} bar\u2069.',
  thEl: 'Element', thFeed: 'Feed m³/h', thPerm: 'Permeate m³/d', thRec: 'Rec %', thFlux: 'Flux LMH', thPin: 'P bar', thDp: 'ΔP bar', thCp: 'Cp mg/L',
  acH: 'جرعة الـ acid لـ pH مطلوب', acP: 'بيحسب الـ acid اللي يحوّل الـ bicarbonate لـ CO₂ لحد الـ pH اللي عايزه.', phNow: 'الـ pH دلوقتي', phTarget: 'الـ pH المطلوب', acidK: 'الـ acid',
  acDose: 'الجرعة (100 %)', acAlk: 'الـ alkalinity بعد', acCo2: 'CO₂ بعد', acSo4: 'زيادة SO₄', acCl: 'زيادة Cl', addAsPt: 'أضفها كنقطة حقن',
  acTarget: 'الـ pH المطلوب لازم يكون أقل من الحالي.', acMeth: 'Davies (مياه عذبة/شروب)', acSea: 'ثوابت مياه البحر (Mehrbach)',
  smH: 'SMBS لإزالة الكلور', smP: 'FilmTec: نظرياً \u20661.34 mg\u2069 SMBS لكل \u20661 mg\u2069 كلور، وعملياً \u20663 mg\u2069. حضّر المحلول بتركيز يكفي: \u206610 %\u2069 أسبوع، \u206620 %\u2069 شهر، \u206630 %\u2069 6 شهور. استخدم SMBS food grade مش cobalt-activated، واحقنه قبل الـ cartridge، واتحكم بالـ ORP (175–200 mV). الكلور بيبوّظ أغشية الـ polyamide.',
  cl2: 'الكلور الحر', smTheo: 'نظري', smPrac: 'عملي (FilmTec)',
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
  t_deploy: 'RO array', d_deploy: 'Elements, vessels and array for a target permeate flow, checked against FilmTec limits, with an element-by-element projection and a 3D skid.',
  t_vessel: 'Pressure vessels', d_vessel: 'Vessel count and arrangement per stage.',
  t_lsi: 'LSI / S&DSI', d_lsi: 'Langelier for fresh water and Stiff & Davis for saline water (above 10,000 mg/L), feed and concentrate, and whether you need antiscalant or acid.',
  t_sdi: 'SDI test', d_sdi: 'Silt density index from filter timings, with a guided, timed test.',
  t_dosing: 'Chemical dosing', d_dosing: 'Dose in L/d and L/h and the pump set point for any chemical, several dosing points, plus acid for a target pH and SMBS from chlorine.',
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
  dBig: 'This gives more than {v} vessels. Check the design flux and element area (probably a unit or decimal-point slip).', pvBig: 'Check the inputs: the tool takes up to {v} vessels and up to 8 elements per vessel.', drawCap: 'The drawing shows up to {v} vessels per stage; the numbers use the full count.',
  dArea: 'Enter the element area and elements per vessel.', dFlux: 'Enter the design flux.', dSplit: '{v} vessels are not enough for {s} stages.',
  dFluxLow: 'Average flux {j} LMH is below the design range {a}–{b} LMH (conservative: more elements than needed).',
  dFluxHigh: 'Average flux {j} LMH is above the design range {a}–{b} LMH: faster fouling, add elements.',
  dFluxOk: 'Average flux {j} LMH is inside the design range {a}–{b} LMH.',
  dConc: 'Concentrate flow per last-stage vessel {q} m³/h (min {min} m³/h).',
  dElRec: 'Average element recovery ≈ {e} % (lead-element max {max} %) — the lead element runs above the average; see the projection below.',
  dPress: 'Feed pressure {p} bar vs element max {max} bar.',
  dFeedPV: 'Feed flow per first-stage vessel {q} m³/h (max {max} m³/h per the FilmTec table).',
  dNote: 'Guideline values only. Confirm the final array with a full projection (e.g. WAVE) and check ΔP stays below 3.5 bar per vessel.',
  skidH: '3D skid', side: 'Side-port', end: 'End-port', drag: 'Drag: orbit · Scroll: zoom',
  lgFeed: 'Feed', lgPerm: 'Permeate', lgConc: 'Concentrate', lgFilt: 'Filtered feed', lgCip: 'CIP', loading3d: 'Loading 3D…', no3d: 'This device has no WebGL; the calculations still work.',
  pvCount: 'Number of vessels', pvTotal: 'Total elements', pvArr: 'Usual stage split', pvSt: '{n} stage', pvNote: 'The usual taper gives the first stage the most vessels (2:1 for 2 stages, 4:2:1 for 3) so the cross-flow velocity stays high at the end of the train.',
  ph: 'pH', tds: 'TDS', temp: 'Temperature', ca: 'Calcium', alk: 'Alkalinity', asCaCO3: 'as CaCO₃', asCa: 'as Ca²⁺', asHCO3: 'as HCO₃⁻', recOpt: 'Recovery (for the concentrate)',
  feedRes: 'Feed', concRes: 'Concentrate', phs: 'pHs', lsiV: 'LSI', waitIn: 'Waiting for inputs…',
  lsiSevereCorr: 'Severe corrosion', lsiSerious: 'Serious corrosion', lsiSlightCorr: 'Slightly corrosive, non-scale forming', lsiBalanced: 'Balanced, pitting corrosion possible', lsiSlightScale: 'Slightly scale forming and corrosive', lsiScale: 'Scale forming, non-corrosive', lsiSevereScale: 'Severe scale forming',
  needNone: 'Concentrate {idx} ≤ 0: no antiscalant needed for CaCO₃ (FilmTec criterion).', needAnti: 'Concentrate {idx} between 0 and 1.8: antiscalant needed (phosphonate or polymer), dosed per the supplier\'s software. SHMP is generally not recommended (it hydrolyses in the tank and can form calcium phosphate).',
  needAcid: 'Concentrate {idx} above 1.8: antiscalant alone is usually not enough; acid to lower the pH plus antiscalant (check with the supplier). H₂SO₄ adds sulfate: check CaSO₄ and BaSO₄ in the Scaling tool, and use HCl if they are near their limits.',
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
  e6: 'High-pressure pump', e6d: 'Delivers the pressure that beats the osmotic pressure. Protected by low suction and high discharge pressure trips; started by a VFD or soft starter with a pressure ramp to spare the membranes, with motor overload protection. Its power and kWh/m³ are in the RO array tool.',
  e7: 'RO pressure vessels', e7d: 'Hold the RO elements arranged in stages. Array and flux are sized here.',
  e8: 'Concentrate line and control valve', e8d: 'This valve sets recovery and pressure. Recovery = permeate ÷ feed.',
  e9: 'Permeate (product) tank', e9d: 'Stores product water; also feeds flushing and the CIP.',
  e10: 'CIP skid', e10d: 'Tank, pump and filter for chemical cleaning when the normalized flow drops 10–15 %.',
  ionI: 'Ionic strength', ionIph: 'from TDS', sdsiV: 'S&DSI', idxUsed: 'used',
  idxLsi: 'TDS below 10,000 mg/L: FilmTec judges by the LSI.', idxSd: 'TDS above 10,000 mg/L: the LSI is not valid here; FilmTec judges by the Stiff & Davis index (S&DSI).',
  iEst: 'Ionic strength estimated from TDS (I ≈ {i}). Enter it if you have a full analysis, or use the scaling tool.',
  t_scale: 'Salt scaling', d_scale: 'Full water analysis: ion balance, ionic strength, CaSO₄, BaSO₄, SrSO₄, CaF₂ and silica saturation, and the highest recovery without antiscalant.',
  scIons: 'Analysis (mg/L)', scRes: 'Result', scSalt: 'Salt', scFeed: 'Feed', scConc: 'Concentrate', scLim: 'FilmTec limit', scMax: 'Max recovery', scNever: 'not reached', scNow: 'saturated already',
  scBal: 'Ion balance', scBalBad: 'Ion balance {b} % is above 5 %: the analysis is probably incomplete or wrong; check it before relying on the result.',
  scTds: 'Calculated TDS', scCc: 'Concentrate CaCO₃ {i}', scOver: '{s} in the concentrate at {r} % of Ksp, limit {l} %: antiscalant needed (or lower recovery).',
  scOk: 'All salts are below the FilmTec limits at this recovery without antiscalant.', scLimit: 'Highest recovery without antiscalant ≈ {r} %, limited by {s}.',
  scNote: 'Ksp for CaSO₄ and BaSO₄ from the USBR fits of the DuPont charts; SrSO₄, CaF₂ and silica read from the FilmTec manual charts. Sulfate and CaF₂ Ksp are at 25 °C (temperature does not change them here). Silica uses the more conservative of the feed and concentrate pH. Assumes 100 % rejection. Al and Fe must stay below 0.05 mg/L.',
  dStgAdv: 'FilmTec suggests {s} stage(s) for {r} % recovery with 6-element vessels (Tables 25/26).', dPerPV: '{n} elements per vessel is more than usual (max 8).', pStgFeed: 'Stage {s} feed per vessel {q} m³/h (max {max}).', pStgConc: 'Stage {s} concentrate per vessel {q} m³/h (min {min}).', pStgOk: 'Every stage is inside the feed and concentrate limits per vessel.', pVessel: 'Vessel inlet {p} bar vs {psi} psi vessel max {max} bar (leave a margin for the trip).', pBwSea: 'Brackish-water element on seawater: not suitable, pick a seawater element.', pHot: 'Temperature {t} °C: above 35 °C the element pressure rating drops, check the data sheet.', pFf: 'Flow factor above 1 means an element better than its data sheet; check it.', pPp: 'Permeate pressure {p} bar: FilmTec advises under 0.3 bar unless needed; check the vessel permeate-port rating.', pjTemp: 'Temperature must be 1 to 45 °C (membrane limits).', pjHyd: 'This array cannot pass the flow: the pressure drop eats all the pressure. Add vessels or cut the feed.', pjFf: 'Flow factor must be above zero.', pjPp: 'Permeate pressure cannot be negative.', pVes: 'Vessel rating', pVesNone: 'No check', pLoss: 'Piping and valve losses after the pump', lsiNoScale: 'No CaCO₃ scaling', scAcidK: 'Acid before the RO', scAcidPh: 'pH after acid', scAcidNone: 'No acid', scAcidMsg: 'Acid {d} mg/L brings the pH to {p}. The table is after acid; concentrate CaSO₄ went from {c0} % to {c1} %.', acLow: 'pH below 5.5: most alkalinity is gone and the dose climbs fast.', acLowAlk: 'Less than 10 % alkalinity left: pH control will be unstable.', pumpSmall: 'Pump smaller than dose × (1 + safety factor): pick a bigger pump.',
  pjH: 'Element-by-element projection (FilmTec equations)', pjP: 'Feed pressure, flux, recovery and ΔP of every element with the FilmTec manual equations. A quick check, not a replacement for WAVE.',
  posm: 'Osmotic pressure from', posmNa: 'TDS as NaCl (conservative)', posmIons: 'Full analysis in the Scaling tool (closer)', posmNote: 'Osmotic pressure from the full analysis: π<sub>f</sub> = {p} bar.', posmNaNote: 'Osmotic pressure from TDS as NaCl ({p} bar). For water rich in sulfate and calcium this overstates the pressure; enter the analysis in the Scaling tool and pick "Full analysis".',
  memb: 'Element', ff: 'Flow factor', ffPh: '1 new · 0.85 after 3 years', ppL: 'Permeate pressure', pwH: 'HP pump and energy', pwS: 'Suction pressure', pwEp: 'Pump efficiency', pwEm: 'Motor efficiency', pwErd: 'Energy recovery (ERD)', pwNone: 'No ERD', pwPx: 'Isobaric (PX)', pwHp: 'HP pump electrical', pwMot: 'HP motor (IEC)', pwBo: 'Booster electrical', pwBoM: 'Booster motor', pwSec: 'Specific energy', pwSave: 'The ERD saves {p} % (no ERD: {s} kWh/m³).', pwNote: 'Shaft power + 10 %, rounded up to the next IEC rating. Covers the HP pump (and booster) only, not the feed or dosing pumps. Start a large motor with a VFD or soft starter and a pressure ramp.', pxMix: 'PX volumetric mixing', pxLub: 'PX lubrication flow', pwMix: 'PX mixing raises the membrane feed salinity by {p} % (included in the projection above); the {l} m³/h lubrication flow leaves with the brine, so the HP pump makes it up. Defaults are typical values: take the real ones from the ERD maker\'s program.', npsh: 'NPSH available', npshMsg: 'NPSHa at the pump suction {h} m (from {p} bar g suction pressure and the feed temperature; vapour pressure {v} bar). Keep it at least 1 m above the pump NPSHr at the duty flow.', npshLow: 'NPSHa only {h} m: cavitation risk. Raise the suction pressure (feed or booster pump) or cut the losses ahead of the pump.', pipeH: 'Suggested pipe sizes', pipeS: 'HP pump suction', pipeHp: 'HP feed', pipePerm: 'Permeate', pipeConc: 'Concentrate (HP)', pipeQ: 'Flow', pipeV: 'Velocity', pipeMax: 'max', pipeNote: 'Smallest size that keeps the velocity under the usual RO limit. Inside diameter Sch 40S up to DN 300, standard wall above; check the real schedule and the pressure class.', matLo: 'Concentrate about {c} mg/L (below 7,000): 316L (C < 0.03 %) is the minimum for the HP pipe; 316 is acceptable for parts that are not welded. (FilmTec 3.15.1)', matHi: 'Concentrate about {c} mg/L (above 7,000): 904L for pipe and bends, and 254 SMO or similar (Mo ≥ 6 %) at flanges, valves and pumps; super duplex is the usual choice on seawater. (FilmTec 3.15.2)', pipeSlow: 'HP velocity below {v} m/s in one of the sizes: FilmTec asks for more than that in stainless pipe to keep the passive film; take the smaller size if the pressure drop allows.', pBal: 'Flux is unbalanced (lead element ÷ last-stage average = {r}). The usual fixes: an interstage booster, permeate back-pressure on stage 1, lower-permeability lead elements (hybrid), or more vessels in the last stage.', fillCap: 'Fill level above 100 %: calculated at 100 %.', lsiPh: 'pH outside 4–11: check the reading (the method is not meant for this range).', lsiT: 'Temperature outside 0–50 °C: check the unit (°F?).', lsiSum: 'Calcium plus alkalinity (as CaCO3) above twice the TDS: probably a unit slip (as Ca vs as CaCO3) or a low TDS.', lsiTds: 'TDS above 70,000 mg/L: outside the S&DSI range.', gradeSync: 'Grade set to {g} bar to match the selected element.', pwBad: 'Efficiencies must be 1 to 100 % and suction below the feed pressure.', pjTds: 'Feed TDS', pjT: 'Temperature',
  pjPf: 'Feed pressure at the membrane inlet', pjCp: 'Permeate TDS', pjLeadK: 'Lead element flux', pjRecK: 'Highest element recovery', pjDpK: 'Highest vessel ΔP', pjPc: 'Concentrate pressure',
  pjBad: 'The pressure needed is too high: the array or element does not suit this flow.', pjArea: 'The selected element area {a} m² differs from the area above ({b} m²), so the flux here differs.',
  pLead: 'Lead element flux {j} LMH (FilmTec max {max} LMH).', pElRec: 'Highest element recovery {e} % (max {max} %).',
  pDpEl: 'Highest element ΔP {d} bar (max {max} bar).', pDpPV: 'Highest vessel ΔP {d} bar (max {max} bar).', pPress: 'Feed pressure {p} bar vs element max {max} bar.',
  thEl: 'Element', thFeed: 'Feed m³/h', thPerm: 'Permeate m³/d', thRec: 'Rec %', thFlux: 'Flux LMH', thPin: 'P bar', thDp: 'ΔP bar', thCp: 'Cp mg/L',
  acH: 'Acid dose for a target pH', acP: 'Acid needed to turn bicarbonate into CO₂ down to the pH you want.', phNow: 'Current pH', phTarget: 'Target pH', acidK: 'Acid',
  acDose: 'Dose (100 %)', acAlk: 'Alkalinity after', acCo2: 'CO₂ after', acSo4: 'SO₄ added', acCl: 'Cl added', addAsPt: 'Add as a dosing point',
  acTarget: 'The target pH must be below the current pH.', acMeth: 'Davies (fresh / brackish water)', acSea: 'Seawater constants (Mehrbach)',
  smH: 'SMBS for dechlorination', smP: 'FilmTec: 1.34 mg SMBS per mg chlorine in theory, 3 mg in practice. Mix the stock to last: 10 % about a week, 20 % a month, 30 % six months. Use food-grade SMBS that is not cobalt-activated, inject it before the cartridge filters and control on ORP (175–200 mV). Chlorine destroys polyamide membranes.',
  cl2: 'Free chlorine', smTheo: 'Theoretical', smPrac: 'Practical (FilmTec)',
  waCta: 'Want someone to check the design?', waMsg: 'Hello TrueLoop, I would like an RO design review: '
}};

/* ---------------- tools list ---------------- */
var TOOLS = [
  ['plant', 'catPlant', 'plant'], ['recovery', 'catRO', 'pct'], ['deploy', 'catRO', 'array'], ['vessel', 'catRO', 'vessel'],
  ['lsi', 'catChem', 'drop'], ['scale', 'catChem', 'crystal'], ['sdi', 'catPre', 'filter'], ['dosing', 'catChem', 'flask'], ['mbr', 'catWW', 'mbr'],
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
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  crystal: '<path d="M12 2l6 5-6 15L6 7z"/><path d="M6 7h12M12 2v20"/>'
};
function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }

/* ---------------- state ---------------- */
var DEF = {
  recovery: { feed: '100', perm: '50', rec: '', conc: '', order: ['perm', 'feed'], tf: '1000', tc: '', trec: '75', torder: ['trec', 'tf'] },
  deploy: { feed: '100', perm: '75', rec: '', conc: '', order: ['perm', 'feed'], flux: '20', area: '37.2', perPV: '6', mode: 'flux', vessels: '', feedType: 'well', stages: '2', last: '', grade: '41', pressure: '', port: 'side', memb: 'BW30-400', ptds: '1500', pt: '25', ff: '1', pp: '0', posm: 'nacl', ps: '2', etaP: '75', etaM: '93', erd: 'none', vpsi: '', loss: '1.5', pxMix: '5', pxLub: '1.5' },
  vessel: { perPV: '6', count: '12' },
  lsi: { ph: '7.6', tds: '1500', t: '25', ca: '180', caUnit: 'caco3', alk: '150', alkUnit: 'caco3', rec: '75', I: '' },
  scale: { ca: '120', mg: '40', na: '300', k: '10', ba: '0.01', sr: '1', hco3: '250', so4: '450', cl: '320', f: '0.5', no3: '10', sio2: '25', co3: '0', ph: '7.5', t: '25', rec: '75', acid: 'none', aph: '6.5' },
  sdi: { T: '15', tiM: '', tiS: '', tfM: '', tfS: '', run: null },
  dosing: { aph: '7.8', atg: '7', aalk: '150', at: '25', atds: '1500', aacid: 'h2so4', cl2: '0.5', Q: '1000', pts: [{ name: 'Antiscalant', preset: '', dose: '5', conc: '100', density: '1.2', sf: '10', pump: '10', tank: '' }] },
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
/* "1,5" -> 1.5 · "1,500" -> 1500 · "١٢٠٫٥" -> 120.5 (same rules as the normalization tool) */
function num(s) {
  if (s === '' || s == null) return null;
  if (typeof s === 'number') return isFinite(s) ? s : null;
  var v = String(s).trim().replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); })
    .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); }).replace(/\u066B/g, '.').replace(/[\s\u066C]/g, '');
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, ''); else if (/^-?\d*,\d+$/.test(v)) v = v.replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v)) return null;
  var x = parseFloat(v); return isFinite(x) ? x : null;
}
function fmt(x, d) { if (x == null || !isFinite(x)) return '–'; return x.toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }); }
function fix(x, d) { if (x == null || !isFinite(x)) return ''; return String(+x.toFixed(d == null ? 2 : d)); }
function fld(id, lab, unit, val, o) {
  o = o || {};
  var inp = o.select ? '<select id="' + id + '">' + o.select + '</select>'
    : '<input id="' + id + '" type="text" ' + (o.text ? '' : 'inputmode="decimal" autocomplete="off" class="numin" ') + 'value="' + esc(val) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.data ? ' ' + o.data : '') + '>';
  return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '" id="w_' + id + '"><span>' + esc(lab) + '<span class="tag2"></span></span><span class="in">' + inp + (unit ? '<span class="u">' + unit + '</span>' : '') + '</span></label>';
}
var DRAW_MAX = 60, SKID_MAX = 24;   // drawing caps (SVG vessels per stage, 3D vessels per stage)
function kpi(lab, val, unit, cls) { return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><small>' + esc(lab) + '</small><b>' + val + (unit ? '<em>' + unit + '</em>' : '') + '</b></div>'; }
// keep a number and its unit on one line in messages (phones wrapped "19" / "%)")
function nb(x) { return String(x).replace(/(\d)\s+(?=(%|LMH|bar|psi|m³\/h|m³|m\/s|mg\/L|µS\/cm|°C|kW|kWh|PV|pcs|mm|m\b|L\/h|L\b))/g, '$1\u00a0'); }
function msgs(list) { return (list || []).map(function (m) { return '<div class="msg ' + m[0] + '">' + esc(nb(t(m[1], m[2]))) + '</div>'; }).join(''); }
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
    fld('d_pressure', t('press'), 'bar g', st.pressure, { ph: t('optional') }) + '</div></div></div>' +
    '<div style="display:grid;gap:16px;align-content:start;min-width:0"><div class="card"><div class="kpis" id="dKpi"></div><div class="msgs" id="dMsg"></div><p class="muted" style="font-size:.8rem">' + esc(t('dNote')) + '</p></div>' +
    '<div class="card"><h2>' + esc(t('pjH')) + '</h2><p class="muted">' + esc(t('pjP')) + '</p><div class="grid">' +
    fld('d_memb', t('memb'), '', '', { select: opts(Object.keys(E.MEMB).map(function (k) { var m = E.MEMB[k]; return [k, k + ' (' + m.s + ' ft²)']; }), st.memb) }) +
    fld('d_posm', t('posm'), '', '', { select: opts([['nacl', t('posmNa')], ['ions', t('posmIons')]], st.posm) }) + fld('d_ptds', t('pjTds'), 'mg/L', st.ptds) + fld('d_pt', t('pjT'), '°C', st.pt) + fld('d_ff', t('ff'), '', st.ff, { ph: t('ffPh') }) + fld('d_pp', t('ppL'), 'bar g', st.pp) +
    fld('d_vpsi', t('pVes'), '', '', { select: opts([['', t('pVesNone')]].concat(E.VESSEL_PSI.map(function (x) { return [String(x), x + ' psi (' + fmt(x / 14.50377, 1) + ' bar)']; })), st.vpsi) }) + '</div>' +
    '<div class="kpis" id="pjK"></div><div class="msgs" id="pjM"></div><div class="tblw" id="pjT"></div>' +
    '<h3 style="margin-top:14px">' + esc(t('pwH')) + '</h3><div class="grid">' + fld('d_ps', t('pwS'), 'bar g', st.ps) + fld('d_loss', t('pLoss'), 'bar', st.loss) + fld('d_etaP', t('pwEp'), '%', st.etaP) + fld('d_etaM', t('pwEm'), '%', st.etaM) +
    fld('d_erd', t('pwErd'), '', '', { select: opts([['none', t('pwNone')], ['px', t('pwPx')]], st.erd) }) + fld('d_pxMix', t('pxMix'), '%', st.pxMix) + fld('d_pxLub', t('pxLub'), '%', st.pxLub) + '</div><div class="kpis" id="pwK"></div><div class="msgs" id="pwM"></div>' +
    '<h3 style="margin-top:14px">' + esc(t('pipeH')) + '</h3><div class="tblw" id="pipeT"></div><p class="muted" style="font-size:.8rem">' + esc(t('pipeNote')) + '</p></div>' +
    '<div class="card"><h2>' + esc(t('skidH')) + ' <span class="tag" id="skTag"></span></h2><div class="v3d" id="sk3d" style="min-height:340px"><div class="tbtn"><button type="button" id="pSide">' + esc(t('side')) + '</button><button type="button" id="pEnd">' + esc(t('end')) + '</button></div>' +
    hint3d([['lgFeed', '#1268d3'], ['lgPerm', '#16b9e0'], ['lgConc', '#c2561b']]) + '</div><p class="muted" id="skCap" hidden>' + esc(t('drawCap', { v: SKID_MAX })) + '</p></div></div></div>' +
    how(formula('N<sub>elements</sub> = Q<sub>permeate</sub> × 1000 / (flux × A<sub>element</sub>)  →  vessels = ⌈N / elements per vessel⌉') +
      formula('actual flux = Q<sub>p</sub> × 1000 / (vessels × n × A)') + formula('element recovery ≈ 1 − (1 − R)<sup>1 / (stages × n)</sup>') +
      formula('Projection: Q<sub>i</sub> = A(π̄) · S · TCF · FF · (P<sub>f</sub> − ΔP<sub>fc</sub>/2 − P<sub>p</sub> − π̄ + π<sub>p</sub>) ; π̄ = π<sub>f</sub> · ½(1 + C<sub>c</sub>/C<sub>f</sub>) · e<sup>0.7 Y</sup> ; ΔP<sub>fc</sub> = 0.01 q<sub>fc</sub><sup>1.7</sup> psi') +
      '<p class="muted">' + (TL.lang === 'ar' ? 'معادلات كتالوج DuPont FilmTec 45-D01504 (Eq. 47–57 و67 و68–70). كل element متظبط إنه يطلّع الـ permeate المكتوب في الـ datasheet عند ظروف الاختبار بتاعته. أقصى feed للـ vessel من جدول 45-D01695.' : 'DuPont FilmTec manual 45-D01504 equations (Eq. 47–57, 67, 68–70). Each element preset is scaled to make its data-sheet permeate at its test conditions. Max feed per vessel from table 45-D01695.') + '</p>' +
      '<p>' + (TL.lang === 'ar' ? 'الـ vessels بتتوزع على الـ stages بنسبة 2:1 أو 4:2:1، والـ concentrate لكل vessel بيتحسب على vessels آخر stage (اللي الـ concentrate بيطلع منها فعلاً). الحدود من جدول DuPont FilmTec لعناصر 8 بوصة حسب نوع المياه.' : 'Vessels are split 2:1 or 4:2:1 over the stages, and concentrate per vessel is taken over the last-stage vessels (where the concentrate actually leaves). Limits from the DuPont FilmTec 8-inch design table by feed source.') + '</p>');
  function upd() {
    flowSolve(st, 'd_');
    $('w_d_flux').hidden = st.mode === 'fix'; $('w_d_vessels').hidden = st.mode !== 'fix'; $('w_d_ptds').hidden = st.posm === 'ions';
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
    var pk = '', pm = '', pt = '';
    if (o.split && o.flows) {
      var ions = null; if (st.posm === 'ions') { ions = {}; SC_IONS.forEach(function (x) { ions[x[0]] = num(S.scale[x[0]]) || 0; }); }
      // isobaric ERD: the mixing raises the salinity the membranes see; the projection runs on the raised value
      var inc = st.erd === 'px' ? E.pxInc(o.flows.feed, o.flows.perm, num(st.pxMix)) || 0 : 0;
      if (ions && inc) Object.keys(ions).forEach(function (k) { ions[k] *= 1 + inc; });
      var tdsIn = st.posm === 'ions' ? null : num(st.ptds), pj = E.project({ memb: st.memb, feed: o.flows.feed, perm: o.flows.perm, tds: tdsIn == null ? null : tdsIn * (1 + inc), ions: ions, t: num(st.pt), stages: o.split, perPV: num(st.perPV), ff: num(st.ff), pp: num(st.pp), feedType: st.feedType, vesselPsi: num(st.vpsi) });
      if (pj && pj.bad) pm = '<div class="msg bad">' + esc(t({ temp: 'pjTemp', hyd: 'pjHyd', ff: 'pjFf', pp: 'pjPp' }[pj.bad] || 'pjBad')) + '</div>';
      else if (pj) {
        var pl = function (key) { var m = pj.msgs.filter(function (x) { return x[1] === key; })[0]; return m ? (m[0] === 'ok' ? 'good' : 'bad') : ''; };
        pk = kpi(t('pjPf'), fmt(pj.pf, 1), 'bar g', 'hl') + kpi(t('pjCp'), fmt(pj.cp, 1), 'mg/L') + kpi(t('pjLeadK'), fmt(pj.lead.flux, 1), 'LMH', pl('pLead')) +
          kpi(t('pjRecK'), fmt(pj.maxRec, 1), '%', pl('pElRec')) + kpi(t('pjDpK'), fmt(pj.maxDpPV, 2), 'bar', pl('pDpPV')) + kpi(t('pjPc'), fmt(pj.pConc, 1), 'bar g');
        pm = msgs(pj.msgs) + '<div class="msg info">' + t(pj.osm === 'ions' ? 'posmNote' : 'posmNaNote', { p: fmt(pj.pif, 2) }) + '</div>' + (Math.abs(pj.area - num(st.area)) > 0.5 ? '<div class="msg info">' + esc(t('pjArea', { a: fmt(pj.area, 1), b: fmt(num(st.area), 1) })) + '</div>' : '');
        pt = '<table class="tbl"><thead><tr>' + ['thEl', 'thFeed', 'thPerm', 'thRec', 'thFlux', 'thPin', 'thDp', 'thCp'].map(function (x) { return '<th>' + esc(t(x)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          pj.els.map(function (e) { return '<tr><td>S' + e.stage + '-' + e.pos + '</td><td>' + fmt(e.feed, 2) + '</td><td>' + fmt(e.permD, 1) + '</td><td>' + fmt(e.rec, 1) + '</td><td>' + fmt(e.flux, 1) + '</td><td>' + fmt(e.pin, 1) + '</td><td>' + fmt(e.dp, 2) + '</td><td>' + fmt(e.cp, 1) + '</td></tr>'; }).join('') + '</tbody></table>';
      }
    }
    var wk = '', wm = '';
    if (pj && !pj.bad) {
      var pw = E.pump({ feed: o.flows.feed, perm: o.flows.perm, pf: pj.pf, pc: pj.pConc, ps: num(st.ps), loss: num(st.loss), etaP: num(st.etaP), etaM: num(st.etaM), erd: st.erd, pxMix: num(st.pxMix), pxLub: num(st.pxLub) });
      if (pw && pw.bad) wm = '<div class="msg bad">' + esc(t('pwBad')) + '</div>';
      else if (pw) {
        wk = kpi(t('pwHp'), fmt(pw.hp.elec, 1), 'kW', 'hl') + kpi(t('pwMot'), pw.hp.motor == null ? '—' : fmt(pw.hp.motor, pw.hp.motor < 1 ? 2 : pw.hp.motor < 10 ? 1 : 0), 'kW') +
          (pw.boost ? kpi(t('pwBo'), fmt(pw.boost.elec, 1), 'kW') + kpi(t('pwBoM'), pw.boost.motor == null ? '—' : fmt(pw.boost.motor, pw.boost.motor < 1 ? 2 : pw.boost.motor < 10 ? 1 : 0), 'kW') : '') +
          kpi(t('pwSec'), fmt(pw.sec, 2), 'kWh/m³');
        wm = (pw.boost ? '<div class="msg info">' + esc(t('pwSave', { p: fmt((1 - pw.sec / pw.secNoErd) * 100, 0), s: fmt(pw.secNoErd, 2) })) + '</div><div class="msg info">' + esc(t('pwMix', { p: fmt(pw.pxInc * 100, 2), l: fmt(pw.lub, 2) })) + '</div>' : '') + '<div class="msg info">' + esc(t('pwNote')) + '</div>';
        var ns = E.npsha(num(st.ps), num(st.pt), num(st.ptds));
        if (ns) { wk += kpi(t('npsh'), fmt(ns.h, 1), 'm', ns.h < 5 ? 'bad' : ''); wm += '<div class="msg ' + (ns.h < 5 ? 'bad' : 'info') + '">' + esc(t(ns.h < 5 ? 'npshLow' : 'npshMsg', { h: fmt(ns.h, 1), p: fmt(num(st.ps), 2), v: fmt(ns.pv, 3) })) + '</div>'; }
      }
    }
    $('pjK').innerHTML = pk; $('pjM').innerHTML = pm; $('pjT').innerHTML = pt; $('pwK').innerHTML = wk; $('pwM').innerHTML = wm;
    $('w_d_pxMix').hidden = $('w_d_pxLub').hidden = st.erd !== 'px';
    var pq = o.flows ? E.pipes(o.flows.feed, o.flows.perm) : null;
    $('pipeT').innerHTML = pq ? '<table class="tbl"><thead><tr><th></th><th>' + esc(t('pipeQ')) + '</th><th>DN</th><th>' + esc(t('pipeV')) + '</th></tr></thead><tbody>' +
      [['suction', 'pipeS', o.flows.feed], ['hp', 'pipeHp', o.flows.feed], ['perm', 'pipePerm', o.flows.perm], ['conc', 'pipeConc', o.flows.feed - o.flows.perm]].map(function (x) {
        var r = pq[x[0]]; return '<tr><td>' + esc(t(x[1])) + '</td><td>' + fmt(x[2], 1) + '\u00a0m³/h</td><td>' + (r.dn ? 'DN\u00a0' + r.dn : '> DN\u00a0600 (ID ' + fmt(r.idNeed, 0) + '\u00a0mm)') + '</td><td>' + fmt(r.v, 2) + '\u00a0m/s <span class="muted">(' + esc(t('pipeMax')) + ' ' + E.VMAX[x[0]] + ')</span></td></tr>';
      }).join('') + '</tbody></table>' : '';
    if (pq) {   // material from the concentrate TDS (projection when it ran, else feed TDS x CF) and the stainless velocity floor
      var ccT = pj && !pj.bad ? pj.cc : (num(st.ptds) > 0 ? num(st.ptds) / (1 - o.flows.perm / o.flows.feed) : null), mt = E.pipeMat(ccT), slow = ['hp', 'conc'].filter(function (k) { return pq[k].dn && pq[k].v < E.VMIN_SS; });
      $('pipeT').innerHTML += (mt ? '<div class="msg info">' + esc(t(mt === 'hi' ? 'matHi' : 'matLo', { c: fmt(ccT, 0) })) + '</div>' : '') + (slow.length ? '<div class="msg warn">' + esc(t('pipeSlow', { v: E.VMIN_SS })) + '</div>' : '');
    }
    $('pSide').setAttribute('aria-pressed', st.port === 'side'); $('pEnd').setAttribute('aria-pressed', st.port === 'end');
    lastCfg = o.split ? { split: o.split.map(function (c) { return Math.min(c, SKID_MAX); }), perPV: Math.min(8, Math.round(num(st.perPV))), port: st.port, dia: num(st.area) < 10 ? 4 : 8 } : null;
    $('skCap').hidden = !(o.split && Math.max.apply(null, o.split) > SKID_MAX);
    clearTimeout(skT); if (lastCfg && skid3d) skT = setTimeout(function () { if (skid3d && lastCfg) skid3d.update(lastCfg); }, 250);
    save();
  }
  var lastCfg = null, skT = 0;
  root.oninput = root.onchange = function (e) {
    var id = e.target.id; if (!id || id.indexOf('d_') !== 0) return;
    var k = id.slice(2);
    if (FK.indexOf(k) >= 0) { if (e.type === 'input') flowInput(st, 'd_', k, e.target.value); }
    else st[k] = e.target.value;
    if (k === 'memb' && E.MEMB[st.memb] && String(E.MEMB[st.memb].grade) !== String(st.grade)) {   // keep the grade check on the chosen element
      st.grade = String(E.MEMB[st.memb].grade); $('d_grade').value = st.grade; TL.toast(t('gradeSync', { g: st.grade }));
    }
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
    if (r.big) { $('vK').innerHTML = ''; $('vA').innerHTML = '<div class="msg bad">' + esc(t('pvBig', { v: E.MAX_PV })) + '</div>'; save(); return; }
    var n = Math.round(num(st.perPV));
    $('vK').innerHTML = kpi(t('pvTotal'), r.total, 'pcs', 'hl') + kpi(t('pvCount'), Math.round(num(st.count)), 'PV') + kpi(t('perPV'), n, 'pcs');
    $('vA').innerHTML = [1, 2, 3].filter(function (s) { return r.arrays[s]; }).map(function (s) { return '<div style="display:grid;gap:6px"><h3>' + esc(t('pvSt', { n: s })) + ' · ' + r.arrays[s].join(' : ') + '</h3>' + (Math.max.apply(null, r.arrays[s]) > DRAW_MAX ? '<p class="muted">' + esc(t('drawCap', { v: DRAW_MAX })) + '</p>' : '') + draw(r.arrays[s].map(function (c) { return Math.min(c, DRAW_MAX); }), n) + '</div>'; }).join('');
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
    fld('l_rec', t('recOpt'), '%', st.rec, { ph: t('optional') }) + fld('l_I', t('ionI'), 'mol/L', st.I, { ph: t('ionIph') }) + '</div></div><div class="card" id="lOut"></div></div>' +
    how(formula('pHs = (9.3 + A + B) − (C + D)') + formula('A = (log<sub>10</sub> TDS − 1) / 10 ; B = −13.12 × log<sub>10</sub>(T°C + 273.15) + 34.55') +
      formula('C = log<sub>10</sub>(Ca as CaCO₃) − 0.4 ; D = log<sub>10</sub>(Alk as CaCO₃) ; LSI = pH − pHs') +
      formula('Concentrate: TDS, Ca, Alk × CF ; pH<sub>c</sub> ≈ pH<sub>f</sub> + log<sub>10</sub>(CF)  (CO₂ passes the membrane)') +
      formula('S&amp;DSI = pH − pHs ; pHs = pCa + pAlk + K(I, T) ; pCa = log<sub>10</sub>(100,087 / Ca as CaCO₃) ; pAlk = log<sub>10</sub>(50,044 / Alk as CaCO₃)') +
      formula('I ≈ 2.5×10⁻⁵ × TDS (brackish) … 2.0×10⁻⁵ × TDS (seawater) ; I<sub>c</sub> = I<sub>f</sub> × CF') +
      '<p class="muted">Ca²⁺ × 2.497 = as CaCO₃ ; HCO₃⁻ × 0.820 = as CaCO₃. ' + (TL.lang === 'ar' ? 'الـ K من رسمة FilmTec (Figure 20)، والحكم بالـ LSI تحت \u206610,000 mg/L\u2069 وبالـ S&DSI فوقها (كتالوج DuPont FilmTec 45-D01504).' : 'K from the FilmTec chart (Figure 20); LSI is used below 10,000 mg/L and S&DSI above (DuPont FilmTec manual 45-D01504).') + '</p>');
  function bar(l1, l2) {
    var p = function (x) { return Math.max(0, Math.min(100, (x + 3) / 6 * 100)); };
    return '<div class="scale" aria-hidden="true"><i style="left:' + p(l1) + '%"></i>' + (l2 != null ? '<i class="c" style="left:' + p(l2) + '%"></i>' : '') +
      ['-3', '-2', '-1', '0', '+1', '+2', '+3'].map(function (s, i) { return '<span style="left:' + (i * 100 / 6) + '%">' + s + '</span>'; }).join('') + '</div>';
  }
  function upd() {
    var o = E.lsi({ ph: num(st.ph), tds: num(st.tds), t: num(st.t), ca: num(st.ca), caUnit: st.caUnit, alk: num(st.alk), alkUnit: st.alkUnit, rec: num(st.rec), I: num(st.I) });
    if (!o) { $('lOut').innerHTML = '<div class="msg">' + esc(t('waitIn')) + '</div>'; save(); return; }
    var cls = function (b) { return b[0] === 'ok' ? 'good' : b[0]; };
    var sg = function (x) { return (x > 0 ? '+' : '') + fmt(x, 2); };
    var pair = function (x, idx) { // LSI and S&DSI KPIs, the one FilmTec uses for this TDS marked
      var useSd = idx === 'sdsi' && x.sd, b = useSd ? x.sd.band : x.band;
      return kpi(t('lsiV') + (useSd ? '' : ' · ' + t('idxUsed')), sg(x.lsi), '', useSd ? '' : cls(x.band)) +
        (x.sd ? kpi(t('sdsiV') + (useSd ? ' · ' + t('idxUsed') : '') + ' (K ' + fmt(x.sd.K, 2) + ')', sg(x.sd.v), '', useSd ? cls(x.sd.band) : '') : '') + '<!--' + b[1] + '-->';
    };
    var fb = o.index === 'sdsi' && o.sd ? o.sd.band : o.band;
    var h = '<h2>' + esc(t('feedRes')) + '</h2><div class="kpis">' + kpi(t('phs'), fmt(o.index === 'sdsi' && o.sd ? o.sd.phs : o.phs, 2), '') + pair(o, o.index) + '</div>' +
      '<div class="msg ' + fb[0] + '">' + esc(t(fb[1])) + '</div><div class="msg info">' + esc(t(o.index === 'sdsi' ? 'idxSd' : 'idxLsi')) + '</div>' +
      (o.warn || []).map(function (w) { return '<div class="msg warn">' + esc(t(w)) + '</div>'; }).join('');
    if (o.conc) {
      var c = o.conc, cb = c.index === 'sdsi' && c.sd ? c.sd.band : c.band, idxN = c.index === 'sdsi' ? 'S&DSI' : 'LSI';
      h += '<h2>' + esc(t('concRes')) + ' <span class="tag">CF ' + fmt(c.cf, 2) + '</span></h2><div class="kpis">' + kpi(t('phC'), fmt(c.ph, 2), '') + pair(c, c.index) + kpi('TDS', fmt(c.tds, 0), 'mg/L') + kpi(t('ionI'), fmt(c.I, 3), 'mol/L') + '</div>' +
        '<div class="msg ' + cb[0] + '">' + esc(t(cb[1])) + '</div><div class="msg ' + (c.need === 'none' ? 'ok' : c.need === 'antiscalant' ? 'warn' : 'bad') + '">' + esc(t(c.need === 'none' ? 'needNone' : c.need === 'antiscalant' ? 'needAnti' : 'needAcid', { idx: idxN })) + '</div>' +
        (c.index !== o.index ? '<div class="msg info">' + esc(t(c.index === 'sdsi' ? 'idxSd' : 'idxLsi')) + '</div>' : '');
    }
    if (o.Iest && o.I) h += '<p class="muted" style="font-size:.8rem">' + esc(t('iEst', { i: fmt(o.I, 4) })) + '</p>';
    var v1 = o.index === 'sdsi' && o.sd ? o.sd.v : o.lsi, v2 = o.conc ? o.conc.decide : null;
    h += bar(v1, v2);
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

/* ---------------- 4b. salt scaling ---------------- */
var SC_IONS = [['ca', 'Ca²⁺'], ['mg', 'Mg²⁺'], ['na', 'Na⁺'], ['k', 'K⁺'], ['ba', 'Ba²⁺'], ['sr', 'Sr²⁺'], ['hco3', 'HCO₃⁻'], ['co3', 'CO₃²⁻'], ['so4', 'SO₄²⁻'], ['cl', 'Cl⁻'], ['f', 'F⁻'], ['no3', 'NO₃⁻'], ['sio2', 'SiO₂']];
var SC_SALT = [['caso4', 'CaSO₄'], ['baso4', 'BaSO₄'], ['srso4', 'SrSO₄'], ['caf2', 'CaF₂'], ['sio2', 'SiO₂']];
R.scale = function (root) {
  var st = S.scale;
  root.innerHTML = '<div class="cols"><div class="card"><h2>' + esc(t('scIons')) + '</h2><div class="grid">' + SC_IONS.map(function (x) { return fld('c_' + x[0], x[1], 'mg/L', st[x[0]]); }).join('') + '</div><div class="grid">' +
    fld('c_ph', t('ph'), '', st.ph) + fld('c_t', t('temp'), '°C', st.t) + fld('c_rec', t('rec'), '%', st.rec) +
    fld('c_acid', t('scAcidK'), '', '', { select: opts([['none', t('scAcidNone')], ['h2so4', 'H₂SO₄'], ['hcl', 'HCl']], st.acid || 'none') }) + fld('c_aph', t('scAcidPh'), '', st.aph) + '</div></div><div class="card" id="cOut"></div></div>' +
    how(formula('I = ½ Σ m<sub>i</sub> z<sub>i</sub>² ; CF = 1 / (1 − Y) ; I<sub>c</sub> = I<sub>f</sub> × CF') + formula('IP<sub>c</sub> = [Ca][SO₄] × CF² ; [Ca][F]² × CF³ (mol/L) ; saturation = IP<sub>c</sub> / K<sub>sp</sub>(I<sub>c</sub>)') +
      formula('SiO₂ limit = (76.0 + 2.089 T) × f(pH<sub>c</sub>) ; pH<sub>c</sub> ≈ pH<sub>f</sub> + log<sub>10</sub> CF') +
      '<p class="muted">' + esc(t('scNote')) + '</p><p class="muted">DuPont FilmTec 45-D01504 §2.4.3–2.4.7 (Fig. 21–26) · USBR WQeval documentation.</p>');
  function upd() {
    var ions = {}; SC_IONS.forEach(function (x) { ions[x[0]] = num(st[x[0]]) || 0; });
    var o = E.scale({ ions: ions, ph: num(st.ph), t: num(st.t), rec: num(st.rec), acid: st.acid && st.acid !== 'none' ? { type: st.acid, ph: num(st.aph) } : null });
    if (!o) { $('cOut').innerHTML = '<div class="msg">' + esc(t('waitIn')) + '</div>'; save(); return; }
    var w = o.feed, f = o.f, c = o.c, h = '<div class="kpis">' + kpi(t('ionI'), fmt(w.I, 4), 'mol/L') + kpi(t('scBal'), fmt(w.bal, 1), '%', Math.abs(w.bal) > 5 ? 'warn' : 'good') + kpi(t('scTds'), fmt(w.tds, 0), 'mg/L') +
      (c ? kpi(t('cfTxt'), fmt(c.cf, 2), '×') + kpi(t('scCc', { i: c.ccIndex === 'sdsi' ? 'S&DSI' : 'LSI' }), (c.cc > 0 ? '+' : '') + fmt(c.cc, 2), '', c.cc > 0 ? 'warn' : 'good') : '') + '</div>';
    var m = [];
    if (Math.abs(w.bal) > 5) m.push(['warn', 'scBalBad', { b: fmt(w.bal, 1) }]);
    if (o.acid && o.raw && o.raw.c && c) m.push(['info', 'scAcidMsg', { d: fmt(o.acid.dose, 1), p: fmt(num(st.aph), 2), c0: fmt(o.raw.c.caso4.ratio * 100, 0), c1: fmt(c.caso4.ratio * 100, 0) }]);
    h += '<div class="tblw"><table class="tbl"><thead><tr><th>' + esc(t('scSalt')) + '</th><th>' + esc(t('scFeed')) + ' %</th>' + (c ? '<th>' + esc(t('scConc')) + ' %</th>' : '') + '<th>' + esc(t('scLim')) + ' %</th><th>' + esc(t('scMax')) + '</th></tr></thead><tbody>';
    var worst = null;
    SC_SALT.forEach(function (x) {
      var k = x[0], lim = E.SALT_LIMIT[k] * 100, mr = o.maxRec[k], fr = f[k].ratio * 100, cr = c ? c[k].ratio * 100 : null;
      if (mr != null && (worst == null || mr < worst.r)) worst = { r: mr, s: x[1] };
      if (cr != null && cr > lim) m.push(['bad', 'scOver', { s: x[1], r: fmt(cr, 0), l: fmt(lim, 0) }]);
      h += '<tr' + (cr != null && cr > lim ? ' class="bad"' : '') + '><td>' + x[1] + '</td><td>' + fmt(fr, 1) + '</td>' + (c ? '<td>' + fmt(cr, 1) + '</td>' : '') + '<td>' + fmt(lim, 0) + '</td><td>' + (mr == null ? esc(t('scNever')) : mr === 0 ? esc(t('scNow')) : fmt(mr, 1) + ' %') + '</td></tr>';
    });
    var mc = o.maxRec.cc; if (mc != null && (worst == null || mc < worst.r)) worst = { r: mc, s: 'CaCO₃' };
    h += '<tr><td>CaCO₃ (' + (c && c.ccIndex === 'sdsi' ? 'S&DSI' : 'LSI') + ' &lt; 0)</td><td>' + fmt(o.f.cc, 2) + '</td>' + (c ? '<td>' + fmt(c.cc, 2) + '</td>' : '') + '<td>0</td><td>' + (mc == null ? esc(t('scNever')) : mc === 0 ? esc(t('scNow')) : fmt(mc, 1) + ' %') + '</td></tr></tbody></table></div>';
    if (c && !m.some(function (x) { return x[1] === 'scOver'; }) && !(c.cc > 0)) m.push(['ok', 'scOk']);
    if (worst) m.push(['info', 'scLimit', { r: fmt(worst.r, 1), s: worst.s }]);
    $('cOut').innerHTML = h + '<div class="msgs">' + msgs(m) + '</div>'; save();
  }
  root.oninput = root.onchange = function (e) { var k = (e.target.id || '').slice(2); if (k in st) { st[k] = e.target.value; upd(); } };
  upd();
};

/* ---------------- 6. dosing ---------------- */
var PRESETS = { as: ['Antiscalant', 100, 1.2], hcl: ['HCl 33 %', 33, 1.16], h2so4: ['H2SO4 98 %', 98, 1.84], naoh50: ['NaOH 50 %', 50, 1.52], naoh32: ['NaOH 32 %', 32, 1.35], naocl: ['NaOCl 12.5 % w/v (10.4 wt% av. Cl₂)', 10.4, 1.2], smbs: ['SMBS 10 %', 10, 1.07] };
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
      '<div class="cols"><div class="card"><h2>' + esc(t('acH')) + '</h2><p class="muted">' + esc(t('acP')) + '</p><div class="grid">' + fld('a_aph', t('phNow'), '', st.aph) + fld('a_atg', t('phTarget'), '', st.atg) +
      fld('a_aalk', t('alk') + ' (' + t('asCaCO3') + ')', 'mg/L', st.aalk) + fld('a_at', t('temp'), '°C', st.at) + fld('a_atds', t('tds'), 'mg/L', st.atds) +
      fld('a_aacid', t('acidK'), '', '', { select: opts([['h2so4', 'H₂SO₄'], ['hcl', 'HCl']], st.aacid) }) + '</div><div id="aOut"></div></div>' +
      '<div class="card"><h2>' + esc(t('smH')) + '</h2><p class="muted">' + esc(t('smP')) + '</p><div class="grid">' + fld('a_cl2', t('cl2'), 'mg/L', st.cl2) + '</div><div id="sOut"></div></div></div>' +
      how(formula('kg/d (active) = Q [m³/d] × dose [mg/L] / 1000') + formula('L/d = kg/d / (conc / 100) / density') + formula('actual = L/d × (1 + SF/100) ; set point % = actual L/h / pump capacity L/h × 100') +
        formula('Acid: Alk = C<sub>T</sub>(α₁ + 2α₂) + [OH⁻] − [H⁺] with C<sub>T</sub> constant ; dose = (Alk<sub>now</sub> − Alk<sub>target</sub>) × 49.04 (H₂SO₄) or 36.46 (HCl) mg/meq') +
        '<p class="muted">' + (TL.lang === 'ar' ? 'ثوابت الكربونات Plummer & Busenberg مع Davies للمياه العذبة، وثوابت Mehrbach لمياه البحر (ملوحة فوق 20 g/kg). اتراجعت على معادلة ASTM D3739. الـ SMBS من كتالوج FilmTec §2.6.3.' : 'Carbonate constants of Plummer & Busenberg with Davies activities for fresh water, Mehrbach constants for seawater (salinity above 20 g/kg). Checked against the ASTM D3739 calculation. SMBS from the FilmTec manual §2.6.3.') + '</p>');
    function addPt(preset, dose) { var pr = PRESETS[preset]; st.pts.push({ name: pr[0], preset: preset, dose: fix(dose, 2), conc: String(pr[1]), density: String(pr[2]), sf: '10', pump: '10', tank: '' }); build(); }
    root.onclick = function (e) {
      var b = e.target.closest && e.target.closest('[data-add]'); if (!b) return;
      var kind = b.getAttribute('data-add');
      if (kind === 'acid') { var a = acid(); if (a && a.dose) addPt(st.aacid === 'hcl' ? 'hcl' : 'h2so4', a.dose); }
      else { var sm = E.smbs(num(st.cl2)); if (sm) addPt('smbs', sm.dose); }
    };
    $('addPt').onclick = function () { st.pts.push({ name: t('newChem'), preset: '', dose: '0', conc: '100', density: '1.0', sf: '0', pump: '10', tank: '' }); build(); };
    root.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { st.pts.splice(+b.getAttribute('data-del'), 1); build(); }; });
    upd();
  }
  function acid() { return E.acidDose({ ph: num(st.aph), target: num(st.atg), alk: num(st.aalk), t: num(st.at), tds: num(st.atds), acid: st.aacid }); }
  function helpers() {
    var a = acid(), c = function (l, v, u) { return '<div><small>' + esc(l) + '</small><b>' + v + ' ' + u + '</b></div>'; };
    $('aOut').innerHTML = !a ? '<div class="msg">' + esc(t('waitIn')) + '</div>' : a.bad ? '<div class="msg bad">' + esc(t('acTarget')) + '</div>' :
      '<div class="dres">' + c(t('acDose'), fmt(a.dose, 1), 'mg/L') + c(t('acAlk'), fmt(a.alkAfter, 0), 'mg/L CaCO₃') + c(t('acCo2'), fmt(a.co2After, 1), 'mg/L') +
      (a.so4Add ? c(t('acSo4'), fmt(a.so4Add, 1), 'mg/L') : c(t('acCl'), fmt(a.clAdd, 1), 'mg/L')) + '</div><p class="muted" style="font-size:.8rem">' + esc(t(a.method === 'sea' ? 'acSea' : 'acMeth')) + ' · pK₁ ' + fmt(a.pK1, 2) + ' · pK₂ ' + fmt(a.pK2, 2) + '</p>' + msgs((a.warn || []).map(function (x) { return ['warn', x === 'low' ? 'acLow' : 'acLowAlk']; })) +
      '<button type="button" class="pri" data-add="acid">+ ' + esc(t('addAsPt')) + '</button>';
    var sm = E.smbs(num(st.cl2));
    $('sOut').innerHTML = !sm ? '<div class="msg">' + esc(t('waitIn')) + '</div>' : '<div class="dres">' + c(t('smTheo'), fmt(sm.theo, 2), 'mg/L') + c(t('smPrac'), fmt(sm.dose, 2), 'mg/L') + '</div>' +
      '<button type="button" class="pri" data-add="smbs">+ ' + esc(t('addAsPt')) + '</button>';
  }
  function upd() {
    helpers();
    var Q = num(st.Q);
    st.pts.forEach(function (p, i) {
      var o = E.dose(Q, { dose: num(p.dose), conc: num(p.conc), density: num(p.density), sf: num(p.sf), pump: num(p.pump), tank: num(p.tank) });
      var el = $('pr' + i); if (!el) return;
      if (!o) { el.innerHTML = '<div><small>' + esc(t('waitIn')) + '</small></div>'; $('pm' + i).innerHTML = ''; return; }
      var c = function (l, v, u) { return '<div><small>' + esc(l) + '</small><b>' + v + ' ' + u + '</b></div>'; };
      el.innerHTML = c(t('theo'), fmt(o.theoLd, 2), 'L/d') + c(t('act', { s: fmt(num(p.sf) || 0, 0) }), fmt(o.actLd, 2), 'L/d') + c(t('lh'), fmt(o.actLh, 3), 'L/h') + c(t('mlmin'), fmt(o.mlMin, 1), 'mL/min') +
        (o.setPct != null ? c(t('setp'), fmt(o.setPct, 1), '%') : '') + c(t('pureKg'), fmt(o.pureKgD, 2), 'kg/d') + c(t('month'), fmt(o.monthL, 0), 'L') + (o.days != null ? c(t('days'), fmt(o.days, 1), t('daysU')) : '');
      var m = [];
      if (o.small) m.push(['bad', 'pumpSmall']);
      if (o.setPct != null && o.setPct > 90) m.push(['bad', 'setHigh']); else if (o.setPct != null && o.setPct > 0 && o.setPct < 10) m.push(['warn', 'setLow']);
      $('pm' + i).innerHTML = msgs(m);
    });
    save();
  }
  root.oninput = root.onchange = function (e) {
    var id = e.target.id || '';
    if (id === 'g_Q') { st.Q = e.target.value; return upd(); }
    if (id.indexOf('a_') === 0) { if (e.type === 'change' && e.target.tagName !== 'SELECT') return; st[id.slice(2)] = e.target.value; return upd(); }   // no re-render on blur: it would swap the button being clicked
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
      (o.useful != null ? kpi(t('useful'), fmt(o.useful, 2), 'm³') : '') + (o.hNeed != null ? kpi(t('hNeed'), fmt(o.hNeed, 2), 'm') : '') + (o.hrt != null ? kpi(t('hrtRes'), fmt(o.hrt, 2), t('hr')) : '') + '</div>' + (o.fillCap ? '<div class="msg warn">' + esc(t('fillCap')) + '</div>' : '');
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
      '<div class="conv"><div style="display:grid;gap:8px">' + fld('u_from', t('from'), '', '', { select: opts(uo, st.from) }) + fld('u_v', '', '', st.v, { data: 'aria-label="' + esc(t('from')) + '"' }) + '</div>' +
      '<button type="button" class="sw" id="uSwap" aria-label="' + esc(t('swap')) + '">⇄</button>' +
      '<div style="display:grid;gap:8px">' + fld('u_to', t('to'), '', '', { select: opts(uo, st.to) }) + fld('u_r', '', '', '', { data: 'aria-label="' + esc(t('to')) + '"' }) + '</div></div>' +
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
var EQ = [['tank'], ['deploy'], ['sdi'], ['dosing'], ['sdi'], ['deploy'], ['deploy'], ['recovery'], ['tank'], ['tank']];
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
