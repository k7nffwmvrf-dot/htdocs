<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Garimpo CRM — Prospecção Inteligente</title>
    <meta name="description" content="Encontre e prospecte novos clientes com o Garimpo CRM.">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>

    <!-- SIDEBAR -->
    <div class="sidebar">
        <div class="logo">
            <div class="logo-icon"><i class="fa-solid fa-gem"></i></div>
            <div>
                <div class="logo-text">Garimpo CRM</div>
                <div class="logo-sub">Prospecção</div>
            </div>
        </div>

        <ul class="nav">
            <div class="nav-section">Principal</div>
            <li class="active" id="nav-busca" onclick="switchTab('busca')">
                <i class="fa-solid fa-magnifying-glass-chart"></i> Explorar Empresas
            </li>
            <li id="nav-meus_clientes" onclick="switchTab('meus_clientes')">
                <i class="fa-solid fa-briefcase"></i> Minha Carteira
            </li>
        </ul>

        <div class="user-info">
            <div class="user-avatar"><i class="fa-solid fa-user-tie" style="font-size:13px"></i></div>
            <div>
                <div class="user-name">Televendas</div>
                <div class="user-role">Atacadão</div>
            </div>
        </div>
    </div>

    <!-- MAIN -->
    <main class="content">

        <!-- ABA BUSCA -->
        <section id="tab-busca" class="tab-content active">
            <div class="page-header">
                <h1 id="page-title">Explorar Novas Empresas</h1>
                <p id="page-subtitle">Pesquise CNPJs e descubra novos clientes para prospectar.</p>
            </div>

            <div style="padding: 20px 32px 0;">
                <!-- Painel de filtros -->
                <div class="search-panel">
                    <form id="search-form">

                        <!-- Seção: Identificação -->
                        <div>
                            <div class="panel-section-label"><i class="fa-solid fa-building"></i> Identificação</div>
                            <div class="form-grid">
                                <div class="form-group" style="grid-column: span 2;">
                                    <label>Razão Social ou Nome Fantasia</label>
                                    <input type="text" id="termo" placeholder="Ex: SUPERMERCADO, MERCADINHO...">
                                </div>
                                <div class="form-group" style="grid-column: span 2;">
                                    <label>Atividade Principal — CNAE</label>
                                    <input type="text" id="cnaes" placeholder="Ex: 4723700, 4711301 (vírgula para múltiplos)">
                                </div>
                                <div class="form-group">
                                    <label>Natureza Jurídica</label>
                                    <input type="text" id="natureza_juridica" placeholder="Ex: 2062, 2054">
                                </div>
                                <div class="form-group">
                                    <label>Situação Cadastral</label>
                                    <select id="situacao_cadastral" multiple title="Segure Ctrl para multi-seleção">
                                        <option value="ATIVA" selected>ATIVA</option>
                                        <option value="BAIXADA">BAIXADA</option>
                                        <option value="INAPTA">INAPTA</option>
                                        <option value="SUSPENSA">SUSPENSA</option>
                                        <option value="NULA">NULA</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- Seção: Localização -->
                        <div>
                            <div class="panel-section-label"><i class="fa-solid fa-map-location-dot"></i> Localização</div>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label>Estado (UF)</label>
                                    <input type="text" id="uf" placeholder="Ex: TO, SP" value="TO">
                                </div>
                                <div class="form-group">
                                    <label>Município</label>
                                    <input type="text" id="municipio" placeholder="Ex: PALMAS" value="PALMAS">
                                </div>
                                <div class="form-group">
                                    <label>Bairro</label>
                                    <input type="text" id="bairro" placeholder="Ex: CENTRO">
                                </div>
                                <div class="form-group">
                                    <label>CEP</label>
                                    <input type="text" id="cep" placeholder="Somente 8 dígitos">
                                </div>
                                <div class="form-group">
                                    <label>DDD</label>
                                    <input type="text" id="ddd" placeholder="Ex: 63">
                                </div>
                            </div>
                        </div>

                        <!-- Seção: Dados Financeiros -->
                        <div>
                            <div class="panel-section-label"><i class="fa-solid fa-chart-pie"></i> Dados Financeiros</div>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label>Abertura — A partir de</label>
                                    <input type="date" id="data_inicio">
                                </div>
                                <div class="form-group">
                                    <label>Abertura — Até</label>
                                    <input type="date" id="data_fim">
                                </div>
                                <div class="form-group">
                                    <label>Capital Social — Mínimo (R$)</label>
                                    <input type="number" id="cap_min" placeholder="Ex: 10000">
                                </div>
                                <div class="form-group">
                                    <label>Capital Social — Máximo (R$)</label>
                                    <input type="number" id="cap_max" placeholder="Ex: 500000">
                                </div>
                            </div>
                        </div>

                        <!-- Seção: Filtros extras -->
                        <div>
                            <div class="panel-section-label"><i class="fa-solid fa-sliders"></i> Filtros Avançados</div>
                            <div class="switches-section">
                                <div class="switches-grid">
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="inc_secundaria"><span class="slider"></span></span>
                                        <span class="switch-label">Incluir Ativ. Secundária</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="so_mei"><span class="slider"></span></span>
                                        <span class="switch-label">Somente MEI</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="exc_mei"><span class="slider"></span></span>
                                        <span class="switch-label">Excluir MEI</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="so_matriz"><span class="slider"></span></span>
                                        <span class="switch-label">Somente Matriz</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="so_filial"><span class="slider"></span></span>
                                        <span class="switch-label">Somente Filial</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="com_telefone"><span class="slider"></span></span>
                                        <span class="switch-label">Com Telefone</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="so_fixo"><span class="slider"></span></span>
                                        <span class="switch-label">Somente Fixo</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="so_celular"><span class="slider"></span></span>
                                        <span class="switch-label">Somente Celular</span>
                                    </label>
                                    <label class="switch-container">
                                        <span class="switch"><input type="checkbox" id="com_email"><span class="slider"></span></span>
                                        <span class="switch-label">Com E-mail</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Ações -->
                        <div class="search-actions">
                            <div class="results-info" id="results-info" style="display:none">
                                <i class="fa-solid fa-circle-info"></i>
                                Exibindo <strong id="info-showing">0</strong> de <strong id="info-total">0</strong> empresas encontradas
                            </div>
                            <div style="display:flex; gap:10px; margin-left:auto;">
                                <button type="button" class="btn-outline" onclick="limparFiltros()">
                                    <i class="fa-solid fa-rotate-left"></i> Limpar
                                </button>
                                <button type="submit" class="btn-primary" id="btn-buscar">
                                    <i class="fa-solid fa-magnifying-glass"></i> Pesquisar
                                </button>
                            </div>
                        </div>

                    </form>
                </div>

                <!-- Header resultados -->
                <div class="results-header" id="results-header" style="display:none;">
                    <div class="results-count">
                        <span class="count-badge" id="count-badge">0</span>
                        <span class="results-label">empresas encontradas</span>
                    </div>
                </div>

                <!-- Grid de resultados -->
                <div class="results-container" id="results-container">
                    <div class="empty-state">
                        <div class="empty-icon"><i class="fa-solid fa-magnifying-glass-chart"></i></div>
                        <h3>Pronto para prospectar</h3>
                        <p>Configure os filtros acima e clique em <strong>Pesquisar</strong> para encontrar novas oportunidades.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ABA CARTEIRA -->
        <section id="tab-meus_clientes" class="tab-content">
            <div class="page-header">
                <h1>Minha Carteira</h1>
                <p>Empresas que você está prospectando ou já converteu em clientes.</p>
            </div>
            <div style="padding: 20px 32px;">
                <div class="results-container" id="carteira-container">
                    <div class="empty-state">
                        <div class="empty-icon"><i class="fa-solid fa-briefcase"></i></div>
                        <h3>Carteira vazia</h3>
                        <p>Vá para Explorar Empresas e clique em <strong>+ Garimpar</strong> para adicionar oportunidades aqui.</p>
                    </div>
                </div>
            </div>
        </section>

    </main>

    <!-- TOAST -->
    <div id="toast"><i class="fa-solid fa-circle-check"></i> <span id="toast-msg"></span></div>

    <script src="script.js"></script>
</body>
</html>
