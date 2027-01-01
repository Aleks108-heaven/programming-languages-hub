/* A deliberately small syntax highlighter: comments, strings, numbers and keywords. Output is escaped HTML. */
import {esc} from './dom.js';
const words = s => new Set(s.split(' '));
const C_LIKE = 'if else for while do switch case default break continue return try catch finally throw new class interface enum static public private protected final const void this super import package true false null instanceof in';
const KEYWORDS = {
  Python: words('def return if elif else for while in not and or is None True False import from as with try except finally raise class async await yield lambda pass assert'),
  JavaScript: words(C_LIKE + ' let var function export from async await of typeof undefined delete yield extends'),
  TypeScript: words(C_LIKE + ' let var function export from async await of typeof undefined type readonly number string boolean unknown any as implements extends'),
  Java: words(C_LIKE + ' var record extends implements throws int long boolean byte double char sealed permits'),
  Kotlin: words(C_LIKE + ' fun val var when object data suspend is as by override companion'),
  'C#': words(C_LIKE + ' using namespace var string int long bool byte decimal object record readonly async await foreach is and or not get set out ref nullable'),
  Go: words('package import func return if else for range switch case default break continue var const type struct interface map chan go defer select nil true false string int int64 byte bool error'),
  Rust: words('fn let mut if else match for while loop in return use mod pub struct enum impl trait where self Self true false as ref move async await dyn const static i32 u32 bool str'),
  'C++': words(C_LIKE + ' include auto int bool char double long unsigned struct namespace using template typename nullptr constexpr noexcept override virtual delete'),
  Swift: words('func let var if else guard for in while return struct class enum protocol extension import try catch do throw throws async await nil true false self init some any where switch case default'),
  PHP: words(C_LIKE + ' function fn echo array string int bool float mixed foreach as use declare exit match readonly namespace'),
  Ruby: words('def end if elsif else unless while until do begin rescue ensure raise return yield class module self nil true false and or not in then case when puts require freeze'),
  SQL: words('select from where join left right inner outer on group by having order limit offset insert into values update set delete create table index unique primary key foreign references not null and or as with union all distinct case when then else end begin commit rollback explain analyze asc desc in is like between exists over partition recursive check default returning conflict do nothing'),
  Bash: words('if then else fi for in do done while case esac function return local export set echo git cd rm'),
  YAML: words('true false null'),
};
const ALIAS = {Shell: 'Bash', js: 'JavaScript'};
const HASH = new Set(['Python', 'Ruby', 'Bash', 'YAML', 'PHP']), SLASH = new Set(['JavaScript', 'TypeScript', 'Java', 'Kotlin', 'C#', 'Go', 'Rust', 'C++', 'Swift', 'PHP']);

function pattern(lang) {
  const comment = [];
  if (HASH.has(lang)) comment.push('(?<![\\w$&{])#[^\\n]*');
  if (SLASH.has(lang)) comment.push('(?<!:)//[^\\n]*', '/\\*[\\s\\S]*?\\*/');
  if (lang === 'SQL') comment.push('--[^\\n]*');
  const strings = ['"""[\\s\\S]*?"""', '"(?:\\\\.|[^"\\\\\\n])*"', "'(?:\\\\.|[^'\\\\\\n])*'"];
  if (lang === 'JavaScript' || lang === 'TypeScript' || lang === 'Go') strings.push('`(?:\\\\.|[^`\\\\])*`');
  if (lang === 'Rust') strings[2] = "'(?:\\\\.|[^'\\\\\\n])'";   // a lone quote is a lifetime, not a string
  return new RegExp([comment.length ? `(?<c>${comment.join('|')})` : '(?<c>(?!))', `(?<s>${strings.join('|')})`, '(?<n>\\b\\d[\\d_]*(?:\\.\\d+)?\\b)', '(?<w>[A-Za-z_]\\w*)'].join('|'), 'g');
}

export function highlight(code, label) {
  const first = label.split(' ')[0], lang = ALIAS[first] ?? first, keywords = KEYWORDS[lang];
  if (!keywords || label.includes('traceback')) return esc(code);
  let out = '', last = 0;
  for (const m of code.matchAll(pattern(lang))) {
    const g = m.groups, word = lang === 'SQL' ? g.w?.toLowerCase() : g.w;
    const kind = g.c ? 'c' : g.s ? 's' : g.n ? 'n' : keywords.has(word) ? 'k' : code[m.index + m[0].length] === '(' ? 'f' : '';
    out += esc(code.slice(last, m.index)) + (kind ? `<span class="t-${kind}">${esc(m[0])}</span>` : esc(m[0]));
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
