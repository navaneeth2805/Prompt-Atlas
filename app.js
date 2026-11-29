<<<<<<< HEAD
"use strict";
const byId = id => document.getElementById(id);
const section = byId("library");
const dialog = byId("detail");
const search = byId("query");
const field = byId("field");
const sort = byId("sort");
const pageSize = 12;
const palette = ["#f1dfbf","#d3e4d9","#dce2f5","#f5d9d1","#e5dcf1","#d2e9e5"];
const labels = ["Business","Marketing","Sales","Social media","Copywriting","Web development","Design","Programming","AI & prompting","Automation","School","University","Teaching","Careers","Human resources","Freelancing","E-commerce","Finance","Real estate","Operations","Customer service","Video & audio","Productivity","Research","Professions","Master prompts","Business automation","AI agents","ChatGPT","Claude","Gemini"];
const featureIds = ["001","201","C-01","241","881","401","041","321","841","681","A-01","761"];
const rank = new Map(featureIds.map((id,i) => [id,i]));
function completeText(p) {
  return [sharedText[p.role],sharedText[p.context],"Task: " + p.task,"Expected output: " + p.output,sharedText[p.instructions]].join("\n\n");
}
const lookup = new Map(prompts.map(p => [p.id,p]));
const searchable = new Map(prompts.map(p => [p.id,[p.id,p.title,fields[p.field],p.task,p.output,p.fields,labels[p.field]].join(" ").toLowerCase()]));
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem("prompt-atlas-saved") || "[]");
  if (Array.isArray(ids)) ids.filter(id => lookup.has(id)).forEach(id => saved.add(id));
} catch {}
let scope = "all", savedOnly = false, page = 1, active = null, results = [], openingButton = null;
let timer;
function notify(message) {
  clearTimeout(timer);
  byId("notice").textContent = message;
  if(dialog.open) byId("dialog-status").textContent = message;
  timer = setTimeout(() => { byId("notice").textContent = ""; },2200);
}
function button(label, className, handler) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = label; b.className = className;
  b.addEventListener("click",handler);
  return b;
}
function element(tag, className, value) {
  const el = document.createElement(tag);
  el.className = className; el.textContent = value;
  return el;
}
function save(p) {
  if(saved.has(p.id)) saved.delete(p.id); else saved.add(p.id);
  let persisted = true;
  try { localStorage.setItem("prompt-atlas-saved",JSON.stringify([...saved])); }
  catch { persisted = false; }
  render();
  if(dialog.open) updateSaveDetail();
  notify(persisted ? (saved.has(p.id) ? "Prompt saved" : "Removed from saved") : "Saved list updated for this session");
}
function updateSaveDetail() {
  byId("save-detail").textContent = saved.has(active.id) ? "Remove from saved" : "Save prompt";
}
function openPrompt(p,trigger) {
  active = p; openingButton = trigger;
  byId("detail-id").textContent = "PROMPT / " + p.id;
  byId("detail-field").textContent = fields[p.field];
  byId("detail-title").textContent = p.title;
  byId("detail-use").textContent = p.use;
  byId("editor").value = completeText(p);
  byId("copy-detail").textContent = "Copy prompt";
  byId("dialog-status").textContent = "";
  updateSaveDetail(); dialog.showModal(); byId("close").focus();
}
function card(p) {
  const article = document.createElement("article");
  article.className = "card"; article.style.setProperty("--tint",palette[p.field % palette.length]);
  const top = element("div","card-top","");
  const heart = button(saved.has(p.id) ? "\u2665" : "\u2661","heart",() => {
    save(p);
    const controls = [...byId("cards").querySelectorAll(".heart")];
    (controls.find(b => b.dataset.id === p.id) || controls[0] || byId("reset")).focus();
  });
  heart.dataset.id = p.id;
  heart.setAttribute("aria-label",(saved.has(p.id) ? "Unsave " : "Save ") + p.title);
  heart.setAttribute("aria-pressed",String(saved.has(p.id)));
  top.append(element("span","card-meta","PROMPT / " + p.id),heart);
  const h = document.createElement("h3");
  const open = event => openPrompt(p,event.currentTarget);
  h.append(button(p.title,"",open));
  const foot = element("div","card-foot","");
  const read = button("Open prompt","open",open); read.dataset.id = p.id;
  read.setAttribute("aria-label","Open " + p.title);
  const category = button(labels[p.field],"tag",() => browseCategory(p.field));
  category.setAttribute("aria-label","Browse category: " + fields[p.field]);
  foot.append(category,read);
  article.append(top,h,element("p","",p.task),foot);
  return article;
}
function render() {
  const words = search.value.trim().toLowerCase().replace(/^#/, "").split(/\s+/).filter(Boolean);
  const choice = field.value;
  results = prompts.filter(p =>
    (!savedOnly || saved.has(p.id)) && (!choice || p.field === Number(choice)) &&
    (scope === "all" || (scope === "core" ? p.field < 25 : p.field >= 25)) &&
    words.every(w => searchable.get(p.id).includes(w)));
  if(sort.value === "title") results.sort((a,b) => a.title.localeCompare(b.title));
  if(sort.value === "curated") results.sort((a,b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  const pages = Math.max(1,Math.ceil(results.length/pageSize));
  page = Math.min(page,pages);
  byId("cards").replaceChildren(...results.slice((page-1)*pageSize,page*pageSize).map(card));
  byId("count").textContent = results.length.toLocaleString("en-US") + (results.length === 1 ? " prompt" : " prompts");
  byId("saved-count").textContent = saved.size;
  byId("library-title").textContent = savedOnly ? "Saved prompts" : (choice ? fields[Number(choice)].replace(/^Bonus [A-F]: /,"") : "Explore prompts");
  byId("saved").setAttribute("aria-pressed",String(savedOnly));
  byId("browse").setAttribute("aria-pressed",String(!savedOnly));
  document.querySelectorAll("[data-scope]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.scope === scope)));
  byId("empty").hidden = results.length > 0;
  byId("empty-title").textContent = savedOnly && !saved.size ? "Your saved prompts live here" : "No matching prompts";
  byId("empty-copy").textContent = savedOnly && !saved.size ? "Select the heart on any prompt to keep it in this browser." : "Try another keyword or choose a different field.";
  byId("paging").hidden = pages < 2;
  byId("previous").disabled = page === 1; byId("next").disabled = page === pages;
  byId("page").textContent = "Page " + page + " of " + pages;
}
function changeView(onlySaved) {
  savedOnly = onlySaved; search.value = ""; field.value = ""; scope = "all"; page = 1;
  render(); section.scrollIntoView();
}
function browseCategory(index) {
  savedOnly = false;
  scope = index < 25 ? "core" : "bonus";
  field.value = String(index);
  search.value = "";
  page = 1;
  render();
  section.scrollIntoView();
  byId("library-title").focus({preventScroll:true});
}

const categoryGroups = [
  ["Business & operations", [0,14,15,17,18,19,20]],
  ["Marketing & media", [1,2,3,4,16,21]],
  ["Technology & design", [5,6,7,8,9]],
  ["Education & research", [10,11,12,23]],
  ["Careers & productivity", [13,22,24]],
  ["Bonus collections", [25,26,27,28,29,30]]
];
const categoryCounts = Array(fields.length).fill(0);
prompts.forEach(p => categoryCounts[p.field]++);
for (const [name, indices] of categoryGroups) {
  const group = document.createElement("details");
  const summary = document.createElement("summary");
  const count = indices.reduce((sum,i) => sum + categoryCounts[i],0);
  summary.append(element("strong","",name),element("span","group-count",count + " prompts"));
  const list = element("ul","category-list","");
  for (const index of indices) {
    const label = fields[index].replace(/^Bonus [A-F]: /,"");
    const item = document.createElement("li");
    const jump = button("","category-jump",() => browseCategory(index));
    jump.append(element("span","",label),element("span","category-count",String(categoryCounts[index])));
    jump.setAttribute("aria-label",label + ", " + categoryCounts[index] + " prompts");
    item.append(jump);
    list.append(item);
  }
  group.append(summary,list);
  byId("category-groups").append(group);
}
fields.forEach((name,i) => field.append(new Option(name,String(i))));
search.addEventListener("input",() => {page=1;render();});
field.addEventListener("change",() => {
  if (field.value && scope !== "all") scope = Number(field.value) < 25 ? "core" : "bonus";
  page=1; render();
});
sort.addEventListener("change",() => {page=1;render();});
document.querySelectorAll("[data-scope]").forEach(b => b.addEventListener("click",() => {
  scope=b.dataset.scope; page=1;
  if(field.value && ((scope === "core" && Number(field.value)>=25) || (scope === "bonus" && Number(field.value)<25))) field.value="";
  render();
}));
byId("browse").onclick = () => changeView(false);
byId("saved").onclick = () => changeView(true);
byId("reset").onclick = () => changeView(false);
byId("previous").onclick = () => { page--; render(); section.scrollIntoView(); };
byId("next").onclick = () => { page++; render(); section.scrollIntoView(); };
byId("close").onclick = () => dialog.close();
dialog.addEventListener("close",() => {
  const trigger = openingButton?.isConnected ? openingButton : [...byId("cards").querySelectorAll(".open")].find(b => b.dataset.id === active.id);
  (trigger || byId("saved")).focus({preventScroll:true});
});
byId("save-detail").onclick = () => save(active);
byId("copy-detail").onclick = async () => {
  const editor = byId("editor");
  let copied = false;
  try { await navigator.clipboard.writeText(editor.value); copied=true; }
  catch { editor.focus(); editor.select(); try { copied=document.execCommand("copy"); } catch {} }
  const message = copied ? "Copied!" : "Text selected. Use your device’s Copy command.";
  byId("copy-detail").textContent = copied ? message : "Copy prompt";
  byId("dialog-status").textContent = message;
  if(!copied) byId("detail-use").textContent = message;
};
byId("editor").addEventListener("input",() => {byId("copy-detail").textContent="Copy prompt";});
document.addEventListener("keydown",e => {
  if(e.key === "/" && !dialog.open && !["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); search.focus();
  }
});
byId("toplink").onclick = e => { e.preventDefault(); window.scrollTo(0,0); document.querySelector(".brand").focus({preventScroll:true}); };
render();
=======
"use strict";
const byId = id => document.getElementById(id);
const section = byId("library");
const dialog = byId("detail");
const search = byId("query");
const field = byId("field");
const sort = byId("sort");
const pageSize = 12;
const palette = ["#f1dfbf","#d3e4d9","#dce2f5","#f5d9d1","#e5dcf1","#d2e9e5"];
const labels = ["Business","Marketing","Sales","Social media","Copywriting","Web development","Design","Programming","AI & prompting","Automation","School","University","Teaching","Careers","Human resources","Freelancing","E-commerce","Finance","Real estate","Operations","Customer service","Video & audio","Productivity","Research","Professions","Master prompts","Business automation","AI agents","ChatGPT","Claude","Gemini"];
const featureIds = ["001","201","C-01","241","881","401","041","321","841","681","A-01","761"];
const rank = new Map(featureIds.map((id,i) => [id,i]));
function completeText(p) {
  return [sharedText[p.role],sharedText[p.context],"Task: " + p.task,"Expected output: " + p.output,sharedText[p.instructions]].join("\n\n");
}
const lookup = new Map(prompts.map(p => [p.id,p]));
const searchable = new Map(prompts.map(p => [p.id,[p.id,p.title,fields[p.field],p.task,p.output,p.fields,labels[p.field]].join(" ").toLowerCase()]));
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem("prompt-atlas-saved") || "[]");
  if (Array.isArray(ids)) ids.filter(id => lookup.has(id)).forEach(id => saved.add(id));
} catch {}
let scope = "all", savedOnly = false, page = 1, active = null, results = [], openingButton = null;
let timer;
function notify(message) {
  clearTimeout(timer);
  byId("notice").textContent = message;
  if(dialog.open) byId("dialog-status").textContent = message;
  timer = setTimeout(() => { byId("notice").textContent = ""; },2200);
}
function button(label, className, handler) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = label; b.className = className;
  b.addEventListener("click",handler);
  return b;
}
function element(tag, className, value) {
  const el = document.createElement(tag);
  el.className = className; el.textContent = value;
  return el;
}
function save(p) {
  if(saved.has(p.id)) saved.delete(p.id); else saved.add(p.id);
  let persisted = true;
  try { localStorage.setItem("prompt-atlas-saved",JSON.stringify([...saved])); }
  catch { persisted = false; }
  render();
  if(dialog.open) updateSaveDetail();
  notify(persisted ? (saved.has(p.id) ? "Prompt saved" : "Removed from saved") : "Saved list updated for this session");
}
function updateSaveDetail() {
  byId("save-detail").textContent = saved.has(active.id) ? "Remove from saved" : "Save prompt";
}
function openPrompt(p,trigger) {
  active = p; openingButton = trigger;
  byId("detail-id").textContent = "PROMPT / " + p.id;
  byId("detail-field").textContent = fields[p.field];
  byId("detail-title").textContent = p.title;
  byId("detail-use").textContent = p.use;
  byId("editor").value = completeText(p);
  byId("copy-detail").textContent = "Copy prompt";
  byId("dialog-status").textContent = "";
  updateSaveDetail(); dialog.showModal(); byId("close").focus();
}
function card(p) {
  const article = document.createElement("article");
  article.className = "card"; article.style.setProperty("--tint",palette[p.field % palette.length]);
  const top = element("div","card-top","");
  const heart = button(saved.has(p.id) ? "\u2665" : "\u2661","heart",() => {
    save(p);
    const controls = [...byId("cards").querySelectorAll(".heart")];
    (controls.find(b => b.dataset.id === p.id) || controls[0] || byId("reset")).focus();
  });
  heart.dataset.id = p.id;
  heart.setAttribute("aria-label",(saved.has(p.id) ? "Unsave " : "Save ") + p.title);
  heart.setAttribute("aria-pressed",String(saved.has(p.id)));
  top.append(element("span","card-meta","PROMPT / " + p.id),heart);
  const h = document.createElement("h3");
  const open = event => openPrompt(p,event.currentTarget);
  h.append(button(p.title,"",open));
  const foot = element("div","card-foot","");
  const read = button("Open prompt","open",open); read.dataset.id = p.id;
  read.setAttribute("aria-label","Open " + p.title);
  const category = button(labels[p.field],"tag",() => browseCategory(p.field));
  category.setAttribute("aria-label","Browse category: " + fields[p.field]);
  foot.append(category,read);
  article.append(top,h,element("p","",p.task),foot);
  return article;
}
function render() {
  const words = search.value.trim().toLowerCase().replace(/^#/, "").split(/\s+/).filter(Boolean);
  const choice = field.value;
  results = prompts.filter(p =>
    (!savedOnly || saved.has(p.id)) && (!choice || p.field === Number(choice)) &&
    (scope === "all" || (scope === "core" ? p.field < 25 : p.field >= 25)) &&
    words.every(w => searchable.get(p.id).includes(w)));
  if(sort.value === "title") results.sort((a,b) => a.title.localeCompare(b.title));
  if(sort.value === "curated") results.sort((a,b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  const pages = Math.max(1,Math.ceil(results.length/pageSize));
  page = Math.min(page,pages);
  byId("cards").replaceChildren(...results.slice((page-1)*pageSize,page*pageSize).map(card));
  byId("count").textContent = results.length.toLocaleString("en-US") + (results.length === 1 ? " prompt" : " prompts");
  byId("saved-count").textContent = saved.size;
  byId("library-title").textContent = savedOnly ? "Saved prompts" : (choice ? fields[Number(choice)].replace(/^Bonus [A-F]: /,"") : "Explore prompts");
  byId("saved").setAttribute("aria-pressed",String(savedOnly));
  byId("browse").setAttribute("aria-pressed",String(!savedOnly));
  document.querySelectorAll("[data-scope]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.scope === scope)));
  byId("empty").hidden = results.length > 0;
  byId("empty-title").textContent = savedOnly && !saved.size ? "Your saved prompts live here" : "No matching prompts";
  byId("empty-copy").textContent = savedOnly && !saved.size ? "Select the heart on any prompt to keep it in this browser." : "Try another keyword or choose a different field.";
  byId("paging").hidden = pages < 2;
  byId("previous").disabled = page === 1; byId("next").disabled = page === pages;
  byId("page").textContent = "Page " + page + " of " + pages;
}
function changeView(onlySaved) {
  savedOnly = onlySaved; search.value = ""; field.value = ""; scope = "all"; page = 1;
  render(); section.scrollIntoView();
}
function browseCategory(index) {
  savedOnly = false;
  scope = index < 25 ? "core" : "bonus";
  field.value = String(index);
  search.value = "";
  page = 1;
  render();
  section.scrollIntoView();
  byId("library-title").focus({preventScroll:true});
}

const categoryGroups = [
  ["Business & operations", [0,14,15,17,18,19,20]],
  ["Marketing & media", [1,2,3,4,16,21]],
  ["Technology & design", [5,6,7,8,9]],
  ["Education & research", [10,11,12,23]],
  ["Careers & productivity", [13,22,24]],
  ["Bonus collections", [25,26,27,28,29,30]]
];
const categoryCounts = Array(fields.length).fill(0);
prompts.forEach(p => categoryCounts[p.field]++);
for (const [name, indices] of categoryGroups) {
  const group = document.createElement("details");
  const summary = document.createElement("summary");
  const count = indices.reduce((sum,i) => sum + categoryCounts[i],0);
  summary.append(element("strong","",name),element("span","group-count",count + " prompts"));
  const list = element("ul","category-list","");
  for (const index of indices) {
    const label = fields[index].replace(/^Bonus [A-F]: /,"");
    const item = document.createElement("li");
    const jump = button("","category-jump",() => browseCategory(index));
    jump.append(element("span","",label),element("span","category-count",String(categoryCounts[index])));
    jump.setAttribute("aria-label",label + ", " + categoryCounts[index] + " prompts");
    item.append(jump);
    list.append(item);
  }
  group.append(summary,list);
  byId("category-groups").append(group);
}
fields.forEach((name,i) => field.append(new Option(name,String(i))));
search.addEventListener("input",() => {page=1;render();});
field.addEventListener("change",() => {
  if (field.value && scope !== "all") scope = Number(field.value) < 25 ? "core" : "bonus";
  page=1; render();
});
sort.addEventListener("change",() => {page=1;render();});
document.querySelectorAll("[data-scope]").forEach(b => b.addEventListener("click",() => {
  scope=b.dataset.scope; page=1;
  if(field.value && ((scope === "core" && Number(field.value)>=25) || (scope === "bonus" && Number(field.value)<25))) field.value="";
  render();
}));
byId("browse").onclick = () => changeView(false);
byId("saved").onclick = () => changeView(true);
byId("reset").onclick = () => changeView(false);
byId("previous").onclick = () => { page--; render(); section.scrollIntoView(); };
byId("next").onclick = () => { page++; render(); section.scrollIntoView(); };
byId("close").onclick = () => dialog.close();
dialog.addEventListener("close",() => {
  const trigger = openingButton?.isConnected ? openingButton : [...byId("cards").querySelectorAll(".open")].find(b => b.dataset.id === active.id);
  (trigger || byId("saved")).focus({preventScroll:true});
});
byId("save-detail").onclick = () => save(active);
byId("copy-detail").onclick = async () => {
  const editor = byId("editor");
  let copied = false;
  try { await navigator.clipboard.writeText(editor.value); copied=true; }
  catch { editor.focus(); editor.select(); try { copied=document.execCommand("copy"); } catch {} }
  const message = copied ? "Copied!" : "Text selected. Use your device’s Copy command.";
  byId("copy-detail").textContent = copied ? message : "Copy prompt";
  byId("dialog-status").textContent = message;
  if(!copied) byId("detail-use").textContent = message;
};
byId("editor").addEventListener("input",() => {byId("copy-detail").textContent="Copy prompt";});
document.addEventListener("keydown",e => {
  if(e.key === "/" && !dialog.open && !["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); search.focus();
  }
});
byId("toplink").onclick = e => { e.preventDefault(); window.scrollTo(0,0); document.querySelector(".brand").focus({preventScroll:true}); };
render();
>>>>>>> d28ab36345d35d4c22dfdbafbd04e4f3ad9de7c1
