const history = document.getElementById('chat-history');
const uInput = document.getElementById('user-input');
const fInput = document.getElementById('file-input');
const load = document.getElementById('loading');

function updateInfo() {
    const file = fInput.files[0];
    const info = document.getElementById('file-name');
    if(info) info.innerText = file ? `[${file.name.toUpperCase()}]` : '';
}

function addMsg(text, type, img = null) {
    const div = document.createElement('div');
    div.className = `msg ${type}`;
    const content = document.createElement('div');
    
    if(type === 'ai') {
        content.innerHTML = marked.parse(text);
    } else {
        content.innerText = `>_ ${text}`;
    }
    
    div.appendChild(content);
    if(img) {
        const i = document.createElement('img');
        i.src = img;
        div.appendChild(i);
    }

    history.appendChild(div);
    history.scrollTop = history.scrollHeight;
    div.querySelectorAll('pre code').forEach((b) => hljs.highlightElement(b));
}

async function send() {
    const text = uInput.value.trim();
    const file = fInput.files[0];
    if(!text && !file) return;

    let b64 = null, mime = "", display = null;

    if(file) {
        const reader = new FileReader();
        const p = new Promise(r => {
            reader.onload = (e) => {
                display = e.target.result;
                b64 = e.target.result.split(',')[1];
                mime = file.type;
                r();
            };
        });
        reader.readAsDataURL(file);
        await p;
    }

    addMsg(text || "[DATOS_IMAGEN]", "user", display);
    uInput.value = ""; fInput.value = ""; 
    if(load) load.classList.remove('hidden');

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, imageData: b64, mimeType: mime })
        });
        
        const data = await res.json();
        if(load) load.classList.add('hidden');

        if(data.response) {
            addMsg(data.response, "ai");
        } else {
            addMsg("ERROR: " + (data.error || "Respuesta nula"), "ai");
        }
    } catch (e) {
        if(load) load.classList.add('hidden');
        addMsg("FALLO DE CONEXIÓN", "ai");
    }
}

uInput.addEventListener('keypress', e => e.key === 'Enter' && send());