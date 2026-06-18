/* ═══════════════════════════════════════════
   GARIMPO CRM — script.js
   Mantém: busca avançada, busca_textual, carteira, whatsapp, garimpar, cliente
   Adiciona: paginação (offset), Load More, toast, copiar CNPJ
═══════════════════════════════════════════ */

// Estado global da busca para paginação
const state = {
    currentPayload: null,
    offset: 0,
    total: 0,
    loaded: 0,
    loading: false,
    PER_PAGE: 20
};

// ─── TABS ─────────────────────────────────
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav li').forEach(el => el.classList.remove('active'));

    document.getElementById(`tab-${tabId}`).classList.add('active');
    document.getElementById(`nav-${tabId}`)?.classList.add('active');

    if (tabId === 'meus_clientes') carregarCarteira();
}

// ─── TOAST ────────────────────────────────
function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    const icon  = toast.querySelector('i');
    document.getElementById('toast-msg').textContent = msg;
    toast.className = `show ${type}`;
    icon.className = type === 'success'
        ? 'fa-solid fa-circle-check'
        : 'fa-solid fa-triangle-exclamation';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.className = '', 3000);
}

// ─── COPIAR CNPJ ──────────────────────────
function copiarCNPJ(cnpj) {
    navigator.clipboard.writeText(cnpj).then(() => showToast(`CNPJ ${cnpj} copiado!`));
}

// ─── LIMPAR FILTROS ───────────────────────
function limparFiltros() {
    document.getElementById('termo').value = '';
    document.getElementById('cnaes').value = '';
    document.getElementById('natureza_juridica').value = '';
    document.getElementById('uf').value = 'TO';
    document.getElementById('municipio').value = 'PALMAS';
    document.getElementById('bairro').value = '';
    document.getElementById('cep').value = '';
    document.getElementById('ddd').value = '';
    document.getElementById('data_inicio').value = '';
    document.getElementById('data_fim').value = '';
    document.getElementById('cap_min').value = '';
    document.getElementById('cap_max').value = '';
    // Reset situação para ATIVA
    const sel = document.getElementById('situacao_cadastral');
    Array.from(sel.options).forEach(o => { o.selected = o.value === 'ATIVA'; });
    // Reset switches
    ['inc_secundaria','so_mei','exc_mei','so_matriz','so_filial','com_telefone','so_fixo','so_celular','com_email']
        .forEach(id => { document.getElementById(id).checked = false; });
    showToast('Filtros limpos!');
}

// ─── MONTAR PAYLOAD ───────────────────────
function montarPayload(offset = 0) {
    const toArr = str => str ? str.split(',').map(s => s.trim()).filter(s => s) : [];

    const termo        = document.getElementById('termo').value.trim().toUpperCase();
    const cnaes        = toArr(document.getElementById('cnaes').value);
    const natJur       = toArr(document.getElementById('natureza_juridica').value);
    const ufs          = toArr(document.getElementById('uf').value.trim().toUpperCase());
    const municipios   = toArr(document.getElementById('municipio').value.trim().toUpperCase());
    const bairros      = toArr(document.getElementById('bairro').value.trim().toUpperCase());
    const ceps         = toArr(document.getElementById('cep').value.trim());
    const ddds         = toArr(document.getElementById('ddd').value.trim());
    const dataInicio   = document.getElementById('data_inicio').value;
    const dataFim      = document.getElementById('data_fim').value;
    const capMin       = parseFloat(document.getElementById('cap_min').value) || 0;
    const capMax       = parseFloat(document.getElementById('cap_max').value) || 0;
    const situacaoSel  = Array.from(document.getElementById('situacao_cadastral').selectedOptions).map(o => o.value);
    const incSec       = document.getElementById('inc_secundaria').checked;
    const soMei        = document.getElementById('so_mei').checked;
    const excMei       = document.getElementById('exc_mei').checked;
    const soMatriz     = document.getElementById('so_matriz').checked;
    const soFilial     = document.getElementById('so_filial').checked;
    const comTelefone  = document.getElementById('com_telefone').checked;
    const soFixo       = document.getElementById('so_fixo').checked;
    const soCelular    = document.getElementById('so_celular').checked;
    const comEmail     = document.getElementById('com_email').checked;

    const dataAbertura = {};
    if (dataInicio) dataAbertura.gte = new Date(dataInicio).toISOString();
    if (dataFim)    dataAbertura.lte = new Date(dataFim).toISOString();

    const payload = {
        "cnpj": [],
        "cnpj_raiz": [],
        "situacao_cadastral": situacaoSel.length ? situacaoSel : ["ATIVA"],
        "codigo_atividade_principal": cnaes,
        "codigo_natureza_juridica": natJur,
        "incluir_atividade_secundaria": incSec,
        "uf": ufs,
        "municipio": municipios,
        "bairro": bairros,
        "cep": ceps,
        "ddd": ddds,
        "data_abertura": Object.keys(dataAbertura).length ? dataAbertura : {},
        "capital_social": { "minimo": capMin, "maximo": capMax },
        "mei":    { "optante": soMei,  "excluir_optante": excMei },
        "simples":{ "optante": false,  "excluir_optante": false },
        "mais_filtros": {
            "somente_matriz": soMatriz,
            "somente_filial": soFilial,
            "com_email": comEmail,
            "com_telefone": comTelefone,
            "somente_fixo": soFixo,
            "somente_celular": soCelular
        },
        "limite": state.PER_PAGE,
        "offset": offset
    };

    if (termo) {
        payload.busca_textual = [{
            "texto": [termo],
            "tipo_busca": "exata",
            "razao_social": true,
            "nome_fantasia": true,
            "nome_socio": false
        }];
    }

    return payload;
}

