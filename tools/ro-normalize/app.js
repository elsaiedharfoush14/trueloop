/* TrueLoop RO Normalize - UI. Data model in localStorage (KEY), routes in the hash (#/projects, #/logs?p=..., ...).
   Calculations: engine.js (RONorm). Excel in: assets/xlsx-lite.js via TLO.readFile; Excel out: xlsx-out.js. */
(function () {
'use strict';
var VER = '2026.12.19.4', KEY = 'tl_ronorm_v1', UIKEY = 'tl_ronorm_ui';
var D = {
 ar: {
  short: 'RO Normalize', title: 'أداء محطات الـ RO والـ Normalization',
  intro: 'سجّل قراءات المحطة كل يوم، وشوف الـ permeate flow والـ salt passage والـ ΔP بعد تصحيح الحرارة والضغط والملوحة (ASTM D4516)، واعرف إمتى محتاج CIP. البيانات كلها على جهازك.',
  foot: 'البيانات في المتصفح ده بس · الحساب على جهازك',
  nav_home: 'الرئيسية', nav_projects: 'المشاريع', nav_logs: 'القراءات اليومية', nav_dash: 'الداشبورد', nav_mem: 'الأغشية', nav_cons: 'الاستهلاك اليومي', nav_arr: 'الـ Array والسيريالات',
  hub_projects: 'المحطة، الـ array، الغشاء ونقطة المرجع (baseline)', hub_logs: 'إدخال القراءات، استيراد Excel، Template، إعادة الحساب',
  hub_dash: 'الترند بعد الـ normalization، حدود الغسيل، ومحتاج CIP ولا لأ', hub_mem: 'مواصفات الـ elements وثابت الـ TCF',
  hub_cons: 'كيماويات، إنتاج، كهربا، تحاليل التانكات — إجمالي كل شهر', hub_arr: 'الـ stages والـ vessels وأماكن الـ elements، بالسيريال والباركود',
  local: 'البيانات دي متخزنة في المتصفح ده على الجهاز ده بس — مفيش سيرفر. لو اتمسحت بيانات المتصفح أو غيّرت الجهاز هتضيع، فنزّل Backup كل فترة.',
  lastBackup: 'آخر Backup: {d}', never: 'لسه ما اتعملش', dataH: 'بياناتك', backup: 'نزّل Backup (JSON)', restore: 'استرجع Backup',
  restored: 'اترجعت البيانات من الـ Backup', undoRestore: 'رجّع اللي كان قبل الاسترجاع', badFile: 'الملف ده مش Backup بتاع الأداة دي',
  exportAll: 'كل البيانات Excel', demo: 'جرّب ببيانات مثال (ضغطة واحدة)', demoRm: 'شيل بيانات المثال', demoLoaded: 'اتحملت بيانات المثال',
  wipe: 'امسح كل البيانات', sure: 'اضغط تاني للتأكيد', wiped: 'اتمسح كل حاجة', storageFull: 'مساحة التخزين في المتصفح خلصت — نزّل Backup وامسح قراءات قديمة',
  howH: 'إزاي بنحسب (ASTM D4516)',
  // projects
  newProject: '+ مشروع جديد', search: 'دوّر بالاسم أو الكود أو الشركة…', sortBy: 'ترتيب', s_mod: 'آخر تعديل', s_new: 'الأحدث إنشاءً', s_name: 'اسم المحطة', s_code: 'الكود', s_comp: 'نسبة الاكتمال',
  noProjects: 'مفيش مشاريع لسه. اعمل مشروع جديد، أو جرّب بيانات المثال من الرئيسية.', projH: 'مشروع', editProject: 'تعديل المشروع',
  f_name: 'اسم المحطة *', f_code: 'كود المحطة', f_company: 'الشركة / العميل', f_location: 'الموقع', f_water: 'نوع مياه الـ Feed',
  w_bw: 'Brackish (آبار)', w_sw: 'Seawater', w_surf: 'Surface water', w_ter: 'Tertiary / reuse', w_oth: 'تاني',
  f_mem: 'الغشاء (من قاعدة الأغشية)', none: '— مش محدد —', f_epv: 'Elements في كل vessel', f_array: 'Vessels في كل stage (مثلاً 2:1)', f_total: 'إجمالي الـ elements',
  f_base: 'تاريخ المرجع (baseline)', f_baseHint: 'أول قراءة سليمة في اليوم ده أو بعده = المرجع. غالباً أول أيام التشغيل أو بعد تغيير الأغشية.',
  f_refMode: 'المرجع', ref_log: 'قراءة من السجل (تاريخ المرجع)', ref_man: 'ظروف مرجع يدوي (design / التسليم)', refH: 'ظروف المرجع اليدوي',
  advH: 'إعدادات الحساب', f_tdsFac: 'معامل TDS/EC (mg/L لكل µS/cm)', f_osm: 'kπ للنموذج الخطي (bar لكل 1000 mg/L عند 25°C)', f_dpexp: 'أُس تصحيح الـ ΔP (FilmTec: 1.7)', f_osmModel: 'حساب الضغط الأسموزي', osm_ft: 'معادلة FilmTec (موصى بيها)', osm_lin: 'خطي بمعامل kπ',
  f_cfc: 'تركيز Feed-Concentrate المتوسط', cfc_auto: 'أوتوماتيك', cfc_log: 'Log-mean من الـ recovery', cfc_arith: 'متوسط حسابي (محتاج EC الـ concentrate)',
  limH: 'حدود الغسيل (% مقارنة بالمرجع)', l_watch: 'خلي بالك', l_act: 'نظّف', f_notes: 'ملاحظات',
  save: 'احفظ', cancel: 'إلغاء', edit: 'تعديل', del: 'امسح', saved: 'اتحفظ', deleted: 'اتمسح', required: 'اكتب {f}', close: 'اقفل',
  logsN: '{n} قراءة', lastLog: 'آخر قراءة {d}', open_dash: 'الداشبورد', open_logs: 'القراءات', open_arr: 'الـ Array', projDel: 'هيتمسح المشروع وقراءاته واستهلاكه وسيريالاته',
  st_ok: 'سليم', st_watch: 'خلي بالك', st_act: 'محتاج CIP', st_none: 'مفيش بيانات',
  // logs
  filter: 'المشروع', all: 'كل المشاريع', addLog: '+ قراءة جديدة', import: 'استيراد Excel / CSV', template: 'Template', excel: 'Excel', recalc: 'إعادة الحساب للكل',
  recalcDone: 'اتحسب {n} قراءة، و{m} ناقصة بيانات', noLogs: 'مفيش قراءات. ضيف قراءة أو استورد ملف Excel (نزّل الـ Template الأول).',
  th_proj: 'المشروع', th_time: 'التاريخ والوقت', th_rec: 'المسجّل', th_tf: 'الحرارة / الفلو', th_ec: 'EC (F/P)', th_p: 'الضغط (F/C/P)', th_q: 'pH / SDI / NTU', th_norm: 'Normalized مقابل المرجع',
  more: 'اعرض أكتر ({n} فاضلين)', incomplete: 'ناقص: {f}', pickProject: 'اختار المشروع الأول (أو اعمل مشروع)', ndpBad: 'الـ NDP طالع سالب — راجع الضغوط والـ EC', badSensor: 'عطل جهاز قياس: {f} بيقرا صفر أو سالب', badRange: 'الحرارة برّه 0–45 °C (اتكتبت بالـ °F؟)', badPress: 'ضغط الـ concentrate أعلى من ضغط الـ feed أو ضغط الـ permeate سالب (tags مبدّلة أو psi؟)', wFlow: 'الـ flow مش متوازن: Qf − Qp − Qc أكتر من 5 % — راجع الفلوميترات', wSalt: 'ميزان الأملاح مش مقفول (أكتر من 5 %) — راجع أجهزة الـ EC', wPp: 'ضغط الـ permeate مش متسجل؛ اتاخد آخر قيمة',
  impDone: 'اتستورد {n} قراءة جديدة، {u} اتحدثت، {s} صف اتساب', impNone: 'مفيش صفوف اتعرفت. استخدم الـ Template.', impNeedProj: 'اختار المشروع من الفلتر، أو حط عمود Project code في الملف',
  logH: 'قراءة', editLog: 'تعديل القراءة', f_proj: 'المشروع *', f_date: 'التاريخ *', f_time: 'الوقت', f_rec: 'المسجّل',
  g_gen: 'عام', g_flow: 'الفلو (m³/h) — اكتب 2 من 3', g_wq: 'الملوحة — EC أو TDS', g_p: 'الضغوط (bar g — gauge)', g_pre: 'الـ Pretreatment',
  f_t: 'حرارة الـ Feed (°C) *', f_qf: 'Feed flow', f_qp: 'Permeate flow *', f_qc: 'Concentrate flow', f_ecf: 'Feed EC @25 °C (µS/cm)', f_ecp: 'Permeate EC @25 °C (µS/cm)',
  f_ecc: 'Concentrate EC @25 °C (µS/cm) — اختياري', f_tdsf: 'Feed TDS (mg/L)', f_tdsp: 'Permeate TDS (mg/L)', f_pf: 'Feed P *', f_pc: 'Concentrate P *', f_pp: 'Permeate P', storageNear: 'البيانات وصلت {mb} MB من حوالي 5 MB مسموحة في المتصفح: اعمل backup وامسح القراءات القديمة.', f_pi: 'Interstage P (stage 1 out) — اختياري', wPi: 'الضغط بين الـ stages مش بين الـ feed والـ concentrate (اتجاهله)', stDp: 'Stage {s}: {v} bar ({d} %)', why_ndpS: 'الـ ΔP في stage {s} طالع {v} %', f_tdsFacP: 'معامل TDS/EC للـ permeate (فاضي = نفس الـ feed؛ غالبًا 0.45–0.55)', f_tdsFacC: 'معامل TDS/EC للـ concentrate (فاضي = نفس الـ feed؛ غالبًا 0.70–0.80)',
  f_ph: 'pH', f_sdi: 'SDI', f_ntu: 'Turbidity (NTU)', f_cip: 'اتعمل CIP قبل القراءة دي', preview: 'الحساب', prevNeed: 'لسه ناقص: {f}', refIs: 'دي قراءة المرجع',
  // dashboard
  range: 'الفترة', r30: '30 يوم', r90: '90 يوم', r180: '6 شهور', rall: 'الكل', verdictQ: 'محتاج CIP؟',
  v_ok_h: 'لأ — الأغشية سليمة', v_ok: 'القيم بعد الـ normalization جوه الحدود مقارنة بالمرجع. كمّل المتابعة اليومية.',
  v_watch_h: 'قرّب — خطّط للـ CIP', v_watch: 'فيه مؤشر قرّب من حد الغسيل: {why}. خطط للـ CIP الجاي وراجع الـ pretreatment (SDI، ΔP الـ cartridge filter، جرعة الـ antiscalant).',
  v_act_h: 'أيوه — اعمل CIP', v_act: 'عدّينا حد الغسيل: {why}.',
  why_npf: 'الـ permeate flow نازل {v} %', why_nsp: 'الـ salt passage طالع {v} %', why_ndp: 'الـ ΔP طالع {v} %', and: ' و',
  v_nspOnly: 'زيادة الـ salt passage من غير ما الفلو يقل ممكن تكون O-ring أو تلف في الغشاء — اعمل probing قبل الغسيل.',
  v_ndpOnly: 'زيادة الـ ΔP لوحدها غالباً fouling أو scaling في أول stage أو انسداد — راجع الـ cartridge filters والـ feed spacer.',
  vsBase: 'مقارنة بالمرجع بعد تصحيح الحرارة والضغط والملوحة', latest: 'آخر قراءة {d}', baseline: 'المرجع', baseTxt: 'المرجع: {d} · {t} °C · Qp {q} m³/h', manualRef: 'ظروف يدوية',
  npf: 'Normalized permeate flow', nsp: 'Normalized salt passage', ndp: 'Normalized ΔP', rawFlow: 'الفعلي {v} m³/h', rejTxt: 'Rejection {v} %', rawDp: 'الفعلي {v} bar',
  ctxH: 'للسياق (قيم فعلية)', c_temp: 'Feed temperature', c_pf: 'Feed pressure', c_rec: 'Recovery', flux: 'Flux',
  tblH: 'جدول القيم بعد الـ normalization', noData: 'مفيش قراءات سليمة للمشروع ده لسه. ضيف قراءات من «القراءات اليومية».', skippedN: '{n} قراءة اتسابت لأن بياناتها ناقصة',
  watchL: 'خلي بالك {v}', actL: 'CIP {v}', baseL: 'المرجع', noProj: 'مفيش مشاريع. اعمل مشروع أو جرّب بيانات المثال.', changeVs: 'التغيير', unitL: 'الوحدة',
  // membranes
  newMem: '+ غشاء جديد', memSearch: 'دوّر بالموديل أو الشركة…', memH: 'غشاء', editMem: 'تعديل الغشاء',
  memNote: 'الصفوف اللي عليها «مثال» قيم نموذجية لفئة الـ element، مش datasheet حقيقي — راجع الـ datasheet بتاع الـ element بتاعك وعدّلها أو امسحها.',
  example: 'مثال', m_model: 'الموديل *', m_maker: 'الشركة المصنعة', m_area: 'المساحة', m_areaFt: 'المساحة (ft²)', m_areaM: 'المساحة (m²)', m_flow: 'Permeate flow',
  m_gpd: 'Permeate flow (GPD)', m_m3d: 'Permeate flow (m³/d)', m_rej: 'Stabilized rejection (%)', m_test: 'ظروف الاختبار', m_testP: 'ضغط الاختبار (bar)', m_testTds: 'TDS الاختبار (mg/L)',
  m_testT: 'حرارة الاختبار (°C)', m_testRec: 'Recovery الاختبار (%)', m_maxP: 'أقصى ضغط (bar)', m_k: 'ثابت الـ TCF، K (Kelvin)', m_kHint: 'فاضي = 2640 من 25°C وفوق، و3020 تحت 25°C',
  m_dims: 'الأبعاد', m_note: 'ملاحظة / المصدر (رقم الـ datasheet)', exportJson: 'JSON', importMem: 'استيراد (JSON / Excel)', memInUse: 'مستخدم في {n} مشروع', noMem: 'مفيش أغشية.',
  memImp: 'اتضاف {n} غشاء، {u} اتحدث', defK: 'افتراضي',
  // consumption
  t_chem: 'كيماويات', t_prod: 'إنتاج', t_elec: 'كهربا', t_feed: 'تحليل تانك الـ Feed', t_tank: 'تحليل تانك المنتج', fieldCfg: 'إعداد الأعمدة', addEntry: '+ إدخال جديد',
  month: 'الشهر', allMonths: 'كل الشهور', monthly: 'إجمالي كل شهر', days: 'أيام', sumL: 'مجموع', avgL: 'متوسط', entries: 'الإدخالات', noEntries: 'مفيش إدخالات في التاب ده.',
  addField: '+ عمود', fLabel: 'اسم العمود', fUnit: 'الوحدة', fAgg: 'الشهري', dupDay: 'فيه إدخال لنفس اليوم — اتحدّث', sec: 'SEC (kWh لكل m³ منتج — كل العدادات المسجلة)', entryH: 'إدخال', cfgH: 'أعمدة تاب «{t}»',
  // array
  arrNote: 'لكل مشروع: كل stage فيها vessels، وكل vessel فيها elements. اكتب السيريال أو امسح الباركود؛ Enter ينقل للخانة اللي بعدها (مناسب لـ scanner).',
  arrSearch: 'دوّر باسم المشروع أو الكود…', serialSearch: 'دوّر بالسيريال في كل المشاريع…', complete: 'مكتمل {p} %', stage: 'Stage {n}', vessel: 'Vessel {n}',
  scan: 'امسح', scanTitle: 'وجّه الكاميرا على الباركود', noScan: 'مسح الباركود بالكاميرا مش مدعوم في المتصفح ده — اكتب السيريال أو استخدم scanner بيكتب.',
  camErr: 'مقدرناش نفتح الكاميرا: {e}', bulkDate: 'تاريخ تركيب للخانات الفاضية', apply: 'طبّق', dupSn: 'متكرر', noArray: 'حدد الـ array وعدد الـ elements في المشروع الأول.',
  snFound: '{n} نتيجة', snNone: 'مفيش سيريال كده', exportSn: 'Excel السيريالات', installDate: 'تاريخ التركيب', serial: 'السيريال', position: 'المكان', filled: '{a} من {b}', scanned: 'اتقرا: {s}',
  allArr: '← كل المشاريع'
 },
 en: {
  short: 'RO Normalize', title: 'RO Plant Performance & Normalization',
  intro: 'Log daily plant readings, see permeate flow, salt passage and ΔP corrected for temperature, pressure and salinity (ASTM D4516), and know when CIP is due. All data stays on your device.',
  foot: 'data stays in this browser · calculated on your device',
  nav_home: 'Hub', nav_projects: 'Projects', nav_logs: 'Daily logs', nav_dash: 'Dashboard', nav_mem: 'Membranes', nav_cons: 'Daily consumption', nav_arr: 'Array & serials',
  hub_projects: 'Plant, array, membrane and the baseline', hub_logs: 'Enter readings, Excel import, template, recalculate',
  hub_dash: 'Normalized trends, cleaning triggers and whether CIP is due', hub_mem: 'Element specs and the TCF constant',
  hub_cons: 'Chemicals, production, power, tank analyses — monthly totals', hub_arr: 'Stages → vessels → elements, serials and barcodes',
  local: 'This data is stored only in this browser on this device — there is no server. Clearing browser data or changing device loses it, so download a backup regularly.',
  lastBackup: 'Last backup: {d}', never: 'never', dataH: 'Your data', backup: 'Download backup (JSON)', restore: 'Restore backup',
  restored: 'Data restored from the backup', undoRestore: 'Undo the restore', badFile: 'This file is not a backup of this tool',
  exportAll: 'All data to Excel', demo: 'Try it with example data (one click)', demoRm: 'Remove example data', demoLoaded: 'Example data loaded',
  wipe: 'Delete all data', sure: 'Tap again to confirm', wiped: 'Everything deleted', storageFull: 'Browser storage is full — download a backup and delete old logs',
  howH: 'How it is calculated (ASTM D4516)',
  newProject: '+ New project', search: 'Search by name, code or company…', sortBy: 'Sort', s_mod: 'Recently modified', s_new: 'Recently created', s_name: 'Plant name', s_code: 'Code', s_comp: 'Completion %',
  noProjects: 'No projects yet. Create one, or try the example data from the hub.', projH: 'Project', editProject: 'Edit project',
  f_name: 'Plant name *', f_code: 'Plant code', f_company: 'Company / client', f_location: 'Location', f_water: 'Feed water type',
  w_bw: 'Brackish (well)', w_sw: 'Seawater', w_surf: 'Surface water', w_ter: 'Tertiary / reuse', w_oth: 'Other',
  f_mem: 'Membrane (from the database)', none: '— not set —', f_epv: 'Elements per vessel', f_array: 'Vessels per stage (e.g. 2:1)', f_total: 'Total elements',
  f_base: 'Baseline (reference) date', f_baseHint: 'The first valid log on or after this date is the reference. Usually the first days after start-up or a membrane change.',
  f_refMode: 'Reference', ref_log: 'A logged day (baseline date)', ref_man: 'Manual reference conditions (design / handover)', refH: 'Manual reference conditions',
  advH: 'Calculation settings', f_tdsFac: 'TDS/EC factor (mg/L per µS/cm)', f_osm: 'kπ for the linear model (bar per 1000 mg/L at 25 °C)', f_dpexp: 'ΔP correction exponent (FilmTec: 1.7)', f_osmModel: 'Osmotic pressure model', osm_ft: 'FilmTec equation (recommended)', osm_lin: 'Linear with kπ',
  f_cfc: 'Feed-concentrate average concentration', cfc_auto: 'Automatic', cfc_log: 'Log-mean from recovery', cfc_arith: 'Arithmetic mean (needs concentrate EC)',
  limH: 'Cleaning triggers (% vs baseline)', l_watch: 'Watch', l_act: 'Clean', f_notes: 'Notes',
  save: 'Save', cancel: 'Cancel', edit: 'Edit', del: 'Delete', saved: 'Saved', deleted: 'Deleted', required: 'Enter {f}', close: 'Close',
  logsN: '{n} logs', lastLog: 'last log {d}', open_dash: 'Dashboard', open_logs: 'Logs', open_arr: 'Array', projDel: 'Deletes the project with its logs, consumption and serials',
  st_ok: 'Healthy', st_watch: 'Watch', st_act: 'CIP due', st_none: 'No data',
  filter: 'Project', all: 'All projects', addLog: '+ Add log entry', import: 'Import Excel / CSV', template: 'Template', excel: 'Excel', recalc: 'Recalculate all',
  recalcDone: '{n} logs calculated, {m} with missing data', noLogs: 'No logs. Add one or import an Excel file (download the template first).',
  th_proj: 'Project', th_time: 'Date & time', th_rec: 'Recorder', th_tf: 'Temp / flow', th_ec: 'EC (F/P)', th_p: 'Pressure (F/C/P)', th_q: 'pH / SDI / NTU', th_norm: 'Normalized vs baseline',
  more: 'Show more ({n} left)', incomplete: 'missing: {f}', pickProject: 'Pick a project first (or create one)', ndpBad: 'NDP comes out negative — check pressures and EC', badSensor: 'Instrument fault: {f} reads zero or negative', badRange: 'Temperature outside 0–45 °C (typed in °F?)', badPress: 'Concentrate pressure at or above feed pressure, or negative permeate pressure (swapped tags or psi?)', wFlow: 'Flows do not balance: Qf − Qp − Qc is over 5 % — check the flowmeters', wSalt: 'Salt balance does not close (over 5 %) — check the EC meters', wPp: 'Permeate pressure not logged; the last value was used',
  impDone: '{n} new logs imported, {u} updated, {s} rows skipped', impNone: 'No rows recognised. Use the template.', impNeedProj: 'Pick the project in the filter, or add a Project code column to the file',
  logH: 'Log entry', editLog: 'Edit log entry', f_proj: 'Project *', f_date: 'Date *', f_time: 'Time', f_rec: 'Recorder',
  g_gen: 'General', g_flow: 'Flows (m³/h) — any 2 of 3', g_wq: 'Salinity — EC or TDS', g_p: 'Pressures (bar g — gauge)', g_pre: 'Pretreatment',
  f_t: 'Feed temperature (°C) *', f_qf: 'Feed flow', f_qp: 'Permeate flow *', f_qc: 'Concentrate flow', f_ecf: 'Feed EC @25 °C (µS/cm)', f_ecp: 'Permeate EC @25 °C (µS/cm)',
  f_ecc: 'Concentrate EC @25 °C (µS/cm) — optional', f_tdsf: 'Feed TDS (mg/L)', f_tdsp: 'Permeate TDS (mg/L)', f_pf: 'Feed P *', f_pc: 'Concentrate P *', f_pp: 'Permeate P', storageNear: 'Saved data is {mb} MB of the ~5 MB a browser allows: make a backup and delete old logs.', f_pi: 'Interstage P (stage 1 out) — optional', wPi: 'Interstage pressure is not between feed and concentrate (ignored)', stDp: 'Stage {s}: {v} bar ({d} %)', why_ndpS: 'stage {s} ΔP is up {v} %', f_tdsFacP: 'Permeate TDS/EC factor (blank = feed factor; often 0.45–0.55)', f_tdsFacC: 'Concentrate TDS/EC factor (blank = feed factor; often 0.70–0.80)',
  f_ph: 'pH', f_sdi: 'SDI', f_ntu: 'Turbidity (NTU)', f_cip: 'CIP done before this reading', preview: 'Result', prevNeed: 'still missing: {f}', refIs: 'this is the reference log',
  range: 'Period', r30: '30 days', r90: '90 days', r180: '6 months', rall: 'All', verdictQ: 'Is cleaning due?',
  v_ok_h: 'No — membranes are healthy', v_ok: 'Normalized values are within the limits against the baseline. Keep logging daily.',
  v_watch_h: 'Soon — plan a CIP', v_watch: 'A trigger is getting close: {why}. Plan the next CIP and check pretreatment (SDI, cartridge filter ΔP, antiscalant dose).',
  v_act_h: 'Yes — clean now', v_act: 'A cleaning trigger is passed: {why}.',
  why_npf: 'permeate flow is down {v} %', why_nsp: 'salt passage is up {v} %', why_ndp: 'ΔP is up {v} %', and: ' and ',
  v_nspOnly: 'A salt passage rise without flow loss can also be an O-ring leak or membrane damage — probe the vessels before cleaning.',
  v_ndpOnly: 'A ΔP rise on its own usually means fouling or scaling in the first stage or a blockage — check the cartridge filters and feed spacers.',
  vsBase: 'against the baseline, corrected for temperature, pressure and salinity', latest: 'Latest log {d}', baseline: 'Baseline', baseTxt: 'Baseline: {d} · {t} °C · Qp {q} m³/h', manualRef: 'manual conditions',
  npf: 'Normalized permeate flow', nsp: 'Normalized salt passage', ndp: 'Normalized ΔP', rawFlow: 'actual {v} m³/h', rejTxt: 'Rejection {v} %', rawDp: 'actual {v} bar',
  ctxH: 'Context (actual values)', c_temp: 'Feed temperature', c_pf: 'Feed pressure', c_rec: 'Recovery', flux: 'Flux',
  tblH: 'Normalized data table', noData: 'No valid logs for this project yet. Add logs under “Daily logs”.', skippedN: '{n} logs skipped because data is missing',
  watchL: 'watch {v}', actL: 'CIP {v}', baseL: 'baseline', noProj: 'No projects. Create one or try the example data.', changeVs: 'Change', unitL: 'Unit',
  newMem: '+ New spec', memSearch: 'Search model or maker…', memH: 'Membrane', editMem: 'Edit membrane',
  memNote: 'Rows marked “example” hold typical values for that element class, not a real datasheet — check your element’s datasheet and edit or delete them.',
  example: 'example', m_model: 'Model *', m_maker: 'Manufacturer', m_area: 'Active area', m_areaFt: 'Active area (ft²)', m_areaM: 'Active area (m²)', m_flow: 'Permeate flow',
  m_gpd: 'Permeate flow (GPD)', m_m3d: 'Permeate flow (m³/d)', m_rej: 'Stabilized rejection (%)', m_test: 'Test conditions', m_testP: 'Test pressure (bar)', m_testTds: 'Test TDS (mg/L)',
  m_testT: 'Test temperature (°C)', m_testRec: 'Test recovery (%)', m_maxP: 'Max pressure (bar)', m_k: 'TCF constant K (kelvin)', m_kHint: 'empty = 2640 at 25 °C and above, 3020 below 25 °C',
  m_dims: 'Dimensions', m_note: 'Note / source (datasheet number)', exportJson: 'JSON', importMem: 'Import (JSON / Excel)', memInUse: 'used by {n} project(s)', noMem: 'No membranes.',
  memImp: '{n} membranes added, {u} updated', defK: 'default',
  t_chem: 'Chemical', t_prod: 'Production', t_elec: 'Electrical', t_feed: 'Analysis feed tank', t_tank: 'Analysis product tank', fieldCfg: 'Field config', addEntry: '+ Add entry',
  month: 'Month', allMonths: 'All months', monthly: 'Monthly totals', days: 'days', sumL: 'sum', avgL: 'average', entries: 'Entries', noEntries: 'No entries in this tab.',
  addField: '+ Column', fLabel: 'Column name', fUnit: 'Unit', fAgg: 'Monthly', dupDay: 'An entry for that day existed — updated', sec: 'SEC (kWh per m³ product — all logged meters)', entryH: 'Entry', cfgH: 'Columns of “{t}”',
  arrNote: 'Per project: stages → vessels → element positions. Type the serial or scan the barcode; Enter jumps to the next position (handy with a scanner).',
  arrSearch: 'Search project name or code…', serialSearch: 'Search a serial in all projects…', complete: '{p} % complete', stage: 'Stage {n}', vessel: 'Vessel {n}',
  scan: 'Scan', scanTitle: 'Point the camera at the barcode', noScan: 'Camera barcode scanning is not supported in this browser — type the serial or use a keyboard scanner.',
  camErr: 'Could not open the camera: {e}', bulkDate: 'Install date for empty dates', apply: 'Apply', dupSn: 'duplicate', noArray: 'Set the array and elements per vessel in the project first.',
  snFound: '{n} found', snNone: 'No such serial', exportSn: 'Serials to Excel', installDate: 'Install date', serial: 'Serial', position: 'Position', filled: '{a} of {b}', scanned: 'Read: {s}',
  allArr: '← All projects'
 }
};

/* ---------- helpers ---------- */
var E = RONorm, $ = TL.$, num = E.num;
var t = function (k, v) { return TL.t(k, v); };
var esc = function (s) { return TL.esc(s == null ? '' : String(s)); };
function f(v, d) { return v == null || !isFinite(v) ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
function sg(v, d) { return v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + f(Math.abs(v), d); }
function N(s) { return '<span class="n">' + s + '</span>'; }
function uid(p) { return (p || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
function nowIso() { return new Date().toISOString(); }
var MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
function dShort(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? (+m[3]) + ' ' + MON[TL.lang][+m[2] - 1] : esc(iso); }
function mLong(ym) { var m = /^(\d{4})-(\d\d)/.exec(ym || ''); return m ? MON[TL.lang][+m[2] - 1] + ' ' + m[1] : esc(ym); }
var LVL_ICON = { ok: '✓', watch: '!', act: '▲' };
function pill(l) { return l ? '<span class="pill ' + l + '">' + LVL_ICON[l] + ' ' + t('st_' + l) + '</span>' : '<span class="pill">' + t('st_none') + '</span>'; }

/* ---------- data ---------- */
var S0 = RONORM_SAMPLE;
function blank() { return { v: 1, projects: [], logs: [], membranes: S0.membranes(), cons: { fields: S0.fields(), rows: [] }, arrays: {}, meta: {} }; }
function fix(d) {
  var b = blank();
  ['projects', 'logs', 'membranes'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = k === 'membranes' ? b.membranes : []; });
  d.cons = d.cons || b.cons; d.cons.fields = d.cons.fields || b.cons.fields; d.cons.rows = d.cons.rows || [];
  Object.keys(b.cons.fields).forEach(function (k) { if (!Array.isArray(d.cons.fields[k])) d.cons.fields[k] = b.cons.fields[k]; });
  d.arrays = d.arrays && typeof d.arrays === 'object' ? d.arrays : {}; d.meta = d.meta || {}; d.v = 1;
  /* ids and field keys go into attributes and links: a shared backup must not be able to inject markup */
  var obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };
  ['projects', 'logs', 'membranes'].forEach(function (k) { d[k] = d[k].filter(obj); });
  d.cons.rows = Array.isArray(d.cons.rows) ? d.cons.rows.filter(obj) : [];
  d.projects.concat(d.logs, d.membranes, d.cons.rows).forEach(function (r) { ['id', 'projectId', 'membraneId'].forEach(function (f) { if (r[f] != null) r[f] = sid(r[f]); }); if (r.tab != null && ['chem', 'prod', 'elec', 'feed', 'tank'].indexOf(r.tab) < 0) r.tab = 'chem'; });
  Object.keys(d.cons.fields).forEach(function (tb) { d.cons.fields[tb] = d.cons.fields[tb].filter(obj); d.cons.fields[tb].forEach(function (x) { x.k = sid(x.k); }); });
  var arr = {}; Object.keys(d.arrays).forEach(function (k) { var a = d.arrays[k]; if (!obj(a)) return; var pos = {}; Object.keys(obj(a.pos) ? a.pos : {}).forEach(function (q) { if (obj(a.pos[q])) pos[sid(q)] = a.pos[q]; }); a.pos = pos; arr[sid(k)] = a; }); d.arrays = arr;
  return d;
}
function sid(x) { return String(x).replace(/[^\w.\-]/g, '_').slice(0, 64); }
function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v) return fix(d); } catch (e) {} return blank(); }
var db = load(), ui = (function () { try { return JSON.parse(localStorage.getItem(UIKEY) || '{}') || {}; } catch (e) { return {}; } })();
var cache = {};
function persist() {
  var js = JSON.stringify(db);
  try { localStorage.setItem(KEY, js); }
  catch (e) { TL.toast(t('storageFull')); }
  // browsers keep about 5 MB per site: warn early so the user backs up and trims old logs before a save fails
  if (js.length > 3.5e6 && !persist.warned) { persist.warned = 1; TL.toast(t('storageNear', { mb: (js.length / 1e6).toFixed(1) })); }
  if (!persist.asked && navigator.storage && navigator.storage.persist) { persist.asked = 1; navigator.storage.persist().catch(function () {}); }
}
function commit() { cache = {}; persist(); }
function saveUi() { try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (e) {} }
function proj(id) { return db.projects.filter(function (p) { return p.id === id; })[0] || null; }
function mem(id) { return db.membranes.filter(function (m) { return m.id === id; })[0] || null; }
function logsOf(pid) { return db.logs.filter(function (l) { return l.projectId === pid; }); }
function ser(pid) {
  if (cache[pid]) return cache[pid];
  var p = proj(pid), r = E.series(logsOf(pid), p || {}, p && mem(p.membraneId)), by = {}, sk = {};
  r.rows.forEach(function (x) { by[x.log.id] = x; }); r.skipped.forEach(function (x) { sk[x.log.id] = x.s; });
  r.byId = by; r.skip = sk; r.last = r.rows[r.rows.length - 1] || null; r.as = r.last ? E.assessTrail(r.rows, p) : null;
  return (cache[pid] = r);
}
function curP() { var p = ui.p && proj(ui.p) ? ui.p : (db.projects[0] && db.projects[0].id) || ''; return p; }
var MISSL = { t: 'Temp', qp: 'Permeate flow', qc: 'Concentrate / feed flow', pf: 'Feed P', pc: 'Concentrate P', pp: 'Permeate P', ecf: 'Feed EC/TDS', ecp: 'Permeate EC/TDS', ecc: 'Concentrate EC/TDS' };
function missL(s) { return (s.miss || []).filter(function (k, i, a) { return a.indexOf(k) === i; }).map(function (k) { return MISSL[k] || k; }).join(', '); }
function warnTxt(s) { return ((s && s.warn) || []).map(function (w) { return t(w === 'flow' ? 'wFlow' : w === 'pi' ? 'wPi' : 'wSalt'); }).concat(s && s.ppMissing ? [t('wPp')] : []).join(' · '); }
function missTxt(s) { if (s && s.bad === 'ndp') return t('ndpBad'); if (s && s.bad === 'sensor') return t('badSensor', { f: missL(s) }); if (s && s.bad === 'range') return t('badRange'); if (s && s.bad === 'press') return t('badPress'); return t('incomplete', { f: (s.miss || []).filter(function (k, i, a) { return a.indexOf(k) === i; }).map(function (k) { return MISSL[k] || k; }).join(', ') }); }

