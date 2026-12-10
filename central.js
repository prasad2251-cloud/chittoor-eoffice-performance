(function(){
  const endpoint = window.EOFFICE_API_URL || '';
  const configured = endpoint.startsWith('https://script.google.com/macros/s/') && endpoint.endsWith('/exec');
  const status = () => document.getElementById('uploadStatus');
  function jsonp(url){ return new Promise((resolve,reject)=>{ const cb='eofficeCb_'+Date.now()+'_'+Math.floor(Math.random()*10000); const s=document.createElement('script'); const timer=setTimeout(()=>{cleanup();reject(new Error('Central database did not respond. Check Apps Script deployment and URL.'));},15000); function cleanup(){clearTimeout(timer);delete window[cb];s.remove();} window[cb]=v=>{cleanup();resolve(v);}; s.onerror=()=>{cleanup();reject(new Error('Could not connect to central database.'));}; s.src=url+(url.includes('?')?'&':'?')+'callback='+cb+'&_='+Date.now(); document.head.appendChild(s); }); }
  window.loadCentralEofficeData = async function(){ if(!configured) return false; const r=await jsonp(endpoint); if(!r.ok) throw new Error(r.error||'Central database error'); if(r.data && Array.isArray(r.data.records) && r.data.records.length){ window.setUploadedEofficeData(r.data); const s=status(); if(s) s.textContent='✓ Latest centrally saved report loaded for all users.'; return true; } return false; };
  window.saveCentralEofficeData = async function(data,password){ if(!configured) throw new Error('Admin setup is incomplete: paste the Apps Script Web App URL into config.js and commit it.');
    // no-cors avoids browser preflight for Apps Script. Verify by reading the saved data back.
    await fetch(endpoint,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'save',password:password,data:data})});
    await new Promise(r=>setTimeout(r,1800));
    const saved=await jsonp(endpoint);
    if(!saved.ok || !saved.data || saved.data.source_file!==data.source_file || saved.data.records.length!==data.records.length) throw new Error('The central save could not be verified. Check the Admin password and Apps Script deployment permissions.');
    return true;
  };
  document.addEventListener('DOMContentLoaded',()=>{
    const admin=document.getElementById('adminLoginBtn'), fileLabel=document.getElementById('chooseExcelLabel'), fileInput=document.getElementById('eofficeExcel');
    if(fileLabel) fileLabel.style.display='none';
    if(admin) admin.addEventListener('click',()=>{
      const pass=window.prompt('Enter E-Office Dashboard Admin password:');
      if(pass===null) return;
      if(!pass){alert('Password is required.');return;}
      window.__eofficeAdminPassword=pass;
      if(fileLabel) fileLabel.style.display='inline-flex';
      if(status()) status().textContent='Admin mode enabled in this browser. Select the latest Excel report to publish it for all users.';
      admin.textContent='🔓 Admin Mode';
    });
    if(fileInput) fileInput.addEventListener('change',async()=>{
      if(!fileInput.files || !fileInput.files[0]) return;
      // upload.js parses and raises eoffice:data-updated; save is handled below.
    });
    window.addEventListener('eoffice:data-updated',async()=>{
      if(!window.__eofficeAdminPassword || !window.__eofficeLastParsedData) return;
      const s=status(); if(s) s.textContent='Saving report to central database…';
      try { await window.saveCentralEofficeData(window.__eofficeLastParsedData,window.__eofficeAdminPassword); if(s) s.textContent='✓ Report saved centrally. All dashboard users will now see this version.'; alert('E-Office report successfully published for all users.'); }
      catch(e){ if(s) s.textContent='Central save failed: '+e.message; alert('Upload was read in this browser, but central save failed. '+e.message); }
    });
  });
})();
