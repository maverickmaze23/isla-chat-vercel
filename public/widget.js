
(function(){
  function h(tag, props, ...kids){ const el = document.createElement(tag);
    if(props) Object.assign(el, props);
    kids.forEach(k=>el.appendChild(typeof k==="string"?document.createTextNode(k):k));
    return el; }
  function styleTag(css){ const s=document.createElement('style'); s.appendChild(document.createTextNode(css)); return s; }

  window.IslaChat = {
    mount({ el, apiBase, brand }){
      const root = (typeof el === 'string') ? document.querySelector(el) : el;
      if(!root) return console.error('IslaChat: mount target not found:', el);
      if(!apiBase) return console.error('IslaChat: apiBase required');

      const css = `
      .isla-wrap{position:fixed; right:20px; bottom:20px; font-family:system-ui,Segoe UI,Arial; z-index:999999;}
      .isla-btn{border:0; padding:10px 14px; border-radius:999px; box-shadow:0 6px 20px rgba(0,0,0,.15); cursor:pointer; background:${(brand&&brand.primary)||'#0f766e'}; color:#fff; font-weight:600;}
      .isla-panel{width:340px; height:460px; background:#fff; border-radius:16px; box-shadow:0 12px 30px rgba(0,0,0,.2); padding:12px; margin-bottom:10px; display:none;}
      .isla-header{font-weight:600; margin-bottom:8px;}
      .isla-log{height:360px; overflow:auto; display:flex; flex-direction:column; gap:8px; margin-bottom:8px;}
      .isla-user{align-self:flex-end; background:#e5e7eb; padding:8px 10px; border-radius:14px; max-width:85%; white-space:pre-wrap;}
      .isla-assistant{align-self:flex-start; background:#f8fafc; padding:8px 10px; border-radius:14px; max-width:85%; white-space:pre-wrap;}
      form input{width:100%; padding:10px; border-radius:12px; border:1px solid #ddd;}
      `;
      document.head.appendChild(styleTag(css));

      const btn = h("button",{className:"isla-btn", onclick: toggle}, "Chat");
      const panel = h("div",{className:"isla-panel"});
      const header = h("div",{className:"isla-header"}, (brand && brand.welcome) || "Hi! I’m Isla Assistant.");
      const log = h("div",{className:"isla-log"});
      const form = h("form");
      const input = h("input",{placeholder:"Ask a question about our services..."});
      form.appendChild(input);
      form.onsubmit = async (e)=>{
        e.preventDefault();
        const userText = input.value.trim(); if(!userText) return;
        appendBubble('user', userText); input.value="";
        const reader = await postStream(apiBase + "/api/chat", { message: userText });
        let modelText = "";
        const assistantBubble = appendBubble('assistant', "");
        try {
          while(true){
            const { value, done } = await reader.read(); if(done) break;
            const chunk = new TextDecoder().decode(value);
            chunk.split("\n\n").forEach(line=>{
              if(!line.startsWith("data:")) return;
              try{
                const payload = JSON.parse(line.replace(/^data:\s*/, ""));
                if(payload.delta){ modelText += payload.delta; assistantBubble.textContent = modelText; }
                if(payload.error){ assistantBubble.textContent = 'Sorry—there was a server error.'; }
              }catch{ /* ignore */ }
            });
            panel.scrollTop = panel.scrollHeight;
          }
        } catch(e){ assistantBubble.textContent = 'Connection interrupted.'; }
      };

      function appendBubble(role, text){
        const bubble = h("div",{className: role==='user'?'isla-user':'isla-assistant'}, text);
        log.appendChild(bubble);
        panel.scrollTop = panel.scrollHeight;
        return bubble;
      }
      async function postStream(url, body){
        const resp = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
        if(!resp.ok || !resp.body) throw new Error('Bad response');
        return resp.body.getReader();
      }
      function toggle(){ panel.style.display = panel.style.display==='none'?'block':'none'; }

      panel.append(header, log, form);
      const wrap = h("div",{className:"isla-wrap"}, btn, panel);
      root.appendChild(wrap);
    }
  };
})();