/* ---------- routing ---------- */
function route() {
  var h = location.hash.replace(/^#\/?/, ''), q = {}, i = h.indexOf('?');
  if (i > -1) { h.slice(i + 1).split('&').forEach(function (p) { var a = p.split('='); if (a[0]) q[a[0]] = decodeURIComponent(a[1] || ''); }); h = h.slice(0, i); }
  return { page: h || 'home', q: q };
}
function go(page, q) {
  var s = '#/' + page, k = Object.keys(q || {}).filter(function (x) { return q[x] != null && q[x] !== ''; });
  if (k.length) s += '?' + k.map(function (x) { return x + '=' + encodeURIComponent(q[x]); }).join('&');
  if (location.hash === s) render(); else location.hash = s;
}
var PAGES = [['home', 'nav_home'], ['projects', 'nav_projects'], ['logs', 'nav_logs'], ['dash', 'nav_dash'], ['membranes', 'nav_mem'], ['cons', 'nav_cons'], ['array', 'nav_arr']];
var ICONS = {
  projects: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="24" height="17" rx="2"/><path d="M11 9V6h10v3M4 16h24"/></svg>',
  logs: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="20" height="24" rx="2"/><path d="M11 11h10M11 16h10M11 21h6"/></svg>',
  dash: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 27h24M7 22l6-7 5 4 8-10"/><circle cx="26" cy="9" r="1.5"/></svg>',
  membranes: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="24" height="10" rx="5"/><path d="M9 11v10M14 11v10M19 11v10M24 11v10"/></svg>',
  cons: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4h8M13 4v8l-6 12a3 3 0 0 0 3 4h12a3 3 0 0 0 3-4l-6-12V4"/><path d="M10 20h12"/></svg>',
  array: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="6" rx="3"/><rect x="3" y="15" width="12" height="6" rx="3"/><rect x="18" y="10" width="12" height="6" rx="3"/><path d="M5 26v-2M8 26v-2M11 26v-1M14 26v-2M17 26v-1M20 26v-2M23 26v-1M26 26v-2"/></svg>'
};
function nav(page) {
  $('nav').innerHTML = PAGES.map(function (p) { return '<a href="#/' + (p[0] === 'home' ? '' : p[0]) + '"' + (p[0] === page ? ' aria-current="page"' : '') + '>' + t(p[1]) + '</a>'; }).join('');
  var b = db.meta.backup;
  $('local').innerHTML = esc(t('local')) + ' <span class="muted">' + esc(t('lastBackup', { d: b ? b.slice(0, 10) : t('never') })) + '</span>' +
    (page !== 'home' ? ' <button type="button" class="lnk sm no-print" data-act="backup" style="border:0;padding:0 4px">' + t('backup') + '</button>' : '');
}
var R = null;
function render() {
  R = route(); nav(R.page); closeCam();
  var fn = { home: pHome, projects: pProjects, logs: pLogs, dash: pDash, membranes: pMem, cons: pCons, array: pArray }[R.page] || pHome;
  $('app').innerHTML = fn(R.q);
  if (fn === pDash) bindCharts();
  if (fn === pProjects) listProjects();
  if (fn === pMem) listMem();
  if (fn === pArray) listArray();
}

/* ---------- arm-to-confirm buttons, toast ---------- */
function armed(el) {
  if (el.hasAttribute('data-armed')) { el.removeAttribute('data-armed'); return true; }
  var old = el.textContent; el.setAttribute('data-armed', ''); el.textContent = t('sure');
  setTimeout(function () { if (el.isConnected && el.hasAttribute('data-armed')) { el.removeAttribute('data-armed'); el.textContent = old; } }, 3500);
  return false;
}

/* ---------- forms / dialog ---------- */
function fld(name, label, val, o) {
  o = o || {}; var type = o.type || 'number', c = o.cls ? ' class="' + o.cls + '"' : '', h = o.hint ? '<small>' + esc(o.hint) + '</small>' : '';
  if (type === 'select') return '<label' + c + '>' + esc(label) + '<select name="' + name + '">' + o.opts.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(val == null ? '' : val) === String(x[0]) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' + h + '</label>';
  if (type === 'check') return '<label class="chk' + (o.cls ? ' ' + o.cls : '') + '"><input type="checkbox" name="' + name + '"' + (val ? ' checked' : '') + '> ' + esc(label) + '</label>';
  if (type === 'area') return '<label' + c + '>' + esc(label) + '<textarea class="ta" name="' + name + '">' + esc(val) + '</textarea></label>';
  return '<label' + c + '>' + esc(label) + '<input name="' + name + '" type="' + (type === 'number' ? 'text' : type) + '"' + (type === 'number' ? ' inputmode="decimal" autocomplete="off" class="numin"' : '') +
    ' value="' + esc(val == null ? '' : val) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.ro ? ' readonly tabindex="-1"' : '') + '>' + h + '</label>';
}
function fs(legend, inner) { return '<fieldset><legend>' + esc(legend) + '</legend>' + inner + '</fieldset>'; }
function vals(form) { var o = {}; [].forEach.call(form.elements, function (el) { if (!el.name) return; o[el.name] = el.type === 'checkbox' ? (el.checked ? 1 : '') : el.value.trim(); }); return o; }
var dlgCb = null;
function dialog(title, body, onSave, onInput) {
  var d = $('dlg');
  d.innerHTML = '<form class="dlgf" novalidate><header><h2>' + esc(title) + '</h2><button type="button" class="x" data-close aria-label="' + t('close') + '">×</button></header>' +
    '<div class="dlgb">' + body + '<div class="msg bad" id="dlgErr" hidden></div></div><footer>' +
    (onSave ? '<button type="button" data-close>' + t('cancel') + '</button><button class="pri" type="submit">' + t('save') + '</button>' : '<button type="button" class="pri" data-close>' + t('close') + '</button>') + '</footer></form>';
  dlgCb = onSave;
  var form = d.querySelector('form');
  form.onsubmit = function (e) {
    e.preventDefault(); if (!dlgCb) return d.close();
    var err = dlgCb(vals(form), form);
    if (err) { var m = $('dlgErr'); m.hidden = false; m.textContent = err; m.scrollIntoView({ block: 'nearest' }); return; }
    d.close(); render();
  };
  if (onInput) { form.addEventListener('input', function () { onInput(vals(form), form); }); onInput(vals(form), form); }
  if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  var first = form.querySelector('.dlgb input:not([readonly]),.dlgb select'); if (first && matchMedia('(min-width:700px)').matches) first.focus();
}
$('dlg').addEventListener('click', function (e) { if (e.target.closest('[data-close]')) { closeCam(); $('dlg').close(); } });
$('dlg').addEventListener('close', closeCam);