// ─── BUSCAR (primeira página) ─────────────
document.getElementById('search-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-buscar');
    const container = document.getElementById('results-container');

    state.offset  = 0;
    state.loaded  = 0;
    state.total   = 0;
    state.loading = true;

    btn.innerHTML = '<span class="loader"></span> Buscando...';
    btn.disabled  = true;

    container.innerHTML = `
        <div class="empty-state">
            <span class="loader" style="width:40px;height:40px;border-width:3px;"></span>
            <p style="margin-top:16px;color:var(--text-3);">Vasculhando a base de dados...</p>
        </div>`;

    document.getElementById('results-header').style.display = 'none';
    document.getElementById('results-info').style.display   = 'none';

    const payload = montarPayload(0);
    state.currentPayload = payload;

    try {
        const data = await chamarAPI(payload);

        state.total  = data.total || 0;
        state.loaded = (data.cnpjs || []).length;
        state.offset = state.loaded;

        container.innerHTML = '';
        atualizarContadores();

        if (data.cnpjs && data.cnpjs.length > 0) {
            data.cnpjs.forEach(emp => container.appendChild(criarCard(emp)));
            if (state.loaded < state.total) adicionarBotaoCarregarMais(container);
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon"><i class="fa-solid fa-magnifying-glass"></i></div>
                    <h3>Nenhum resultado</h3>
                    <p>Tente ajustar os filtros ou ampliar a pesquisa.</p>
                </div>`;
        }
    } catch (err) {
        console.error(err);
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon" style="border-color:rgba(239,68,68,0.3)"><i class="fa-solid fa-triangle-exclamation" style="color:var(--red)"></i></div>
                <h3>Erro na busca</h3>
                <p>${err.message || 'Tente novamente em instantes.'}</p>
            </div>`;
    } finally {
        btn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Pesquisar';
        btn.disabled  = false;
        state.loading = false;
    }
});

// ─── CARREGAR MAIS ─────────────────────────
function adicionarBotaoCarregarMais(container) {
    const wrap = document.createElement('div');
    wrap.className = 'load-more-container';
    wrap.id = 'load-more-wrap';

    const btn = document.createElement('button');
    btn.className = 'btn-load-more';
    btn.id = 'btn-load-more';
    btn.innerHTML = `<i class="fa-solid fa-arrow-down"></i> Carregar mais <span id="lm-restantes" style="opacity:.6;font-size:11px;">(${state.total - state.loaded} restantes)</span>`;
    btn.onclick = carregarMais;

    wrap.appendChild(btn);
    container.appendChild(wrap);
}

