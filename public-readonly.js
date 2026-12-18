(()=>{
 function openDay(date){
  if(!payload)return;
  openPhaseModal();dom.phaseDate.value=date;dom.phaseDate.onchange()
 }
 document.querySelector('#writeCycle').onclick=()=>openDay(extraDays().at(-1));
 document.querySelectorAll('.dayCycle').forEach(b=>b.onclick=()=>openDay(b.dataset.day));
 document.querySelector('#cycleExport').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({cycles:manualCycles},null,2)],{type:'application/json'}));a.download='南七作手-情绪周期.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 };
})();