/* ---------- file helpers ---------- */
function pickFile(accept, cb) {
  var inp = $('fileIn'); inp.value = ''; inp.accept = accept;
  inp.onchange = function () { var fl = inp.files[0]; if (fl) cb(fl); };
  inp.click();
}
function dlText(name, text, type) {
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
}
function fname(s) { return String(s || 'project').replace(/[^\w\u0600-\u06FF\-]+/g, '_').slice(0, 40); }

/* ---------- hub ---------- */
function pHome() {
  var cnt = { projects: db.projects.length, logs: db.logs.length, dash: db.projects.filter(function (p) { return ser(p.id).rows.length; }).length,
    membranes: db.membranes.length, cons: db.cons.rows.length, array: Object.keys(db.arrays).length };
  var hub = '<div class="hub">' + [['projects', 'nav_projects', 'hub_projects'], ['logs', 'nav_logs', 'hub_logs'], ['dash', 'nav_dash', 'hub_dash'],
    ['membranes', 'nav_mem', 'hub_mem'], ['cons', 'nav_cons', 'hub_cons'], ['array', 'nav_arr', 'hub_arr']].map(function (c) {
    return '<a href="#/' + c[0] + '">' + ICONS[c[0]] + '<b>' + t(c[1]) + '</b><span class="cnt">' + cnt[c[0]] + '</span><small>' + t(c[2]) + '</small></a>';
  }).join('') + '</div>';
  var hasDemo = db.projects.some(function (p) { return p.demo; });
  var data = '<section class="card no-print"><h2>' + t('dataH') + '</h2><div class="row">' +
    '<button type="button" class="pri" data-act="demo">' + t('demo') + '</button>' + (hasDemo ? '<button type="button" data-act="demoRm">' + t('demoRm') + '</button>' : '') +
    '</div><div class="row"><button type="button" data-act="backup">' + t('backup') + '</button><button type="button" data-act="restore">' + t('restore') + '</button>' +
    '<button type="button" data-act="xlsAll">' + t('exportAll') + '</button>' + (ui.undo ? '<button type="button" data-act="undoRestore">' + t('undoRestore') + '</button>' : '') +
    '<span class="sp"></span><button type="button" class="dan" data-act="wipe">' + t('wipe') + '</button></div></section>';
  return hub + data + howPanel(null);
}