async function carregarMais() {
    if (state.loading) return;
    state.loading = true;

    const btn = document.getElementById('btn-load-more');
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Carregando...';

    const payload = { ...state.currentPayload, offset: state.offset };

    try {
        const data = await chamarAPI(payload);
        const container = document.getElementById('results-container');

        // Remove botão antigo
        document.getElementById('load-more-wrap')?.remove();

        if (data.cnpjs && data.cnpjs.length > 0) {
            data.cnpjs.forEach(emp => container.appendChild(criarCard(emp)));
            state.loaded += data.cnpjs.length;
            state.offset += data.cnpjs.length;
            atualizarContadores();

            if (state.loaded < state.total) adicionarBotaoCarregarMais(container);
        }
    } catch (err) {
        showToast('Erro ao carregar mais resultados.', 'error');
        const btn2 = document.getElementById('btn-load-more');
        if (btn2) { btn2.disabled = false; btn2.innerHTML = '<i class="fa-solid fa-arrow-down"></i> Carregar mais'; }
    } finally {
        state.loading = false;
    }
}

// ─── CHAMADA API ──────────────────────────
async function chamarAPI(payload) {
    const res = await fetch('api.php?action=buscar_casa_dados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
}

// ─── CONTADORES ───────────────────────────
function atualizarContadores() {
    const header = document.getElementById('results-header');
    const info   = document.getElementById('results-info');
    const badge  = document.getElementById('count-badge');

    const totalFmt = state.total.toLocaleString('pt-BR');

    if (state.total > 0) {
        header.style.display = 'flex';
        badge.textContent = totalFmt;
        info.style.display = 'flex';
        document.getElementById('info-showing').textContent = state.loaded.toLocaleString('pt-BR');
        document.getElementById('info-total').textContent   = totalFmt;
    }
}

// ─── CRIAR CARD ───────────────────────────
function criarCard(emp, isCarteira = false) {
    const div    = document.createElement('div');
    const status = isCarteira ? emp.status : (emp.status_local || 'Novo');

    let statusClass = 'novo', statusLabel = 'Nova Oportunidade';
    if (status === 'Em Contato') { statusClass = 'contato'; statusLabel = 'Em Contato'; }
    if (status === 'Cliente')    { statusClass = 'cliente'; statusLabel = 'Cliente Ativo'; }

    div.className = `card${statusClass === 'cliente' ? ' status-cliente' : statusClass === 'contato' ? ' status-contato' : ''}`;

    const cnpjNum = (emp.cnpj || '').replace(/\D/g, '');
    const cnpjF   = cnpjNum.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');

    const fantasiaRow = emp.nome_fantasia ? `
        <div class="empresa-fantasia">
            <i class="fa-solid fa-tag" style="font-size:10px;color:var(--gold)"></i>
            ${emp.nome_fantasia}
        </div>` : '';

    const telefoneRow = emp.telefone ? `
        <div class="detalhe-item">
            <i class="fa-solid fa-phone"></i>
            <span>${emp.telefone}</span>
        </div>` : '';

    const emailRow = emp.email ? `
        <div class="detalhe-item">
            <i class="fa-solid fa-envelope"></i>
            <span>${emp.email}</span>
        </div>` : '';

    const situacao = emp.situacao_cadastral?.situacao_atual || '';
    const abertura = emp.situacao_cadastral?.data
        ? new Date(emp.situacao_cadastral.data).toLocaleDateString('pt-BR') : '';

    const cnaeInfo = isCarteira
        ? `<div class="detalhe-item"><i class="fa-solid fa-industry"></i><span>CNAE: ${emp.cnae || '—'}</span></div>`
        : `<div class="detalhe-item"><i class="fa-solid fa-industry"></i><span>${emp.cnae_principal || '—'}</span></div>`;

    const actionsHtml = status === 'Novo' && !isCarteira
        ? `<button class="btn-sm btn-add" onclick='salvarNoGarimpo(${JSON.stringify(emp).replace(/'/g,"&apos;")})'>
               <i class="fa-solid fa-plus"></i> Garimpar
           </button>`
        : `<button class="btn-sm btn-whatsapp" onclick="abrirWhats('${emp.telefone || ''}','${cnpjF}')">
               <i class="fa-brands fa-whatsapp"></i> WhatsApp
           </button>
           ${status !== 'Cliente' ? `<button class="btn-sm btn-success" onclick="marcarCliente('${cnpjNum}')">
               <i class="fa-solid fa-check"></i> Virou Cliente!
           </button>` : ''}`;

    div.innerHTML = `
        <div class="card-top">
            <span class="badge ${statusClass}">${statusLabel}</span>
            <span class="card-cnpj-raw">${abertura}</span>
        </div>
        <div class="empresa-nome" title="${emp.razao_social}">${emp.razao_social}</div>
        ${fantasiaRow}
        <div class="empresa-cnpj">
            <span>${cnpjF}</span>
            <button class="copy-btn" onclick="copiarCNPJ('${cnpjF}')" title="Copiar CNPJ">
                <i class="fa-regular fa-copy"></i>
            </button>
        </div>
        <div class="empresa-detalhes">
            <div class="detalhe-item">
                <i class="fa-solid fa-location-dot"></i>
                <span>${[emp.municipio, emp.uf].filter(Boolean).join(' — ') || '—'}</span>
            </div>
            ${cnaeInfo}
            ${telefoneRow}
            ${emailRow}
        </div>
        <div class="card-actions">${actionsHtml}</div>`;

    return div;
}

// ─── SALVAR NO GARIMPO ────────────────────
async function salvarNoGarimpo(emp) {
    const data = {
        cnpj:        emp.cnpj.replace(/\D/g, ''),
        razao_social:emp.razao_social,
        cnae:        emp.cnae_principal ? String(emp.cnae_principal) : '',
        municipio:   emp.municipio || '',
        uf:          emp.uf || '',
        status:      'Em Contato'
    };

    try {
        const res = await fetch('api.php?action=salvar_empresa', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showToast(`${emp.razao_social.substring(0,30)}... adicionado à carteira!`);
            // Rebusca para atualizar status
            setTimeout(() => document.getElementById('btn-buscar').click(), 300);
        }
    } catch (e) {
        showToast('Erro ao salvar no garimpo.', 'error');
    }
}

// ─── CARREGAR CARTEIRA ────────────────────
async function carregarCarteira() {
    const container = document.getElementById('carteira-container');
    container.innerHTML = `
        <div class="empty-state">
            <span class="loader" style="width:40px;height:40px;border-width:3px;"></span>
        </div>`;

    try {
        const res  = await fetch('api.php?action=listar_empresas');
        const data = await res.json();

        container.innerHTML = '';
        if (Array.isArray(data) && data.length > 0) {
            data.forEach(emp => container.appendChild(criarCard(emp, true)));
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon"><i class="fa-solid fa-briefcase"></i></div>
                    <h3>Carteira vazia</h3>
                    <p>Volte a Explorar Empresas e clique em <strong>+ Garimpar</strong> para adicionar oportunidades aqui.</p>
                </div>`;
        }
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><p>Erro ao carregar carteira.</p></div>`;
    }
}

// ─── MARCAR COMO CLIENTE ──────────────────
async function marcarCliente(cnpj) {
    try {
        const res = await fetch('api.php?action=atualizar_status', {
            method: 'POST',
            body: JSON.stringify({ cnpj, status: 'Cliente' })
        });
        if (res.ok) {
            showToast('Empresa marcada como Cliente! 🎉');
            if (document.getElementById('tab-busca').classList.contains('active')) {
                setTimeout(() => document.getElementById('btn-buscar').click(), 300);
            } else {
                carregarCarteira();
            }
        }
    } catch (e) {
        showToast('Erro ao atualizar status.', 'error');
    }
}

// ─── WHATSAPP ─────────────────────────────
function abrirWhats(telefone, nome) {
    const fone = telefone ? telefone.replace(/\D/g, '') : '';
    const msg  = encodeURIComponent(`Olá! Sou representante do Atacadão. Podemos conversar?`);
    window.open(`https://wa.me/55${fone}?text=${msg}`, '_blank');
}