/* ---------- projects ---------- */
function pProjects(q) {
  if (q.edit) setTimeout(function () { projForm(q.edit === 'new' ? null : proj(q.edit)); }, 0);
  return '<div class="tools no-print"><input type="search" id="pSearch" placeholder="' + esc(t('search')) + '" value="' + esc(ui.pq || '') + '" aria-label="' + esc(t('search')) + '">' +
    '<select id="pSort" aria-label="' + esc(t('sortBy')) + '">' + [['mod', 's_mod'], ['new', 's_new'], ['name', 's_name'], ['code', 's_code']].map(function (o) { return '<option value="' + o[0] + '"' + (ui.ps === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="pri" data-act="newProject">' + t('newProject') + '</button></div><div id="list"></div>';
}
function listProjects() {
  var el = $('list'); if (!el) return;
  var q = (ui.pq || '').toLowerCase(), s = ui.ps || 'mod';
  var ps = db.projects.filter(function (p) { return !q || [p.name, p.code, p.company, p.location].join(' ').toLowerCase().indexOf(q) > -1; });
  ps.sort(function (a, b) {
    if (s === 'name') return String(a.name).localeCompare(String(b.name)); if (s === 'code') return String(a.code || '').localeCompare(String(b.code || ''));
    var k = s === 'new' ? 'created' : 'modified'; return String(b[k] || '').localeCompare(String(a[k] || ''));
  });
  if (!ps.length) { el.innerHTML = '<div class="msg">' + t('noProjects') + '</div>'; return; }
  el.innerHTML = '<div class="pcards">' + ps.map(function (p) {
    var m = mem(p.membraneId), r = ser(p.id), n = logsOf(p.id).length, tot = E.totalElements(p);
    return '<article class="pc"><h3>' + esc(p.name) + (p.code ? ' <span class="tag">' + esc(p.code) + '</span>' : '') + (p.demo ? ' <span class="pill ex">' + t('example') + '</span>' : '') + '</h3>' +
      '<div class="meta">' + esc([p.company, p.location].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="meta">' + esc(t('w_' + (p.water || 'oth'))) + (m ? ' · ' + esc(m.model) : '') + '</div>' +
      '<div class="meta">' + N(esc(p.array || '—')) + ' × ' + N(esc(p.elemPerVessel || '—')) + ' = ' + N(tot || '—') + ' elements</div>' +
      '<div class="meta">' + esc(t('logsN', { n: n })) + (r.last ? ' · ' + esc(t('lastLog', { d: r.last.log.date })) : '') + '</div>' +
      '<div>' + pill(r.as && r.as.level) + '</div>' +
      '<div class="acts no-print"><a class="btn sm" href="#/dash?p=' + p.id + '">' + t('open_dash') + '</a><a class="btn sm" href="#/logs?p=' + p.id + '">' + t('open_logs') + '</a>' +
      '<a class="btn sm" href="#/array?p=' + p.id + '">' + t('open_arr') + '</a><button type="button" class="sm" data-act="editProject" data-id="' + p.id + '">' + t('edit') + '</button>' +
      '<button type="button" class="sm dan" data-act="delProject" data-id="' + p.id + '" title="' + esc(t('projDel')) + '">' + t('del') + '</button></div></article>';
  }).join('') + '</div>';
}
var WATER = ['bw', 'sw', 'surf', 'ter', 'oth'];
function projForm(p) {
  var isNew = !p; p = p || { water: 'bw', elemPerVessel: 6, array: '2:1', refMode: 'log', baseDate: today(), tdsFactor: 0.67, osmModel: 'filmtec', osmK: 0.69, dpExp: 1.7, cfc: 'auto', limits: E.DEF.limits, ref: {} };
  var L = E.limitsOf(p), ref = p.ref || {};
  var memOpts = [['', t('none')]].concat(db.membranes.map(function (m) { return [m.id, m.model + (m.example ? ' (' + t('example') + ')' : '')]; }));
  var body = fs(t('projH'), fld('name', t('f_name'), p.name, { type: 'text', cls: 'wide' }) + fld('code', t('f_code'), p.code, { type: 'text' }) + fld('company', t('f_company'), p.company, { type: 'text' }) +
      fld('location', t('f_location'), p.location, { type: 'text' }) + fld('water', t('f_water'), p.water, { type: 'select', opts: WATER.map(function (w) { return [w, t('w_' + w)]; }) })) +
    fs('Array', fld('membraneId', t('f_mem'), p.membraneId, { type: 'select', opts: memOpts, cls: 'wide' }) + fld('elemPerVessel', t('f_epv'), p.elemPerVessel) +
      fld('array', t('f_array'), p.array, { type: 'text', ph: '2:1' }) + fld('total', t('f_total'), E.totalElements(p) || '', { ro: true })) +
    fs(t('baseline'), fld('baseDate', t('f_base'), p.baseDate, { type: 'date', hint: t('f_baseHint'), cls: 'wide' }) +
      fld('refMode', t('f_refMode'), p.refMode, { type: 'select', opts: [['log', t('ref_log')], ['manual', t('ref_man')]], cls: 'wide' })) +
    '<fieldset id="refFs"><legend>' + esc(t('refH')) + '</legend>' + ['t', 'qp', 'qc', 'pf', 'pc', 'pp', 'ecf', 'ecp'].map(function (k) { return fld('ref_' + k, t('f_' + k).replace(' *', ''), ref[k]); }).join('') + '</fieldset>' +
    fs(t('limH'), ['npf', 'nsp', 'ndp'].map(function (k) { return fld('lim_' + k + '_0', t(k) + ' · ' + t('l_watch'), L[k][0]) + fld('lim_' + k + '_1', t(k) + ' · ' + t('l_act'), L[k][1]); }).join('')) +
    fs(t('advH'), fld('tdsFactor', t('f_tdsFac'), p.tdsFactor) + fld('tdsFactorP', t('f_tdsFacP'), p.tdsFactorP) + fld('tdsFactorC', t('f_tdsFacC'), p.tdsFactorC) + fld('osmModel', t('f_osmModel'), p.osmModel || 'filmtec', { type: 'select', opts: [['filmtec', t('osm_ft')], ['linear', t('osm_lin')]] }) + fld('osmK', t('f_osm'), p.osmK) + fld('dpExp', t('f_dpexp'), p.dpExp) +
      fld('cfc', t('f_cfc'), p.cfc || 'auto', { type: 'select', opts: [['auto', t('cfc_auto')], ['log', t('cfc_log')], ['arith', t('cfc_arith')]] })) +
    fld('notes', t('f_notes'), p.notes, { type: 'area' });
  dialog(isNew ? t('newProject').replace('+ ', '') : t('editProject'), body, function (v) {
    if (!v.name) return t('required', { f: t('f_name').replace(' *', '') });
    var o = isNew ? { id: uid('p'), created: nowIso() } : p;
    ['name', 'code', 'company', 'location', 'water', 'membraneId', 'array', 'baseDate', 'refMode', 'cfc', 'osmModel', 'notes'].forEach(function (k) { o[k] = v[k]; });
    ['elemPerVessel', 'tdsFactor', 'tdsFactorP', 'tdsFactorC', 'osmK', 'dpExp'].forEach(function (k) { o[k] = num(v[k]); });
    o.ref = {}; ['t', 'qp', 'qc', 'pf', 'pc', 'pp', 'ecf', 'ecp'].forEach(function (k) { o.ref[k] = num(v['ref_' + k]); });
    o.limits = {}; ['npf', 'nsp', 'ndp'].forEach(function (k) { o.limits[k] = [num(v['lim_' + k + '_0']), num(v['lim_' + k + '_1'])]; });
    o.modified = nowIso();
    if (isNew) db.projects.push(o);
    ui.p = o.id; saveUi(); commit(); TL.toast(t('saved'));
    if (R.q.edit) setTimeout(function () { go('projects'); }, 0);
  }, function (v, form) {
    form.elements.total.value = E.totalElements({ array: v.array, elemPerVessel: v.elemPerVessel }) || '';
    $('refFs').hidden = v.refMode !== 'manual';
  });
}
function delProject(id) {
  db.projects = db.projects.filter(function (p) { return p.id !== id; });
  db.logs = db.logs.filter(function (l) { return l.projectId !== id; });
  db.cons.rows = db.cons.rows.filter(function (r) { return r.projectId !== id; });
  delete db.arrays[id]; if (ui.p === id) { ui.p = ''; saveUi(); }
  commit(); TL.toast(t('deleted')); render();
}

/* ---------- daily logs ---------- */
var LOGF = ['t', 'qf', 'qp', 'qc', 'ecf', 'ecp', 'ecc', 'tdsf', 'tdsp', 'pf', 'pi', 'pc', 'pp', 'ph', 'sdi', 'ntu'];
function projSelect(id, val, withAll) {
  return '<select dir="auto" id="' + id + '" aria-label="' + esc(t('filter')) + '">' + (withAll ? '<option value="">' + t('all') + '</option>' : '') +
    db.projects.map(function (p) { return '<option dir="auto"  value="' + p.id + '"' + (p.id === val ? ' selected' : '') + '>' + esc(p.name + (p.code ? ' · ' + p.code : '')) + '</option>'; }).join('') + '</select>';
}
var logLim = 40;
function pLogs(q) {
  var fp = q.p != null ? q.p : (ui.lf || '');
  if (fp && !proj(fp)) fp = '';
  ui.lf = fp; saveUi();
  var list = (fp ? logsOf(fp) : db.logs.slice()).sort(function (a, b) { var x = (b.date || '') + (b.time || ''), y = (a.date || '') + (a.time || ''); return x < y ? -1 : x > y ? 1 : 0; });
  var head = '<div class="tools no-print"><label style="flex:1 1 220px">' + t('filter') + projSelect('logF', fp, true) + '</label>' +
    '<span class="tag">' + esc(t('logsN', { n: list.length })) + '</span><span class="sp"></span>' +
    '<button type="button" class="pri" data-act="addLog">' + t('addLog') + '</button><button type="button" data-act="impLogs">' + t('import') + '</button>' +
    '<button type="button" data-act="tplLogs">' + t('template') + '</button><button type="button" data-act="xlsLogs">' + t('excel') + '</button>' +
    '<button type="button" data-act="recalc">' + t('recalc') + '</button></div><div id="impMsg"></div>';
  if (!db.projects.length) return head + '<div class="msg">' + t('noProj') + '</div>';
  if (!list.length) return head + '<div class="msg">' + t('noLogs') + '</div>';
  var show = list.slice(0, logLim), cls = function (l) { return l === 'act' ? 'a' : l === 'watch' ? 'w' : ''; };
  var rows = show.map(function (l) {
    var p = proj(l.projectId), r = ser(l.projectId), x = r.byId[l.id], sk = r.skip[l.id], L = E.limitsOf(p), nrm;
    if (x) {
      var n = x.n;
      nrm = '<div class="dl"><span>NPF ' + N('<b class="' + cls(E.levelOf(n.dNpf, L.npf, -1)) + '">' + sg(n.dNpf, 1) + ' %</b>') + '</span>' +
        '<span>NSP ' + N('<b class="' + cls(E.levelOf(n.dNsp, L.nsp, 1)) + '">' + sg(n.dNsp, 1) + ' %</b>') + '</span>' +
        '<span>NΔP ' + N('<b class="' + cls(E.levelOf(n.dNdp, L.ndp, 1)) + '">' + sg(n.dNdp, 1) + ' %</b>') + '</span>' + (x.isRef ? '<span class="tag">' + t('baseline') + '</span>' : '') + '</div>';
    } else nrm = '<span class="miss">' + esc(missTxt(sk || {})) + '</span>';
    var ec = function (e, d) { return l[e] !== '' && l[e] != null ? f(num(l[e]), 0) : (l[d] !== '' && l[d] != null ? f(num(l[d]), 0) + ' mg/L' : '—'); };
    return '<tr' + (x && x.isRef ? ' class="ref"' : '') + '>' + (fp ? '' : '<td data-l="' + esc(t('th_proj')) + '" class="full"><b>' + esc(p ? p.name : '?') + '</b></td>') +
      '<td data-l="' + esc(t('th_time')) + '"' + (fp ? ' class="full"' : '') + '>' + N(esc(l.date) + ' ' + esc(l.time || '')) + (l.cip ? ' <span class="pill ok">CIP</span>' : '') + '</td><td data-l="' + esc(t('th_rec')) + '">' + esc(l.recorder || '—') + '</td>' +
      '<td data-l="' + esc(t('th_tf')) + '"><div class="dl">' + N(f(num(l.t), 1) + ' °C') + N('Qp ' + f(num(l.qp), 2) + ' · Qc ' + f(num(l.qc) != null ? num(l.qc) : (num(l.qf) != null && num(l.qp) != null ? num(l.qf) - num(l.qp) : null), 2)) + '</div></td>' +
      '<td data-l="' + esc(t('th_ec')) + '"><div class="dl">' + N(ec('ecf', 'tdsf')) + N(ec('ecp', 'tdsp')) + '</div></td>' +
      '<td data-l="' + esc(t('th_p')) + '"><div class="dl">' + N(f(num(l.pf), 2) + ' / ' + f(num(l.pc), 2)) + N(f(num(l.pp), 2) + (num(l.pi) != null ? ' · i ' + f(num(l.pi), 2) : '')) + '</div></td>' +
      '<td data-l="' + esc(t('th_q')) + '">' + N(f(num(l.ph), 2) + ' / ' + f(num(l.sdi), 1) + ' / ' + f(num(l.ntu), 2)) + '</td>' +
      '<td data-l="' + esc(t('th_norm')) + '">' + nrm + '</td>' +
      '<td class="full no-print act"><button type="button" class="sm" data-act="editLog" data-id="' + l.id + '">' + t('edit') + '</button> <button type="button" class="sm dan" data-act="delLog" data-id="' + l.id + '">' + t('del') + '</button></td></tr>';
  }).join('');
  return head + '<div class="tbl cards"><table><thead><tr>' + (fp ? '' : '<th>' + t('th_proj') + '</th>') + '<th>' + t('th_time') + '</th><th>' + t('th_rec') + '</th><th>' + t('th_tf') + '</th><th>' + t('th_ec') + '</th><th>' + t('th_p') + '</th><th>' + t('th_q') + '</th><th>' + t('th_norm') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    (list.length > logLim ? '<button type="button" class="no-print" data-act="moreLogs">' + t('more', { n: list.length - logLim }) + '</button>' : '');
}
function logForm(l, pid) {
  var isNew = !l; if (!db.projects.length) return TL.toast(t('pickProject'));
  l = l || { projectId: pid || curP(), date: today(), time: new Date().toTimeString().slice(0, 5) };
  var body = fs(t('g_gen'), fld('projectId', t('f_proj'), l.projectId, { type: 'select', opts: db.projects.map(function (p) { return [p.id, p.name]; }), cls: 'wide' }) +
      fld('date', t('f_date'), l.date, { type: 'date' }) + fld('time', t('f_time'), l.time, { type: 'time' }) + fld('recorder', t('f_rec'), l.recorder, { type: 'text' }) + fld('t', t('f_t'), l.t)) +
    fs(t('g_flow'), fld('qf', t('f_qf'), l.qf) + fld('qp', t('f_qp'), l.qp) + fld('qc', t('f_qc'), l.qc)) +
    fs(t('g_wq'), fld('ecf', t('f_ecf'), l.ecf) + fld('ecp', t('f_ecp'), l.ecp) + fld('ecc', t('f_ecc'), l.ecc) + fld('tdsf', t('f_tdsf'), l.tdsf) + fld('tdsp', t('f_tdsp'), l.tdsp)) +
    fs(t('g_p'), fld('pf', t('f_pf'), l.pf) + fld('pc', t('f_pc'), l.pc) + fld('pp', t('f_pp'), l.pp) + fld('pi', t('f_pi'), l.pi)) +
    fs(t('g_pre'), fld('ph', t('f_ph'), l.ph) + fld('sdi', t('f_sdi'), l.sdi) + fld('ntu', t('f_ntu'), l.ntu) + fld('cip', t('f_cip'), l.cip, { type: 'check', cls: 'wide' })) +
    fld('notes', t('f_notes'), l.notes, { type: 'area' }) + '<div class="preview" id="prev" aria-live="polite"></div>';
  dialog(isNew ? t('addLog').replace('+ ', '') : t('editLog'), body, function (v) {
    if (!v.projectId) return t('pickProject');
    if (!v.date) return t('required', { f: t('f_date').replace(' *', '') });
    var o = isNew ? { id: uid('l') } : l;
    o.projectId = v.projectId; o.date = v.date; o.time = v.time; o.recorder = v.recorder; o.notes = v.notes; o.cip = v.cip;
    LOGF.forEach(function (k) { o[k] = num(v[k]) == null ? '' : num(v[k]); });
    o.modified = nowIso(); if (isNew) db.logs.push(o);
    touch(o.projectId); ui.p = o.projectId; saveUi(); commit(); TL.toast(t('saved'));
  }, function (v) {
    var p = proj(v.projectId) || {}, el = $('prev'); if (!el) return;
    var o = E.opt(Object.assign({}, p, { K: (mem(p.membraneId) || {}).tcfK })), lg = {};
    LOGF.forEach(function (k) { lg[k] = v[k]; });
    var s = E.state(lg, o);
    if (!s.ok) { el.innerHTML = '<b>' + t('preview') + ':</b> ' + esc(s.bad ? missTxt(s) : t('prevNeed', { f: missL(s) })); return; }
    var r = ser(v.projectId), out = '<b>' + t('preview') + ':</b> ' + N('R ' + f(s.R * 100, 1) + ' % · NDP ' + f(s.NDP, 2) + ' bar · TCF ' + f(s.TCF, 3) + ' · SP ' + f(s.SP, 2) + ' %');
    if (r.ref && !(l && r.byId[l.id] && r.byId[l.id].isRef)) { var n = E.normalize(s, r.ref, o); out += '<br>' + N('NPF ' + f(n.npf, 2) + ' m³/h (' + sg(n.dNpf, 1) + ' %) · NSP ' + f(n.nsp, 2) + ' % (' + sg(n.dNsp, 1) + ' %) · NΔP ' + f(n.ndp, 2) + ' bar (' + sg(n.dNdp, 1) + ' %)'); }
    else if (r.ref) out += ' · ' + esc(t('refIs'));
    if (warnTxt(s)) out += '<br><span style="color:#b45309">⚠ ' + esc(warnTxt(s)) + '</span>';
    el.innerHTML = out;
  });
}
function touch(pid) { var p = proj(pid); if (p) p.modified = nowIso(); }

/* import: header names -> fields (first match wins, each column used once) */
var IMP = [['code', /project|plant|code|مشروع|كود/i], ['date', /date|day|time\s*stamp|تاريخ/i], ['time', /^\s*time|hour|وقت|ساعة/i], ['recorder', /record|operator|shift|by\b|مسجل|المسجّل/i],
  ['cip', /\bcip\b|clean/i], ['notes', /note|remark|comment|ملاحظ/i], ['t', /^(?!.*(\bec\b|cond|tds|μs|µs|us\/cm)).*(temp|\btit\b|°c|°f|degc|degf|حرار)/i], ['ph', /^\s*ph\b/i], ['sdi', /sdi/i], ['ntu', /ntu|turb/i],
  ['tdsf', /feed.*tds/i], ['tdsp', /(perm|prod).*tds/i], ['ecc', /(conc|reject|brine).*(ec\b|cond)/i], ['ecf', /feed.*(ec\b|cond)/i], ['ecp', /(perm|prod).*(ec\b|cond)/i],
  ['qf', /feed.*(flow|m3|m³)|^\s*qf\b/i], ['qp', /(perm|prod).*(flow|m3|m³)|^\s*qp\b/i], ['qc', /(conc|reject|brine).*(flow|m3|m³)|^\s*qc\b/i],
  ['pi', /inter\s*-?\s*stage|stage\s*1.*(out|conc|reject|brine)|^\s*pi\b|بين/i], ['pc', /(conc|reject|brine).*(\bp\b|press)|^\s*pc\b/i], ['pp', /(perm|prod).*(\bp\b|press)|^\s*pp\b/i], ['pf', /feed.*(\bp\b|press)|^\s*pf\b/i]];
var TPL = ['Project code', 'Date (YYYY-MM-DD)', 'Time (HH:MM)', 'Recorder', 'Feed temp (°C)', 'Feed flow (m3/h)', 'Permeate flow (m3/h)', 'Concentrate flow (m3/h)',
  'Feed EC (uS/cm)', 'Permeate EC (uS/cm)', 'Concentrate EC (uS/cm)', 'Feed TDS (mg/L)', 'Permeate TDS (mg/L)', 'Feed P (bar)', 'Concentrate P (bar)', 'Permeate P (bar)', 'Interstage P (bar)',
  'pH', 'SDI', 'NTU', 'CIP (1 = cleaned before this reading)', 'Notes'];
var TPLK = ['code', 'date', 'time', 'recorder', 't', 'qf', 'qp', 'qc', 'ecf', 'ecp', 'ecc', 'tdsf', 'tdsp', 'pf', 'pc', 'pp', 'pi', 'ph', 'sdi', 'ntu', 'cip', 'notes'];
function mapHead(head) {
  var m = {}, used = {};
  IMP.forEach(function (c) { head.forEach(function (h, i) { if (m[c[0]] == null && !used[i] && c[1].test(String(h == null ? '' : h))) { m[c[0]] = i; used[i] = 1; } }); });
  return m;
}
function isoDate(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') { var x = E.excelDate(v); return x && x.date; }
  var s = String(v).trim(), m;
  if ((m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s))) return ymd(+m[1], +m[2], +m[3]);
  // DD/MM/YYYY (the default here); MM/DD/YYYY only when the second number cannot be a month
  if ((m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/.exec(s))) return +m[2] > 12 ? ymd(+m[3], +m[1], +m[2]) : ymd(+m[3], +m[2], +m[1]);
  var d = new Date(s); return isNaN(d) ? null : d.toISOString().slice(0, 10);
}
function ymd(y, mo, d) {   // null for impossible dates (month 13, 31 April, ...)
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1900 && y < 2200)) return null;
  var x = new Date(Date.UTC(y, mo - 1, d)); if (x.getUTCMonth() !== mo - 1) return null;
  return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
}
// Units in the column headers: psi -> bar, gpm -> m3/h, degF -> degC, mS/cm -> uS/cm
function unitConv(head, m) {
  var c = {}, h = function (k) { return m[k] != null ? String(head[m[k]] || '') : ''; };
  ['pf', 'pc', 'pp', 'pi'].forEach(function (k) { if (/psi/i.test(h(k))) c[k] = function (x) { return x * 0.0689475729; }; else if (/kpa/i.test(h(k))) c[k] = function (x) { return x / 100; }; });
  ['qf', 'qp', 'qc'].forEach(function (k) { if (/gpm/i.test(h(k))) c[k] = function (x) { return x * 0.2271247; }; else if (/gpd/i.test(h(k))) c[k] = function (x) { return x * 0.003785411784 / 24; }; });
  if (/°\s*f|degf|\(f\)/i.test(h('t'))) c.t = function (x) { return (x - 32) * 5 / 9; };
  ['ecf', 'ecp', 'ecc'].forEach(function (k) { if (/ms\/cm/i.test(h(k))) c[k] = function (x) { return x * 1000; }; });
  return c;
}
function isoTime(v, dateCell) {
  if (typeof v === 'number' && v < 1) { var mm = Math.round(v * 1440); return ('0' + Math.floor(mm / 60)).slice(-2) + ':' + ('0' + mm % 60).slice(-2); }
  var m = /(\d{1,2}):(\d{2})/.exec(String(v == null ? '' : v)); if (m) return ('0' + m[1]).slice(-2) + ':' + m[2];
  if (typeof dateCell === 'number' && dateCell % 1) return E.excelDate(dateCell).time;
  m = /[T ](\d{1,2}):(\d{2})/.exec(String(dateCell || '')); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';
}
function importLogs(rows, fp) {
  var hi = rows.findIndex(function (r) { var m = mapHead(r); return m.date != null && (m.qp != null || m.pf != null); });
  if (hi < 0) return { err: t('impNone') };
  var m = mapHead(rows[hi]), add = 0, upd = 0, skip = 0, byCode = {}, cv = unitConv(rows[hi], m);
  db.projects.forEach(function (p) { if (p.code) byCode[String(p.code).trim().toLowerCase()] = p.id; byCode[String(p.name).trim().toLowerCase()] = byCode[String(p.name).trim().toLowerCase()] || p.id; });
  if (m.code == null && !fp) return { err: t('impNeedProj') };
  rows.slice(hi + 1).forEach(function (r) {
    var g = function (k) { return m[k] != null ? r[m[k]] : ''; };
    var code = String(g('code') || '').trim().toLowerCase(), pid = (code && byCode[code]) || fp, date = isoDate(g('date'));
    if (!pid || !date || /^\s*(example row|مثال)/i.test(String(g('notes')))) { if (r.some(function (c) { return c !== '' && c != null; })) skip++; return; }
    var time = isoTime(g('time'), g('date'));
    var o = db.logs.filter(function (l) { return l.projectId === pid && l.date === date && (l.time || '') === time; })[0];
    if (o) upd++; else { o = { id: uid('l'), projectId: pid, date: date, time: time }; db.logs.push(o); add++; }
    o.recorder = String(g('recorder') || ''); o.notes = String(g('notes') || ''); o.cip = /^(1|y|yes|true|x|✓|نعم)$/i.test(String(g('cip')).trim()) ? 1 : '';
    LOGF.forEach(function (k) { var x = num(g(k)); if (x != null && cv[k]) x = cv[k](x); o[k] = x == null ? '' : x; });
    o.modified = nowIso(); touch(pid);
  });
  commit();
  return { add: add, upd: upd, skip: skip };
}
function tplLogs() {
  var p = proj(ui.lf) || db.projects[0];
  XLSXOut.save('TrueLoop_RO_daily_log_template.xlsx', [{ name: 'Daily log', rows: [TPL,
    [p ? p.code || p.name : 'PLANT-01', today(), '08:00', 'Operator A', 28.5, 20, 14, 6, 2550, 42, '', '', '', 11.8, 10.2, 0.8, '', 7.1, 3.1, 0.15, '', 'example row — delete before import']] }]);
}
function logRowsXls(list) {
  var head = TPL.concat(['Recovery %', 'NDP bar', 'TCF', 'Salt passage %', 'Rejection %', 'NPF m3/h', 'NPF change %', 'NSP %', 'NSP change %', 'NdP bar', 'NdP change %', 'NdP stage 1 bar', 'NdP stage 1 change %', 'NdP stage 2 bar', 'NdP stage 2 change %', 'Flux LMH', 'Baseline', 'Status']);
  return [head].concat(list.map(function (l) {
    var p = proj(l.projectId) || {}, r = ser(l.projectId), x = r.byId[l.id], sk = r.skip[l.id];
    var raw = TPLK.map(function (k) { if (k === 'code') return p.code || p.name || ''; var v = l[k]; return v == null ? '' : v; });
    var rd = function (v, d) { return v == null || !isFinite(v) ? '' : +v.toFixed(d); };
    return raw.concat(x ? [rd(x.s.R * 100, 2), rd(x.s.NDP, 3), rd(x.s.TCF, 4), rd(x.s.SP, 3), rd(x.s.rej, 3), rd(x.n.npf, 3), rd(x.n.dNpf, 2), rd(x.n.nsp, 3), rd(x.n.dNsp, 2), rd(x.n.ndp, 3), rd(x.n.dNdp, 2), rd(x.n.ndp1, 3), rd(x.n.dNdp1, 2), rd(x.n.ndp2, 3), rd(x.n.dNdp2, 2), rd(x.flux, 1), x.isRef ? 'yes' : '', warnTxt(x.s)] :
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', missTxt(sk || {})]);
  }));
}
function xlsLogs() {
  var fp = ui.lf, list = E.sortLogs(fp ? logsOf(fp) : db.logs);
  XLSXOut.save('TrueLoop_RO_logs_' + fname(fp ? (proj(fp) || {}).code || (proj(fp) || {}).name : 'all') + '_' + today() + '.xlsx', [{ name: 'Logs', rows: logRowsXls(list) }]);
}
function recalcAll() {
  cache = {}; var n = 0, m = 0;
  db.projects.forEach(function (p) { var r = ser(p.id); n += r.rows.length; m += r.skipped.length; });
  db.meta.calcAt = nowIso(); persist();
  return t('recalcDone', { n: n, m: m });
}

/* ---------- dashboard ---------- */
var CH = [];
function pDash(q) {
  if (!db.projects.length) return '<div class="msg">' + t('noProj') + '</div>';
  var pid = q.p && proj(q.p) ? q.p : curP(); ui.p = pid; saveUi();
  var p = proj(pid), r = ser(pid), rg = ui.rg || 'all';
  var tools = '<div class="tools"><label style="flex:1 1 240px">' + t('filter') + projSelect('dashP', pid, false) + '</label>' +
    '<span class="segs no-print" role="group" aria-label="' + esc(t('range')) + '">' + ['30', '90', '180', 'all'].map(function (k) { return '<button type="button" data-act="range" data-v="' + k + '" aria-pressed="' + (rg === k) + '">' + t('r' + k) + '</button>'; }).join('') + '</span></div>';
  CH = [];
  if (!r.rows.length) return tools + '<div class="msg">' + t('noData') + '</div>' + (r.skipped.length ? '<div class="msg warn">' + t('skippedN', { n: r.skipped.length }) + ' — <a href="#/logs?p=' + pid + '">' + t('nav_logs') + '</a></div>' : '');
  var last = r.last, a = r.as, ref = r.ref, rl = r.refLog;
  var rows = r.rows;
  if (rg !== 'all') { var from = new Date(Date.parse(last.log.date) - (+rg) * 864e5).toISOString().slice(0, 10); rows = rows.filter(function (x) { return x.log.date >= from; }); }
  // verdict
  var why = [], lv = a.levels;
  if (lv.npf !== 'ok') why.push(t('why_npf', { v: f(-a.dNpf, 1) }));
  if (lv.nsp !== 'ok') why.push(t('why_nsp', { v: f(a.dNsp, 1) }));
  if (lv.ndp !== 'ok') why.push(a.dpStage ? t('why_ndpS', { s: a.dpStage, v: f(a.dpWorst, 1) }) : t('why_ndp', { v: f(a.dNdp, 1) }));
  var whyTxt = why.length > 1 ? why.slice(0, -1).join(TL.lang === 'ar' ? '، ' : ', ') + t('and') + why[why.length - 1] : why[0];
  var extra = '';
  if (a.level !== 'ok' && lv.nsp !== 'ok' && lv.npf === 'ok' && lv.ndp === 'ok') extra = t('v_nspOnly');
  if (a.level !== 'ok' && lv.ndp !== 'ok' && lv.npf === 'ok' && lv.nsp === 'ok') extra = t('v_ndpOnly');
  var verdict = '<section class="verdict ' + a.level + '" id="verdict"><span class="q">' + t('verdictQ') + ' · ' + esc(p.name) + ' · ' + esc(t('latest', { d: last.log.date })) + '</span>' +
    '<h2>' + LVL_ICON[a.level] + ' ' + t('v_' + a.level + '_h') + '</h2><p>' + esc(t('v_' + a.level, { why: whyTxt || '' })) + (extra ? ' ' + esc(extra) : '') + '</p>' +
    '<p class="muted" style="font-size:.8rem">' + esc(t('vsBase')) + ' · ' + (rl && rl.manual ? esc(t('baseline') + ': ' + t('manualRef')) : esc(t('baseTxt', { d: rl.date, t: f(ref.T, 1), q: f(ref.qp, 2) }))) + '</p></section>';
  var L = a.limits, n = last.n, s = last.s;
  var card = function (k, val, unit, d, sub) {
    return '<div class="stat"><span class="k">' + t(k) + '</span><span class="v">' + N(val) + '<small>' + unit + '</small></span><span>' + N(sg(d, 1) + ' %') + ' ' + pill(lv[k]) + '</span><span class="s">' + sub + '</span></div>';
  };
  var stats = '<div class="stats">' + card('npf', f(n.npf, 2), 'm³/h', a.dNpf, esc(t('rawFlow', { v: f(s.qp, 2) })) + ' · ' + esc(t('baseline')) + ' ' + N(f(ref.qp, 2))) +
    card('nsp', f(n.nsp, 2), '%', a.dNsp, esc(t('rejTxt', { v: f(n.nrej, 2) })) + ' · ' + esc(t('baseline')) + ' ' + N(f(ref.SP, 2) + ' %')) +
    card('ndp', f(n.ndp, 2), 'bar', a.dNdp, esc(t('rawDp', { v: f(s.dP, 2) })) + ' · ' + esc(t('baseline')) + ' ' + N(f(ref.dP, 2) + ' bar') +
      [1, 2].filter(function (i) { return n['ndp' + i] != null; }).map(function (i) { return '<br>' + N(esc(t('stDp', { s: i, v: f(n['ndp' + i], 2), d: sg(n['dNdp' + i], 1) }))); }).join('')) + '</div>';
  var ctx = '<div class="ctx">' + [[t('c_temp'), f(s.T, 1) + ' °C'], [t('c_pf'), f(s.pf, 2) + ' bar'], [t('c_rec'), f(s.R * 100, 1) + ' %'], ['NDP', f(s.NDP, 2) + ' bar'], ['TCF', f(s.TCF, 3)],
    [t('flux'), last.flux != null ? f(last.flux, 1) + ' LMH' : '—']].map(function (c) { return '<span>' + esc(c[0]) + ' <b>' + N(c[1]) + '</b></span>'; }).join('') + '</div>';
  var cips = rows.filter(function (x) { return x.log.cip; }).map(function (x) { return x.log.date; });
  var lim = function (k, base) { return [{ v: base * (1 + L[k][0] / 100), c: 'var(--warn)', n: t('l_watch'), p: sg(L[k][0], 0) + ' %' }, { v: base * (1 + L[k][1] / 100), c: 'var(--crit)', n: 'CIP', p: sg(L[k][1], 0) + ' %' }]; };
  var charts = '<div class="charts">' +
    chart('npf', t('npf'), 'm³/h', rows, function (x) { return x.n.npf; }, ref.qp, lim('npf', ref.qp), cips, 2) +
    chart('nsp', t('nsp'), '%', rows, function (x) { return x.n.nsp; }, ref.SP, lim('nsp', ref.SP), cips, 2) +
    chart('ndp', t('ndp'), 'bar', rows, function (x) { return x.n.ndp; }, ref.dP, lim('ndp', ref.dP), cips, 2) + '</div>' +
    '<h3>' + t('ctxH') + '</h3><div class="charts two">' +
    chart('tmp', t('c_temp'), '°C', rows, function (x) { return x.s.T; }, null, [], cips, 1) +
    chart('pfd', t('c_pf'), 'bar', rows, function (x) { return x.s.pf; }, null, [], cips, 2) + '</div>';
  var tbl = '<details class="how"><summary>' + t('tblH') + ' (' + N(rows.length) + ')</summary><div class="tbl"><table><thead><tr><th>' + t('f_date').replace(' *', '') + '</th><th class="r">°C</th><th class="r">Qp</th><th class="r">R %</th><th class="r">NDP</th><th class="r">TCF</th><th class="r">NPF</th><th class="r">Δ%</th><th class="r">NSP %</th><th class="r">Δ%</th><th class="r">NΔP</th><th class="r">Δ%</th></tr></thead><tbody>' +
    rows.slice().reverse().map(function (x) { var c = function (v, k, dir) { var l = E.levelOf(v, L[k], dir); return '<span class="' + (l === 'act' ? 'a' : l === 'watch' ? 'w' : '') + '">' + sg(v, 1) + '</span>'; };
      return '<tr' + (x.isRef ? ' class="ref"' : '') + '><td>' + N(esc(x.log.date)) + (x.log.cip ? ' <span class="pill ok">CIP</span>' : '') + '</td><td class="r">' + N(f(x.s.T, 1)) + '</td><td class="r">' + N(f(x.s.qp, 2)) + '</td><td class="r">' + N(f(x.s.R * 100, 1)) + '</td><td class="r">' + N(f(x.s.NDP, 2)) + '</td><td class="r">' + N(f(x.s.TCF, 3)) + '</td>' +
        '<td class="r">' + N(f(x.n.npf, 2)) + '</td><td class="r">' + N(c(x.n.dNpf, 'npf', -1)) + '</td><td class="r">' + N(f(x.n.nsp, 3)) + '</td><td class="r">' + N(c(x.n.dNsp, 'nsp', 1)) + '</td><td class="r">' + N(f(x.n.ndp, 2)) + '</td><td class="r">' + N(c(x.n.dNdp, 'ndp', 1)) + '</td></tr>'; }).join('') +
    '</tbody></table></div></details>';
  return tools + '<section class="rep"><b>TrueLoop · RO Normalize — ' + esc(p.name) + '</b> · ' + esc(p.code || '') + ' · ' + today() + '</section>' + verdict + stats + ctx +
    (r.skipped.length ? '<div class="msg warn">' + t('skippedN', { n: r.skipped.length }) + ' — <a href="#/logs?p=' + pid + '">' + t('nav_logs') + '</a></div>' : '') + charts + tbl + howPanel(p, r);
}
function nice(lo, hi) {
  if (hi - lo < 1e-9) { lo -= Math.abs(lo) * 0.05 || 1; hi += Math.abs(hi) * 0.05 || 1; }
  var span = hi - lo, st = Math.pow(10, Math.floor(Math.log10(span / 4))), k = span / 4 / st; st *= k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10;
  return { lo: Math.floor(lo / st) * st, hi: Math.ceil(hi / st) * st, st: st };
}
function tday(d) { return Date.parse(d + 'T00:00:00Z'); }
function chart(id, title, unit, rows, get, base, lines, cips, dec) {
  var W = 330, H = 190, pl = 38, pr = 10, pt = 12, pb = 24, pw = W - pl - pr, ph = H - pt - pb;
  var pts = rows.map(function (x) { return { x: tday(x.log.date) + (x.log.time ? (+x.log.time.slice(0, 2) * 60 + +x.log.time.slice(3, 5)) * 6e4 : 0), y: get(x), r: x }; }).filter(function (p) { return p.y != null && isFinite(p.y); });
  if (!pts.length) return '';
  var ys = pts.map(function (p) { return p.y; }).concat(base != null ? [base] : []).concat(lines.map(function (l) { return l.v; }));
  var sc = nice(Math.min.apply(null, ys), Math.max.apply(null, ys));
  var x0 = pts[0].x, x1 = pts[pts.length - 1].x; if (x1 === x0) { x0 -= 864e5; x1 += 864e5; }
  var X = function (v) { return pl + pw * (v - x0) / (x1 - x0); }, Y = function (v) { return pt + ph * (sc.hi - v) / (sc.hi - sc.lo); };
  var g = '';
  for (var v = sc.lo; v <= sc.hi + sc.st / 1e6; v += sc.st) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="var(--grid)"/><text x="' + (pl - 5) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end">' + (+v.toFixed(6)) + '</text>';
  // x ticks: up to 4 dates
  var nt = Math.min(4, pts.length), seen = {};
  for (var i = 0; i < nt; i++) {
    var pi = nt === 1 ? 0 : Math.round(i * (pts.length - 1) / (nt - 1)), pp = pts[pi], lab = dShort(pp.r.log.date); if (seen[lab]) continue; seen[lab] = 1;
    g += '<text x="' + X(pp.x).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? 'start' : i === nt - 1 ? 'end' : 'middle') + '">' + esc(lab) + '</text>';
  }
  g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + (pt + ph) + '" y2="' + (pt + ph) + '" stroke="var(--line)"/>';
  cips.forEach(function (d) { var cx = X(tday(d)); if (cx < pl || cx > W - pr) return; g += '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + pt + '" y2="' + (pt + ph) + '" stroke="var(--leaf)" stroke-dasharray="2 3"/><text class="lb" x="' + (cx + 3).toFixed(1) + '" y="' + (pt + 9) + '" style="fill:var(--good)">CIP</text>'; });
  var leg = [];
  if (base != null) { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(base).toFixed(1) + '" y2="' + Y(base).toFixed(1) + '" stroke="var(--muted)" stroke-dasharray="1 3" stroke-width="1.5"/>'; leg.push(['var(--muted)', t('baseL'), f(base, dec)]); }
  lines.forEach(function (l) { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(l.v).toFixed(1) + '" y2="' + Y(l.v).toFixed(1) + '" stroke="' + l.c + '" stroke-dasharray="5 4" stroke-width="1.5"/>'; leg.push([l.c, l.n, l.p + ' = ' + f(l.v, dec)]); });
  var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('');
  g += '<path d="' + d + '" fill="none" stroke="var(--series)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  var lp = pts[pts.length - 1];
  g += '<circle cx="' + X(lp.x).toFixed(1) + '" cy="' + Y(lp.y).toFixed(1) + '" r="4" fill="var(--series)" stroke="var(--card)" stroke-width="2"/>';
  g += '<line class="xh" y1="' + pt + '" y2="' + (pt + ph) + '" stroke="var(--muted)" visibility="hidden"/><circle class="xd" r="4.5" fill="var(--series)" stroke="var(--card)" stroke-width="2" visibility="hidden"/>';
  g += '<rect x="' + pl + '" y="0" width="' + pw + '" height="' + H + '" fill="transparent"/>';
  CH.push({ id: id, W: W, H: H, xs: pts.map(function (p) { return X(p.x); }), ys: pts.map(function (p) { return Y(p.y); }),
    tip: pts.map(function (p) { return p.r.log.date + ' · ' + f(p.y, dec) + ' ' + unit + (base ? ' (' + sg((p.y / base - 1) * 100, 1) + ' %)' : '') + ' · ' + f(p.r.s.T, 1) + ' °C'; }) });
  return '<div class="ch" id="ch_' + id + '"><h3>' + esc(title) + ' <span class="u">(' + esc(unit) + ')</span></h3>' +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title + ' (' + unit + ')') + '">' + g + '</svg>' +
    (leg.length ? '<div class="leg">' + leg.map(function (l) { return '<span><i style="--c:' + l[0] + '"></i>' + esc(l[1]) + ' ' + N(esc(l[2])) + '</span>'; }).join('') + '</div>' : '') + '<div class="tip" hidden></div></div>';
}
function bindCharts() {
  CH.forEach(function (c) {
    var box = $('ch_' + c.id); if (!box) return;
    var svg = box.querySelector('svg'), tip = box.querySelector('.tip'), xh = box.querySelector('.xh'), xd = box.querySelector('.xd');
    var move = function (ev) {
      var rc = svg.getBoundingClientRect(), px = (ev.clientX - rc.left) * c.W / rc.width, bi = 0, bd = 1e9;
      c.xs.forEach(function (x, i) { var dd = Math.abs(x - px); if (dd < bd) { bd = dd; bi = i; } });
      xh.setAttribute('x1', c.xs[bi]); xh.setAttribute('x2', c.xs[bi]); xh.setAttribute('visibility', 'visible');
      xd.setAttribute('cx', c.xs[bi]); xd.setAttribute('cy', c.ys[bi]); xd.setAttribute('visibility', 'visible');
      tip.hidden = false; tip.textContent = c.tip[bi];
      var br = box.getBoundingClientRect(), lx = c.xs[bi] / c.W * rc.width + rc.left - br.left, w = tip.offsetWidth;
      tip.style.left = Math.max(w / 2 + 4, Math.min(br.width - w / 2 - 4, lx)) + 'px'; tip.style.top = (c.ys[bi] / c.H * rc.height + rc.top - br.top) + 'px';
    };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', function () { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); xd.setAttribute('visibility', 'hidden'); });
  });
}
function howPanel(p, r) {
  var o = E.opt(p ? Object.assign({}, p, { K: (mem(p.membraneId) || {}).tcfK }) : {}), L = E.limitsOf(p), ar = TL.lang === 'ar';
  var K = o.K ? N(o.K) + ' K' : N('2640') + ' K (T ≥ 25 °C) / ' + N('3020') + ' K (T < 25 °C)';
  var c = function (s) { return '<code>' + s + '</code>'; };
  var items = ar ? [
    ['الـ Recovery', c('R = Qp / (Qp + Qc)') + ' — لو كتبت Feed flow بنحسب ' + c('Qc = Qf − Qp') + '.'],
    ['الـ TDS من الـ EC', c('TDS = f × EC') + '، ' + c('f = ' + o.tdsFactor) + ' mg/L لكل µS/cm (من إعدادات المشروع؛ الأحسن تحسبه من تحليل معمل)' + (o.tdsFactorP !== o.tdsFactor || o.tdsFactorC !== o.tdsFactor ? '، والـ permeate ' + c('f = ' + o.tdsFactorP) + ' والـ concentrate ' + c('f = ' + o.tdsFactorC) : '') + '. الـ permeate معظمه NaCl فمعامله أقل، والـ concentrate أعلى.'],
    ['متوسط تركيز الـ Feed-Concentrate', c('Cfc = Cf × ln(1/(1−R)) / R') + ' (log-mean)، أو ' + c('Cfc = (Cf + Cc)/2') + ' لو EC الـ concentrate متسجل.'],
    ['الضغط الأسموزي', o.osmModel === 'linear' ? c('π = kπ × TDS/1000 × (273.15+T)/298.15') + '، ' + c('kπ = ' + o.osmK) + ' bar لكل 1000 mg/L (تقريب خطي).' :
      c('π = Cfc × (T + 320) / 491,000') + ' لحد ' + N('20,000 mg/L') + '، وفوقها ' + c('π = (0.0117 Cfc − 34) / 14.23 × (T + 320) / 345') + ' (bar، T بالـ °C) — كتالوج DuPont FilmTec 45-D01504، Eq. 75/76.'],
    ['الـ Net Driving Pressure', c('ΔP = Pf − Pc') + '، ' + c('NDP = Pf − ΔP/2 − Pp − (πfc − πp)')],
    ['الـ ΔP لكل stage', 'لو سجّلت الضغط بين الـ stages (Pi): ' + c('ΔP1 = Pf − Pi') + '، ' + c('ΔP2 = Pi − Pc') + '، وكل واحد بيتصحح بنفس معامل الفلو. الحكم على أسوأ قيمة: الـ biofouling بيظهر في stage 1 والـ scaling في آخر stage، وممكن يستخبّوا في الـ ΔP الكلي.'],
    ['معامل تصحيح الحرارة', c('TCF = exp[K × (1/(273.15+T) − 1/298.15)]') + ' = بيحوّل الفلو عند T لـ 25 °C. ' + 'K = ' + K + ' — القيم الافتراضية من الـ Technical Manual بتاع DuPont FilmTec؛ كل مورد له رقمه، حطه في الغشاء.'],
    ['Normalized permeate flow', c('NPF = Qp,a × (NDPs / NDPa) × (TCFa / TCFs)')],
    ['Normalized salt passage', c('NSP = SPa × (Qp,a / Qp,s) × (TCFa / TCFs) × (Cfc,s / Cf,s) / (Cfc,a / Cf,a)') + '، ' + c('SP = Cp / Cf') + '، ' + c('Rejection = 100 − NSP') + '. الـ SP هنا على الـ feed (Cp / Cf) زي ASTM D4516؛ برامج زي WAVE بتعرض الـ rejection على متوسط الـ feed-concentrate، فالرقم المطلق بيختلف شوية، بس نسبة التغيّر عن المرجع هي هي.'],
    ['Normalized ΔP', c('NΔP = ΔPa × (Qavg,s / Qavg,a)^n') + '، ' + c('Qavg = (Qf + Qc)/2') + '، ' + c('n = ' + o.dpExp) + (TL.lang === 'ar' ? ' (FilmTec Eq. 67: الـ ΔP ∝ q<sub>fc</sub><sup>1.7</sup>)' : ' (FilmTec Eq. 67: ΔP ∝ q<sub>fc</sub><sup>1.7</sup>)')],
    ['الرموز', 'a = يوم القراءة، s = المرجع (baseline). الفلو m³/h، الضغط bar، الحرارة °C.'],
    ['حدود الغسيل', 'NPF ' + N(sg(L.npf[0], 0) + ' / ' + sg(L.npf[1], 0) + ' %') + ' · NSP ' + N(sg(L.nsp[0], 0) + ' / ' + sg(L.nsp[1], 0) + ' %') + ' · NΔP ' + N(sg(L.ndp[0], 0) + ' / ' + sg(L.ndp[1], 0) + ' %') + ' (خلي بالك / نظّف) — كتالوج FilmTec (45-D01504 جزء 6.3): نظّف لما الفلو ينزل 10 %، أو الـ salt passage يزيد 5–10 %، أو الـ ΔP يزيد 10–15 %. الحكم على متوسط آخر 3 قراءات، والمرجع متوسط أول 3 قراءات (خلال 3 أيام) من تاريخ المرجع. الـ EC لازم يكون معوَّض على 25 °C.'],
    ['ملحوظة', 'الطريقة دي (ASTM D4516) للترند والمقارنة. لمطالبات الضمان استخدم برنامج الـ normalization بتاع مورد الأغشية وقراءات أجهزة متعايرة.']
  ] : [
    ['Recovery', c('R = Qp / (Qp + Qc)') + ' — if you log feed flow, ' + c('Qc = Qf − Qp') + '.'],
    ['TDS from EC', c('TDS = f × EC') + ', ' + c('f = ' + o.tdsFactor) + ' mg/L per µS/cm (project setting; best set from a lab TDS/EC pair)' + (o.tdsFactorP !== o.tdsFactor || o.tdsFactorC !== o.tdsFactor ? '; permeate ' + c('f = ' + o.tdsFactorP) + ', concentrate ' + c('f = ' + o.tdsFactorC) : '') + '. Permeate is mostly NaCl so its factor is lower; concentrate higher.'],
    ['Feed-concentrate average', c('Cfc = Cf × ln(1/(1−R)) / R') + ' (log-mean), or ' + c('Cfc = (Cf + Cc)/2') + ' when concentrate EC is logged.'],
    ['Osmotic pressure', o.osmModel === 'linear' ? c('π = kπ × TDS/1000 × (273.15+T)/298.15') + ', ' + c('kπ = ' + o.osmK) + ' bar per 1000 mg/L (linear approximation).' :
      c('π = Cfc × (T + 320) / 491,000') + ' up to 20,000 mg/L, above it ' + c('π = (0.0117 Cfc − 34) / 14.23 × (T + 320) / 345') + ' (bar, T in °C) — DuPont FilmTec manual 45-D01504, Eq. 75/76.'],
    ['Net driving pressure', c('ΔP = Pf − Pc') + ', ' + c('NDP = Pf − ΔP/2 − Pp − (πfc − πp)')],
    ['ΔP per stage', 'When the interstage pressure (Pi) is logged: ' + c('ΔP1 = Pf − Pi') + ', ' + c('ΔP2 = Pi − Pc') + ', each with the same flow correction. The verdict uses the worst value: biofouling shows in stage 1 and scaling in the last stage, and either can hide in the total ΔP.'],
    ['Temperature correction', c('TCF = exp[K × (1/(273.15+T) − 1/298.15)]') + ' converts flow at T to 25 °C. K = ' + K + ' — defaults from the DuPont FilmTec technical manual; suppliers differ, enter yours in the membrane record.'],
    ['Normalized permeate flow', c('NPF = Qp,a × (NDPs / NDPa) × (TCFa / TCFs)')],
    ['Normalized salt passage', c('NSP = SPa × (Qp,a / Qp,s) × (TCFa / TCFs) × (Cfc,s / Cf,s) / (Cfc,a / Cf,a)') + ', ' + c('SP = Cp / Cf') + ', ' + c('Rejection = 100 − NSP') + '. SP is on the feed (Cp / Cf) as in ASTM D4516; programs such as WAVE quote rejection on the feed-concentrate average, so the absolute value differs a little, but the change against the baseline is the same.'],
    ['Normalized ΔP', c('NΔP = ΔPa × (Qavg,s / Qavg,a)^n') + ', ' + c('Qavg = (Qf + Qc)/2') + ', ' + c('n = ' + o.dpExp) + (TL.lang === 'ar' ? ' (FilmTec Eq. 67: الـ ΔP ∝ q<sub>fc</sub><sup>1.7</sup>)' : ' (FilmTec Eq. 67: ΔP ∝ q<sub>fc</sub><sup>1.7</sup>)')],
    ['Symbols', 'a = the logged day, s = the reference (baseline). Flow m³/h, pressure bar, temperature °C.'],
    ['Cleaning triggers', 'NPF ' + N(sg(L.npf[0], 0) + ' / ' + sg(L.npf[1], 0) + ' %') + ' · NSP ' + N(sg(L.nsp[0], 0) + ' / ' + sg(L.nsp[1], 0) + ' %') + ' · NΔP ' + N(sg(L.ndp[0], 0) + ' / ' + sg(L.ndp[1], 0) + ' %') + ' (watch / clean) — FilmTec manual 45-D01504 section 6.3: clean when normalized flow drops 10 %, salt passage rises 5–10 % or ΔP rises 10–15 %. The verdict uses the mean of the last 3 logs; the baseline is the mean of the first 3 logs (within 3 days) from the baseline date. EC must be compensated to 25 °C.'],
    ['Note', 'This method (ASTM D4516) is for trending and comparison. For warranty claims use the membrane supplier’s normalization software and calibrated instruments.']
  ];
  return '<details class="how" id="how"><summary>' + t('howH') + '</summary><div class="eq">' + items.map(function (i) { return '<p><b>' + esc(i[0]) + ':</b> ' + i[1] + '</p>'; }).join('') + '</div></details>';
}

/* ---------- membrane database ---------- */
var MEMK = ['model', 'maker', 'areaFt2', 'areaM2', 'gpd', 'm3d', 'rej', 'testP', 'testTds', 'testT', 'testRec', 'maxP', 'tcfK', 'dims', 'note'];
var MEMH = ['Model', 'Manufacturer', 'Area ft2', 'Area m2', 'Flow GPD', 'Flow m3/d', 'Rejection %', 'Test pressure bar', 'Test TDS mg/L', 'Test temp C', 'Test recovery %', 'Max pressure bar', 'TCF K', 'Dimensions', 'Note', 'Example'];
var MEMTXT = { model: 1, maker: 1, dims: 1, note: 1 };
function pMem() {
  return '<div class="msg warn">' + t('memNote') + '</div><div class="tools no-print"><input type="search" id="mSearch" placeholder="' + esc(t('memSearch')) + '" value="' + esc(ui.mq || '') + '" aria-label="' + esc(t('memSearch')) + '">' +
    '<button type="button" class="pri" data-act="newMem">' + t('newMem') + '</button><button type="button" data-act="impMem">' + t('importMem') + '</button>' +
    '<button type="button" data-act="xlsMem">' + t('excel') + '</button><button type="button" data-act="jsonMem">' + t('exportJson') + '</button></div><div id="list"></div>';
}
function listMem() {
  var el = $('list'); if (!el) return;
  var q = (ui.mq || '').toLowerCase(), ms = db.membranes.filter(function (m) { return !q || (m.model + ' ' + m.maker).toLowerCase().indexOf(q) > -1; });
  if (!ms.length) { el.innerHTML = '<div class="msg">' + t('noMem') + '</div>'; return; }
  el.innerHTML = '<div class="tbl cards"><table><thead><tr><th>' + t('m_model').replace(' *', '') + '</th><th>' + t('m_area') + '</th><th>' + t('m_flow') + '</th><th>' + t('m_rej') + '</th><th>' + t('m_test') + '</th><th>' + t('m_maxP') + '</th><th>TCF K</th><th>' + t('m_dims') + '</th><th></th></tr></thead><tbody>' +
    ms.map(function (m) {
      var used = db.projects.filter(function (p) { return p.membraneId === m.id; }).length;
      return '<tr><td class="full tw" data-l="' + esc(t('m_model').replace(' *', '')) + '"><b>' + esc(m.model) + '</b>' + (m.example ? ' <span class="pill ex">' + t('example') + '</span>' : '') + '<div class="muted" style="font-size:.78rem">' + esc(m.maker || '') + (used ? ' · ' + esc(t('memInUse', { n: used })) : '') + '</div></td>' +
        '<td data-l="' + esc(t('m_area')) + '"><div class="dl">' + N(f(num(m.areaFt2), 0) + ' ft²') + N(f(num(m.areaM2), 1) + ' m²') + '</div></td>' +
        '<td data-l="' + esc(t('m_flow')) + '"><div class="dl">' + N(f(num(m.gpd), 0) + ' GPD') + N(f(num(m.m3d), 1) + ' m³/d') + '</div></td>' +
        '<td data-l="' + esc(t('m_rej')) + '">' + N(f(num(m.rej), 2) + ' %') + '</td>' +
        '<td data-l="' + esc(t('m_test')) + '"><div class="dl">' + N(f(num(m.testP), 1) + ' bar · ' + f(num(m.testTds), 0) + ' mg/L') + N(f(num(m.testT), 0) + ' °C · ' + f(num(m.testRec), 0) + ' %') + '</div></td>' +
        '<td data-l="' + esc(t('m_maxP')) + '">' + N(f(num(m.maxP), 1) + ' bar') + '</td>' +
        '<td data-l="TCF K">' + (num(m.tcfK) ? N(f(num(m.tcfK), 0)) : '<span class="muted">' + t('defK') + '</span>') + '</td>' +
        '<td data-l="' + esc(t('m_dims')) + '" class="tw">' + esc(m.dims || '—') + '</td>' +
        '<td class="full no-print"><button type="button" class="sm" data-act="editMem" data-id="' + m.id + '">' + t('edit') + '</button> <button type="button" class="sm dan" data-act="delMem" data-id="' + m.id + '">' + t('del') + '</button></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function memForm(m) {
  var isNew = !m; m = m || { testT: 25 };
  var body = fs(t('memH'), fld('model', t('m_model'), m.model, { type: 'text', cls: 'wide' }) + fld('maker', t('m_maker'), m.maker, { type: 'text' }) + fld('dims', t('m_dims'), m.dims, { type: 'text' })) +
    fs(t('m_area') + ' / ' + t('m_flow'), fld('areaFt2', t('m_areaFt'), m.areaFt2) + fld('areaM2', t('m_areaM'), m.areaM2) + fld('gpd', t('m_gpd'), m.gpd) + fld('m3d', t('m_m3d'), m.m3d) + fld('rej', t('m_rej'), m.rej)) +
    fs(t('m_test'), fld('testP', t('m_testP'), m.testP) + fld('testTds', t('m_testTds'), m.testTds) + fld('testT', t('m_testT'), m.testT) + fld('testRec', t('m_testRec'), m.testRec)) +
    fs(t('m_maxP') + ' / TCF', fld('maxP', t('m_maxP'), m.maxP) + fld('tcfK', t('m_k'), m.tcfK, { hint: t('m_kHint') })) +
    fld('note', t('m_note'), m.note, { type: 'area' }) + fld('example', t('example') + ' — ' + t('memNote'), m.example, { type: 'check' });
  var last = {};
  dialog(isNew ? t('newMem').replace('+ ', '') : t('editMem'), body, function (v) {
    if (!v.model) return t('required', { f: t('m_model').replace(' *', '') });
    var o = isNew ? { id: uid('m') } : m;
    MEMK.forEach(function (k) { o[k] = MEMTXT[k] ? v[k] : (num(v[k]) == null ? '' : num(v[k])); });
    o.example = !!v.example;
    if (isNew) db.membranes.push(o);
    commit(); TL.toast(t('saved'));
  }, function (v, form) {   // keep ft2 <-> m2 and GPD <-> m3/d in step (fills the other field)
    var el = form.elements, pair = function (a, b, fwd, d) {
      if (v[a] !== last[a] && num(v[a]) != null) el[b].value = +fwd(num(v[a])).toFixed(d);
      last[a] = v[a]; last[b] = el[b].value;
    };
    if (v.areaFt2 !== last.areaFt2) pair('areaFt2', 'areaM2', E.conv.ft2ToM2, 2); else if (v.areaM2 !== last.areaM2) pair('areaM2', 'areaFt2', E.conv.m2ToFt2, 0);
    if (v.gpd !== last.gpd) pair('gpd', 'm3d', E.conv.gpdToM3d, 2); else if (v.m3d !== last.m3d) pair('m3d', 'gpd', E.conv.m3dToGpd, 0);
  });
}
function importMem(file) {
  var done = function (list) {
    var add = 0, upd = 0;
    list.forEach(function (x) {
      if (!x || !x.model) return;
      var o = db.membranes.filter(function (m) { return (x.id && m.id === x.id) || String(m.model).toLowerCase() === String(x.model).toLowerCase(); })[0];
      if (o) upd++; else { o = { id: x.id ? sid(x.id) : uid('m') }; db.membranes.push(o); add++; }
      MEMK.forEach(function (k) { if (x[k] != null) o[k] = MEMTXT[k] ? String(x[k]) : (num(x[k]) == null ? '' : num(x[k])); });
      o.example = !!x.example && x.example !== 'no' && x.example !== '0';
    });
    commit(); render(); TL.toast(t('memImp', { n: add, u: upd }));
  };
  if (/\.json$/i.test(file.name)) return file.text().then(function (s) { var j = JSON.parse(s); done(Array.isArray(j) ? j : j.membranes || []); }).catch(function () { TL.toast(t('badFile')); });
  TLO.readFile(file).then(function (rows) {
    var hi = rows.findIndex(function (r) { return r.some(function (c) { return /model/i.test(String(c)); }); }); if (hi < 0) return TL.toast(t('impNone'));
    var h = rows[hi].map(function (c) { return String(c).toLowerCase(); }), idx = function (re) { return h.findIndex(function (c) { return re.test(c); }); };
    var map = { model: /model/, maker: /manuf|maker|brand/, areaFt2: /ft/, areaM2: /m2|m²/, gpd: /gpd/, m3d: /m3\/d|m³\/d/, rej: /rej/, testP: /test p/, testTds: /test tds/, testT: /test t(emp)?\b/, testRec: /test rec/, maxP: /max/, tcfK: /tcf|\bk\b/, dims: /dim/, note: /note/, example: /example/ };
    var cols = {}; Object.keys(map).forEach(function (k) { cols[k] = idx(map[k]); });
    done(rows.slice(hi + 1).map(function (r) { var o = {}; Object.keys(cols).forEach(function (k) { if (cols[k] > -1) o[k] = r[cols[k]]; }); o.example = /yes|true|1/i.test(String(o.example || '')); return o; }));
  }).catch(function (e) { TL.toast(e.message); });
}
function memRows() { return [MEMH].concat(db.membranes.map(function (m) { return MEMK.map(function (k) { return m[k] == null ? '' : m[k]; }).concat([m.example ? 'yes' : '']); })); }

/* ---------- daily consumption ---------- */
var TABS = ['chem', 'prod', 'elec', 'feed', 'tank'], consLim = 31;
function pCons(q) {
  if (!db.projects.length) return '<div class="msg">' + t('noProj') + '</div>';
  var pid = q.p && proj(q.p) ? q.p : curP(), tab = TABS.indexOf(q.tab) > -1 ? q.tab : (ui.tab || 'chem'); ui.p = pid; ui.tab = tab; saveUi();
  var F = db.cons.fields[tab], rows = db.cons.rows.filter(function (r) { return r.projectId === pid && r.tab === tab; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var months = E.monthTotals(rows, F), mf = ui.cm && months.some(function (m) { return m.month === ui.cm; }) ? ui.cm : '';
  var head = '<div class="tools"><label style="flex:1 1 220px">' + t('filter') + projSelect('consP', pid, false) + '</label><label style="flex:0 1 170px">' + t('month') +
    '<select id="consM"><option value="">' + t('allMonths') + '</option>' + months.map(function (m) { return '<option value="' + m.month + '"' + (m.month === mf ? ' selected' : '') + '>' + mLong(m.month) + '</option>'; }).join('') + '</select></label>' +
    '<span class="sp"></span><button type="button" class="pri" data-act="addCons">' + t('addEntry') + '</button><button type="button" data-act="cfgCons">' + t('fieldCfg') + '</button><button type="button" data-act="xlsCons">' + t('excel') + '</button></div>' +
    '<div class="tabs no-print" role="tablist">' + TABS.map(function (k) { return '<button type="button" role="tab" data-act="tab" data-v="' + k + '" aria-selected="' + (k === tab) + '">' + t('t_' + k) + '</button>'; }).join('') + '</div>';
  var hcols = F.map(function (x) { return '<th class="r">' + esc(x.label) + (x.unit ? ' <span class="muted">(' + esc(x.unit) + ')</span>' : '') + '</th>'; }).join('');
  var mcols = F.map(function (x) { return '<th class="r">' + esc(x.label) + ' <span class="muted">(' + esc((x.unit ? x.unit + ' · ' : '') + (x.agg === 'avg' ? t('avgL') : t('sumL'))) + ')</span></th>'; }).join('');
  var secCol = tab === 'elec' || tab === 'prod';
  var mt = '<section class="card"><h2>' + t('monthly') + ' · ' + t('t_' + tab) + '</h2>' + (months.length ? '<div class="tbl"><table><thead><tr><th>' + t('month') + '</th><th class="r">' + t('days') + '</th>' + mcols + (secCol ? '<th class="r">' + t('sec') + '</th>' : '') + '</tr></thead><tbody>' +
    months.filter(function (m) { return !mf || m.month === mf; }).map(function (m) {
      var sec = secCol ? secOf(pid, m.month) : null;
      return '<tr><td>' + mLong(m.month) + '</td><td class="r">' + N(m.days) + '</td>' + F.map(function (x) { return '<td class="r">' + N(m.val[x.k] == null ? '—' : f(m.val[x.k], x.agg === 'avg' ? 2 : 1)) + '</td>'; }).join('') +
        (secCol ? '<td class="r">' + N(sec == null ? '—' : f(sec, 2)) + '</td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>' : '<div class="msg">' + t('noEntries') + '</div>') + '</section>';
  var list = rows.filter(function (r) { return !mf || r.date.slice(0, 7) === mf; });
  var et = '<section class="card"><h2>' + t('entries') + ' <span class="tag">' + N(list.length) + '</span></h2>' + (list.length ? '<div class="tbl cards"><table><thead><tr><th>' + t('f_date').replace(' *', '') + '</th>' + hcols + '<th></th></tr></thead><tbody>' +
    list.slice(0, consLim).map(function (r) {
      return '<tr><td class="full"><b>' + N(esc(r.date)) + '</b></td>' + F.map(function (x) { var v = r.v ? r.v[x.k] : ''; return '<td class="r" data-l="' + esc(x.label + (x.unit ? ' (' + x.unit + ')' : '')) + '">' + N(v === '' || v == null ? '—' : esc(v)) + '</td>'; }).join('') +
        '<td class="full no-print"><button type="button" class="sm" data-act="editCons" data-id="' + r.id + '">' + t('edit') + '</button> <button type="button" class="sm dan" data-act="delCons" data-id="' + r.id + '">' + t('del') + '</button></td></tr>';
    }).join('') + '</tbody></table></div>' + (list.length > consLim ? '<button type="button" class="no-print" data-act="moreCons" style="width:fit-content">' + t('more', { n: list.length - consLim }) + '</button>' : '') : '<div class="msg">' + t('noEntries') + '</div>') + '</section>';
  return head + mt + et;
}
function secOf(pid, month) {   // kWh per m3 permeate in a month: Electrical "Total" (or sum of all kWh columns) / Production "Permeate"
  var pick = function (tab) { return db.cons.rows.filter(function (r) { return r.projectId === pid && r.tab === tab && r.date.slice(0, 7) === month; }); };
  var FE = db.cons.fields.elec, tot = FE.filter(function (x) { return /total|إجمالي/i.test(x.label); })[0], kwh = 0, perm = 0;
  pick('elec').forEach(function (r) { if (tot) kwh += num(r.v[tot.k]) || 0; else FE.forEach(function (x) { if (/kwh/i.test(x.unit)) kwh += num(r.v[x.k]) || 0; }); });
  var pf = db.cons.fields.prod.filter(function (x) { return /perm|product|منتج/i.test(x.label); })[0];
  if (pf) pick('prod').forEach(function (r) { perm += num(r.v[pf.k]) || 0; });
  return kwh > 0 && perm > 0 ? kwh / perm : null;
}
function consForm(r) {
  var tab = ui.tab || 'chem', pid = curP(), isNew = !r; r = r || { date: today(), v: {} };
  var F = db.cons.fields[r.tab || tab];
  var body = fs(t('t_' + (r.tab || tab)), fld('date', t('f_date'), r.date, { type: 'date' }) + F.map(function (x) { return fld('v_' + x.k, x.label + (x.unit ? ' (' + x.unit + ')' : ''), r.v[x.k], { type: 'text' }); }).join(''));
  dialog(t('entryH') + ' · ' + ((proj(r.projectId || pid) || {}).name || ''), body, function (v) {
    if (!v.date) return t('required', { f: t('f_date').replace(' *', '') });
    var o = r;
    if (isNew) {
      o = db.cons.rows.filter(function (x) { return x.projectId === pid && x.tab === tab && x.date === v.date; })[0];
      if (o) TL.toast(t('dupDay')); else { o = { id: uid('c'), projectId: pid, tab: tab, v: {} }; db.cons.rows.push(o); }
    }
    o.date = v.date; F.forEach(function (x) { var s = v['v_' + x.k], n = num(s); o.v[x.k] = s === '' ? '' : (n != null && /^[\d\s.,\-]+$/.test(s) ? n : s); });
    touch(o.projectId); commit(); if (isNew && !TL.$('toast').textContent) TL.toast(t('saved'));
  });
}
function cfgForm() {
  var tab = ui.tab || 'chem', F = db.cons.fields[tab].map(function (x) { return Object.assign({}, x); });
  var rowsHtml = function () {
    return F.map(function (x, i) {
      return '<div class="fc"><input name="l_' + i + '" value="' + esc(x.label) + '" aria-label="' + esc(t('fLabel')) + '"><input name="u_' + i + '" value="' + esc(x.unit) + '" aria-label="' + esc(t('fUnit')) + '">' +
        '<select name="a_' + i + '" aria-label="' + esc(t('fAgg')) + '"><option value="sum"' + (x.agg !== 'avg' ? ' selected' : '') + '>' + t('sumL') + '</option><option value="avg"' + (x.agg === 'avg' ? ' selected' : '') + '>' + t('avgL') + '</option></select>' +
        '<button type="button" class="x" data-rmf="' + i + '" aria-label="' + t('del') + '">×</button></div>';
    }).join('');
  };
  var sync = function (form) { F.forEach(function (x, i) { var e = form.elements; if (e['l_' + i]) { x.label = e['l_' + i].value; x.unit = e['u_' + i].value; x.agg = e['a_' + i].value; } }); };
  dialog(t('cfgH', { t: t('t_' + tab) }), '<div class="fc muted" style="font-size:.76rem"><span>' + t('fLabel') + '</span><span>' + t('fUnit') + '</span><span>' + t('fAgg') + '</span><span></span></div><div id="fcRows" style="display:grid;gap:6px">' + rowsHtml() + '</div><button type="button" id="fcAdd" style="width:fit-content">' + t('addField') + '</button>', function (v, form) {
    sync(form); db.cons.fields[tab] = F.filter(function (x) { return x.label.trim(); }); commit(); TL.toast(t('saved'));
  });
  var form = $('dlg').querySelector('form');
  $('fcAdd').onclick = function () { sync(form); F.push({ k: 'f' + Date.now().toString(36), label: '', unit: '', agg: 'sum' }); $('fcRows').innerHTML = rowsHtml(); var ins = $('fcRows').querySelectorAll('input'); ins[ins.length - 2].focus(); };
  $('fcRows').onclick = function (e) { var b = e.target.closest('[data-rmf]'); if (!b) return; sync(form); F.splice(+b.dataset.rmf, 1); $('fcRows').innerHTML = rowsHtml(); };
}
function consSheets(pid) {
  var out = [], mon = [['Tab', 'Month', 'Days', 'Field', 'Unit', 'Monthly', 'Value']];
  TABS.forEach(function (tab) {
    var F = db.cons.fields[tab], rows = db.cons.rows.filter(function (r) { return r.projectId === pid && r.tab === tab; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    out.push({ name: D.en['t_' + tab], rows: [['Date'].concat(F.map(function (x) { return x.label + (x.unit ? ' (' + x.unit + ')' : ''); }))].concat(rows.map(function (r) { return [r.date].concat(F.map(function (x) { var v = r.v[x.k]; return v == null ? '' : v; })); })) });
    E.monthTotals(rows, F).reverse().forEach(function (m) { F.forEach(function (x) { if (m.val[x.k] != null) mon.push([D.en['t_' + tab], m.month, m.days, x.label, x.unit, x.agg === 'avg' ? 'average' : 'sum', +m.val[x.k].toFixed(3)]); }); });
  });
  out.push({ name: 'Monthly totals', rows: mon });
  return out;
}

/* ---------- array & serialization ---------- */
function arrOf(pid) { return db.arrays[pid] || (db.arrays[pid] = { pos: {} }); }
function completion(p) {
  var ps = E.positions(p), a = (db.arrays[p.id] || {}).pos || {}, n = ps.filter(function (k) { return a[k] && String(a[k].sn || '').trim(); }).length;
  return { n: n, tot: ps.length, pct: ps.length ? n / ps.length * 100 : 0 };
}
function pArray(q) {
  if (q.p && proj(q.p)) return arrEditor(proj(q.p));
  return '<div class="msg">' + t('arrNote') + '</div><div class="tools no-print"><input type="search" id="aSearch" placeholder="' + esc(t('arrSearch')) + '" value="' + esc(ui.aq || '') + '" aria-label="' + esc(t('arrSearch')) + '">' +
    '<select id="aSort" aria-label="' + esc(t('sortBy')) + '">' + [['mod', 's_mod'], ['new', 's_new'], ['name', 's_name'], ['comp', 's_comp']].map(function (o) { return '<option value="' + o[0] + '"' + (ui.as === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="pri" data-act="newProject">' + t('newProject') + '</button></div>' +
    '<section class="card"><input type="search" id="snSearch" placeholder="' + esc(t('serialSearch')) + '" aria-label="' + esc(t('serialSearch')) + '" style="font-family:var(--f-mono)"><div id="snRes"></div></section><div id="list"></div>';
}
function listArray() {
  var el = $('list'); if (!el) return;
  var q = (ui.aq || '').toLowerCase(), s = ui.as || 'mod';
  var ps = db.projects.filter(function (p) { return !q || [p.name, p.code, p.company].join(' ').toLowerCase().indexOf(q) > -1; }).map(function (p) { return { p: p, c: completion(p) }; });
  ps.sort(function (a, b) { if (s === 'name') return String(a.p.name).localeCompare(String(b.p.name)); if (s === 'comp') return b.c.pct - a.c.pct;
    var k = s === 'new' ? 'created' : 'modified'; return String(b.p[k] || '').localeCompare(String(a.p[k] || '')); });
  if (!ps.length) { el.innerHTML = '<div class="msg">' + t('noProjects') + '</div>'; return; }
  el.innerHTML = '<div class="pcards">' + ps.map(function (x) {
    var p = x.p, c = x.c;
    return '<a class="pc" href="#/array?p=' + p.id + '" style="text-decoration:none;color:inherit"><h3>' + esc(p.name) + (p.code ? ' <span class="tag">' + esc(p.code) + '</span>' : '') + '</h3>' +
      '<div class="meta">' + N(esc(p.array || '—') + ' × ' + esc(p.elemPerVessel || '—')) + ' · ' + esc(t('filled', { a: c.n, b: c.tot })) + '</div>' +
      '<div class="bar2" role="progressbar" aria-valuenow="' + Math.round(c.pct) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + c.pct.toFixed(1) + '%"></span></div>' +
      '<div class="meta">' + esc(t('complete', { p: f(c.pct, 0) })) + '</div></a>';
  }).join('') + '</div>';
}
function snSearch(q) {
  var el = $('snRes'); if (!el) return; q = String(q || '').trim().toLowerCase();
  if (q.length < 2) { el.innerHTML = ''; return; }
  var hits = [];
  Object.keys(db.arrays).forEach(function (pid) { var p = proj(pid), a = db.arrays[pid].pos || {}; if (!p) return;
    Object.keys(a).forEach(function (k) { if (String(a[k].sn || '').toLowerCase().indexOf(q) > -1) hits.push([p, k, a[k]]); }); });
  el.innerHTML = hits.length ? '<p class="muted">' + esc(t('snFound', { n: hits.length })) + '</p><div class="tbl"><table><thead><tr><th>' + t('serial') + '</th><th>' + t('th_proj') + '</th><th>' + t('position') + '</th><th>' + t('installDate') + '</th></tr></thead><tbody>' +
    hits.slice(0, 50).map(function (h) { return '<tr><td>' + N(esc(h[2].sn)) + '</td><td><a href="#/array?p=' + h[0].id + '">' + esc(h[0].name) + '</a></td><td>' + N(esc(h[1])) + '</td><td>' + N(esc(h[2].date || '—')) + '</td></tr>'; }).join('') + '</tbody></table></div>'
    : '<p class="muted">' + t('snNone') + '</p>';
}
function arrEditor(p) {
  var ps = E.positions(p), a = arrOf(p.id).pos, c = completion(p), st = E.parseArray(p.array), epv = num(p.elemPerVessel) || 0;
  var head = '<a class="back no-print" href="#/array">' + t('allArr') + '</a><section class="card"><h2>' + esc(p.name) + (p.code ? ' <span class="tag">' + esc(p.code) + '</span>' : '') + '</h2>' +
    '<div class="meta muted">' + N(esc(p.array || '—') + ' × ' + esc(p.elemPerVessel || '—') + ' = ' + (E.totalElements(p) || '—')) + ' elements · <span id="arrTxt">' + esc(t('filled', { a: c.n, b: c.tot }) + ' · ' + t('complete', { p: f(c.pct, 0) })) + '</span></div>' +
    '<div class="bar2"><span id="arrBar" style="width:' + c.pct.toFixed(1) + '%"></span></div>' +
    '<div class="row no-print"><label style="flex:0 1 200px">' + t('bulkDate') + '<input type="date" id="bulkD" value="' + today() + '"></label><button type="button" data-act="bulkDate">' + t('apply') + '</button>' +
    '<span class="sp"></span><button type="button" data-act="editProject" data-id="' + p.id + '">' + t('editProject') + '</button><button type="button" data-act="xlsArr">' + t('exportSn') + '</button></div></section>';
  if (!ps.length) return head + '<div class="msg warn">' + t('noArray') + '</div>';
  return head + '<div class="msg no-print">' + t('arrNote') + '</div>' + st.map(function (nv, si) {
    var vs = ''; for (var j = 1; j <= nv; j++) {
      var els = ''; for (var k = 1; k <= epv; k++) {
        var key = 'S' + (si + 1) + '-V' + (j < 10 ? '0' : '') + j + '-E' + k, x = a[key] || {};
        els += '<div class="el"><b>E' + k + '</b><input class="sn" data-pos="' + key + '" value="' + esc(x.sn || '') + '" aria-label="' + esc(key + ' ' + t('serial')) + '" autocomplete="off" spellcheck="false" enterkeyhint="next">' +
          '<button type="button" class="no-print" data-act="scan" data-pos="' + key + '" aria-label="' + esc(t('scan') + ' ' + key) + '">' + t('scan') + '</button>' +
          '<input type="date" data-posd="' + key + '" value="' + esc(x.date || '') + '" aria-label="' + esc(key + ' ' + t('installDate')) + '"></div>';
      }
      vs += '<div class="vs"><h4><span>' + t('vessel', { n: j }) + '</span><span class="n">S' + (si + 1) + '-V' + (j < 10 ? '0' : '') + j + '</span></h4>' + els + '</div>';
    }
    return '<section class="card stage"><h3>' + t('stage', { n: si + 1 }) + ' · ' + N(nv) + ' vessels</h3><div class="vessels">' + vs + '</div></section>';
  }).join('');
}
function arrMarkDups() {
  var ins = document.querySelectorAll('#app input.sn'), cnt = {};
  [].forEach.call(ins, function (i) { var v = i.value.trim().toLowerCase(); if (v) cnt[v] = (cnt[v] || 0) + 1; });
  // serials used in other projects count too
  var pid = R.q.p; Object.keys(db.arrays).forEach(function (k) { if (k === pid) return; var a = db.arrays[k].pos || {}; Object.keys(a).forEach(function (q) { var v = String(a[q].sn || '').trim().toLowerCase(); if (v) cnt[v] = (cnt[v] || 0) + 1; }); });
  [].forEach.call(ins, function (i) { var v = i.value.trim().toLowerCase(), d = v && cnt[v] > 1; i.classList.toggle('dup', !!d); i.title = d ? t('dupSn') : ''; });
  var p = proj(pid); if (!p) return; var c = completion(p);
  if ($('arrBar')) { $('arrBar').style.width = c.pct.toFixed(1) + '%'; $('arrTxt').textContent = t('filled', { a: c.n, b: c.tot }) + ' · ' + t('complete', { p: f(c.pct, 0) }); }
}
var arrTm;
function setPos(key, field, val) {
  var p = proj(R.q.p); if (!p) return; var a = arrOf(p.id).pos, x = a[key] || (a[key] = {});
  x[field] = val; if (field === 'sn' && val && !x.date) { x.date = ($('bulkD') || {}).value || today(); var d = document.querySelector('[data-posd="' + key + '"]'); if (d) d.value = x.date; }
  if (!x.sn && !x.date) delete a[key];
  p.modified = nowIso(); clearTimeout(arrTm); arrTm = setTimeout(persist, 300); arrMarkDups();
}
var cam = null;
function closeCam() { if (!cam) return; cam.stop = true; if (cam.stream) cam.stream.getTracks().forEach(function (tr) { tr.stop(); }); cam = null; }
function scan(key) {
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { TL.toast(t('noScan')); var i = document.querySelector('[data-pos="' + key + '"].sn'); if (i) i.focus(); return; }
  dialog(t('scanTitle') + ' · ' + key, '<video class="cam" id="camV" playsinline muted></video><p class="muted" id="camS"></p>', null);
  var c = cam = { stop: false };
  Promise.resolve(BarcodeDetector.getSupportedFormats ? BarcodeDetector.getSupportedFormats() : undefined).then(function (fmts) {
    var det = new BarcodeDetector(fmts && fmts.length ? { formats: fmts } : undefined);
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (stream) {
      if (c.stop) { stream.getTracks().forEach(function (tr) { tr.stop(); }); return; }
      c.stream = stream; var v = $('camV'); v.srcObject = stream; return v.play().then(function () {
        var loop = function () {
          if (c.stop) return;
          det.detect(v).then(function (codes) {
            if (c.stop) return;
            if (codes && codes.length) {
              var val = String(codes[0].rawValue || '').trim(), inp = document.querySelector('input.sn[data-pos="' + key + '"]');
              if (inp) { inp.value = val; setPos(key, 'sn', val); }
              TL.toast(t('scanned', { s: val })); closeCam(); $('dlg').close(); focusNext(inp); return;
            }
            setTimeout(loop, 250);
          }).catch(function () { setTimeout(loop, 400); });
        };
        loop();
      });
    });
  }).catch(function (e) { var s = $('camS'); if (s) s.textContent = t('camErr', { e: e.message || e.name }); closeCam(); });
}
function focusNext(inp) { if (!inp) return; var all = [].slice.call(document.querySelectorAll('#app input.sn')), i = all.indexOf(inp); if (all[i + 1]) { all[i + 1].focus(); all[i + 1].select(); } }
function arrRows(p) {
  var a = (db.arrays[p.id] || {}).pos || {};
  return [['Project', 'Code', 'Position', 'Stage', 'Vessel', 'Element', 'Serial', 'Install date']].concat(E.positions(p).map(function (k) {
    var m = /^S(\d+)-V(\d+)-E(\d+)$/.exec(k), x = a[k] || {}; return [p.name, p.code || '', k, +m[1], +m[2], +m[3], x.sn || '', x.date || ''];
  }));
}

/* ---------- backup / demo ---------- */
function backup() {
  db.meta.backup = nowIso(); persist();
  dlText('TrueLoop_RO_backup_' + today() + '.json', JSON.stringify({ app: 'trueloop-ro-normalize', v: 1, exported: db.meta.backup, data: db }, null, 1));
  nav(R.page);
}
function restore(file) {
  file.text().then(function (s) {
    var j = JSON.parse(s), d = j && j.data ? j.data : j;
    if (!d || !Array.isArray(d.projects) || !Array.isArray(d.logs)) throw new Error('bad');
    try { localStorage.setItem(KEY + '_undo', JSON.stringify(db)); ui.undo = 1; saveUi(); } catch (e) {}
    db = fix(d); commit(); TL.toast(t('restored')); render();
  }).catch(function () { TL.toast(t('badFile')); });
}
function undoRestore() {
  try { var d = JSON.parse(localStorage.getItem(KEY + '_undo') || 'null'); if (d) { db = fix(d); commit(); } localStorage.removeItem(KEY + '_undo'); } catch (e) {}
  ui.undo = 0; saveUi(); render();
}
function removeDemo() {
  var ids = db.projects.filter(function (p) { return p.demo; }).map(function (p) { return p.id; });
  db.projects = db.projects.filter(function (p) { return !p.demo; });
  db.logs = db.logs.filter(function (l) { return ids.indexOf(l.projectId) < 0; });
  db.cons.rows = db.cons.rows.filter(function (r) { return ids.indexOf(r.projectId) < 0; });
  ids.forEach(function (id) { delete db.arrays[id]; });
}
function loadDemo() {
  removeDemo();
  var s = S0();
  db.projects = s.projects.concat(db.projects); db.logs = db.logs.concat(s.logs); db.cons.rows = db.cons.rows.concat(s.cons.rows);
  Object.keys(s.arrays).forEach(function (k) { db.arrays[k] = s.arrays[k]; });
  s.membranes.forEach(function (m) { if (!mem(m.id)) db.membranes.push(m); });
  TABS.forEach(function (tab) { var have = {}; db.cons.fields[tab].forEach(function (x) { have[x.k] = 1; }); s.cons.fields[tab].forEach(function (x) { if (!have[x.k]) db.cons.fields[tab].push(x); }); });
  ui.p = s.projects[0].id; ui.rg = 'all'; saveUi(); commit(); TL.toast(t('demoLoaded')); go('dash', { p: ui.p });
}
function xlsAll() {
  var projRows = [['ID', 'Name', 'Code', 'Company', 'Location', 'Water', 'Membrane', 'Elements/vessel', 'Array', 'Total elements', 'Baseline date', 'Reference', 'TDS factor', 'TDS factor permeate', 'TDS factor concentrate', 'Osmotic bar/1000 mg/L', 'dP exponent', 'NPF watch %', 'NPF CIP %', 'NSP watch %', 'NSP CIP %', 'NdP watch %', 'NdP CIP %', 'Notes']]
    .concat(db.projects.map(function (p) { var L = E.limitsOf(p), m = mem(p.membraneId); return [p.id, p.name, p.code || '', p.company || '', p.location || '', p.water || '', m ? m.model : '', p.elemPerVessel || '', p.array || '', E.totalElements(p) || '', p.baseDate || '', p.refMode || 'log',
      p.tdsFactor || '', p.tdsFactorP || '', p.tdsFactorC || '', p.osmK || '', p.dpExp || '', L.npf[0], L.npf[1], L.nsp[0], L.nsp[1], L.ndp[0], L.ndp[1], p.notes || '']; }));
  var cons = [['Project', 'Tab', 'Date', 'Field', 'Unit', 'Value']];
  db.cons.rows.forEach(function (r) { var p = proj(r.projectId) || {}; (db.cons.fields[r.tab] || []).forEach(function (x) { var v = r.v[x.k]; if (v !== '' && v != null) cons.push([p.name || '', D.en['t_' + r.tab], r.date, x.label, x.unit, v]); }); });
  var sn = [['Project', 'Code', 'Position', 'Stage', 'Vessel', 'Element', 'Serial', 'Install date']];
  db.projects.forEach(function (p) { arrRows(p).slice(1).forEach(function (r) { sn.push(r); }); });
  XLSXOut.save('TrueLoop_RO_all_' + today() + '.xlsx', [{ name: 'Projects', rows: projRows }, { name: 'Logs', rows: logRowsXls(E.sortLogs(db.logs)) }, { name: 'Membranes', rows: memRows() }, { name: 'Consumption', rows: cons }, { name: 'Serials', rows: sn }]);
}

/* ---------- events ---------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  var a = el.dataset.act, id = el.dataset.id;
  if (a === 'backup') backup();
  else if (a === 'restore') pickFile('.json,application/json', restore);
  else if (a === 'undoRestore') undoRestore();
  else if (a === 'xlsAll') xlsAll();
  else if (a === 'demo') loadDemo();
  else if (a === 'demoRm') { removeDemo(); commit(); render(); }
  else if (a === 'wipe') { if (armed(el)) { db = blank(); ui = {}; saveUi(); commit(); TL.toast(t('wiped')); render(); } }
  else if (a === 'newProject') projForm(null);
  else if (a === 'editProject') projForm(proj(id));
  else if (a === 'delProject') { if (armed(el)) delProject(id); }
  else if (a === 'addLog') logForm(null, ui.lf || curP());
  else if (a === 'editLog') logForm(db.logs.filter(function (l) { return l.id === id; })[0]);
  else if (a === 'delLog') { if (armed(el)) { var lg = db.logs.filter(function (l) { return l.id === id; })[0]; db.logs = db.logs.filter(function (l) { return l.id !== id; }); if (lg) touch(lg.projectId); commit(); TL.toast(t('deleted')); render(); } }
  else if (a === 'impLogs') pickFile('.xlsx,.csv,.txt,.tsv', function (file) {
    TLO.readFile(file).then(function (rows) {
      var r = importLogs(rows, ui.lf || ''), m = $('impMsg');
      render(); m = $('impMsg'); if (m) m.innerHTML = '<div class="msg ' + (r.err ? 'bad' : 'ok') + '">' + esc(r.err || t('impDone', { n: r.add, u: r.upd, s: r.skip })) + '</div>';
    }).catch(function (er) { TL.toast(er.message); });
  })
  else if (a === 'tplLogs') tplLogs();
  else if (a === 'xlsLogs') xlsLogs();
  else if (a === 'recalc') { var msg = recalcAll(); render(); var m2 = $('impMsg'); if (m2) m2.innerHTML = '<div class="msg ok">' + esc(msg) + '</div>'; }
  else if (a === 'moreLogs') { logLim += 100; render(); }
  else if (a === 'moreCons') { consLim += 62; render(); }
  else if (a === 'range') { ui.rg = el.dataset.v; saveUi(); render(); }
  else if (a === 'newMem') memForm(null);
  else if (a === 'editMem') memForm(mem(id));
  else if (a === 'delMem') { if (armed(el)) { db.membranes = db.membranes.filter(function (m) { return m.id !== id; }); commit(); TL.toast(t('deleted')); render(); } }
  else if (a === 'impMem') pickFile('.json,.xlsx,.csv', importMem);
  else if (a === 'xlsMem') XLSXOut.save('TrueLoop_membranes_' + today() + '.xlsx', [{ name: 'Membranes', rows: memRows() }]);
  else if (a === 'jsonMem') dlText('TrueLoop_membranes_' + today() + '.json', JSON.stringify({ app: 'trueloop-ro-normalize', membranes: db.membranes }, null, 1));
  else if (a === 'tab') go('cons', { p: curP(), tab: el.dataset.v });
  else if (a === 'addCons') consForm(null);
  else if (a === 'editCons') consForm(db.cons.rows.filter(function (r) { return r.id === id; })[0]);
  else if (a === 'delCons') { if (armed(el)) { db.cons.rows = db.cons.rows.filter(function (r) { return r.id !== id; }); commit(); TL.toast(t('deleted')); render(); } }
  else if (a === 'cfgCons') cfgForm();
  else if (a === 'xlsCons') { var pc = proj(curP()); if (pc) XLSXOut.save('TrueLoop_consumption_' + fname(pc.code || pc.name) + '_' + today() + '.xlsx', consSheets(pc.id)); }
  else if (a === 'scan') scan(el.dataset.pos);
  else if (a === 'bulkDate') { var bd = $('bulkD').value; if (!bd) return; [].forEach.call(document.querySelectorAll('#app input.sn'), function (i) { var d = document.querySelector('[data-posd="' + i.dataset.pos + '"]'); if (i.value.trim() && d && !d.value) { d.value = bd; setPos(i.dataset.pos, 'date', bd); } }); }
  else if (a === 'xlsArr') { var pa = proj(R.q.p); if (pa) XLSXOut.save('TrueLoop_serials_' + fname(pa.code || pa.name) + '_' + today() + '.xlsx', [{ name: 'Serials', rows: arrRows(pa) }]); }
});
var inTm;
document.addEventListener('input', function (e) {
  var el = e.target, id = el.id;
  if (id === 'pSearch') { ui.pq = el.value; saveUi(); listProjects(); }
  else if (id === 'mSearch') { ui.mq = el.value; saveUi(); listMem(); }
  else if (id === 'aSearch') { ui.aq = el.value; saveUi(); listArray(); }
  else if (id === 'snSearch') { clearTimeout(inTm); inTm = setTimeout(function () { snSearch(el.value); }, 150); }
  else if (el.classList && el.classList.contains('sn') && el.dataset.pos) setPos(el.dataset.pos, 'sn', el.value.trim());
});
document.addEventListener('change', function (e) {
  var el = e.target, id = el.id;
  if (id === 'pSort') { ui.ps = el.value; saveUi(); listProjects(); }
  else if (id === 'aSort') { ui.as = el.value; saveUi(); listArray(); }
  else if (id === 'logF') { ui.lf = el.value; if (el.value) ui.p = el.value; saveUi(); logLim = 40; go('logs', { p: el.value }); }
  else if (id === 'dashP') { ui.p = el.value; saveUi(); go('dash', { p: el.value }); }
  else if (id === 'consP') { ui.p = el.value; saveUi(); go('cons', { p: el.value, tab: ui.tab }); }
  else if (id === 'consM') { ui.cm = el.value; saveUi(); render(); }
  else if (el.dataset && el.dataset.posd) setPos(el.dataset.posd, 'date', el.value);
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('sn')) { e.preventDefault(); focusNext(e.target); }
});
window.addEventListener('hashchange', render);
window.addEventListener('storage', function (e) { if (e.key === KEY) { db = load(); cache = {}; render(); } });

/* ---------- start ---------- */
TL.init({ root: '../../', dict: D, title: 'title', ver: VER, id: 'ro-normalize', onLang: render });
TL.$('verTxt').textContent = 'v' + VER;
TL.$('printBtn').onclick = function () { var h = $('how'); if (h) h.open = true; window.print(); };
TL.applyLang();
window.__ro = { db: function () { return db; }, ser: ser, E: E };
})();
