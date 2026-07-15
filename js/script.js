// js/script.js
// AuditaSim - Sistema de Diagnóstico Inteligente
// Versão completa com localStorage, histórico, dashboard e IA simulada

// ==================== CONFIGURAÇÕES GLOBAIS ====================
const STORAGE_KEY = "usuario_auditasim";
const QUIZ_RESULTS_KEY = "ultimo_resultado_quiz";

// ==================== FUNÇÕES PRINCIPAIS ====================

// Função principal para iniciar diagnóstico (chamada pelo index.html)
window.iniciarDiagnosticoPrincipal = function() {
    const nome = document.getElementById("nomeInput").value.trim();
    const empresa = document.getElementById("empresaInput").value.trim();
    
    // Validações
    if(!nome) {
        mostrarToast("❌ Por favor, insira o teu nome", true);
        return;
    }
    
    if(!empresa) {
        mostrarToast("❌ Por favor, insira o nome da empresa", true);
        return;
    }
    
    // Carregar dados existentes ou criar novo
    let usuario = carregarUsuario();
    
    if(!usuario || usuario.nome === "Visitante") {
        // Criar novo usuário
        usuario = {
            id: gerarId(),
            nome: nome,
            empresa: empresa,
            dataCriacao: new Date().toISOString(),
            historico: []
        };
    } else {
        // Atualizar dados existentes (caso tenha mudado)
        usuario.nome = nome;
        usuario.empresa = empresa;
    }
    
    // Salvar no localStorage
    salvarUsuario(usuario);
    
    // Salvar dados temporários para o quiz
    sessionStorage.setItem("quiz_usuario_nome", nome);
    sessionStorage.setItem("quiz_usuario_empresa", empresa);
    
    // Mostrar feedback
    mostrarToast("✅ Dados salvos! A iniciar diagnóstico...");
    
    // Redirecionar para a página do quiz
    setTimeout(() => {
        window.location.href = "quiz.html";
    }, 500);
};

// Função para ir ao dashboard
window.irParaDashboardPrincipal = function() {
    window.location.href = "dashboard.html";
};

// ==================== FUNÇÕES DE ARMAZENAMENTO ====================

// Carregar usuário do localStorage
function carregarUsuario() {
    const dados = localStorage.getItem(STORAGE_KEY);
    if(dados) {
        try {
            return JSON.parse(dados);
        } catch(e) {
            console.error("Erro ao carregar usuário:", e);
            return null;
        }
    }
    return null;
}

// Salvar usuário no localStorage
function salvarUsuario(usuario) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario));
}

// Salvar resultado do quiz
function salvarResultadoQuiz(pontuacao, totalPerguntas, respostas, recomendacoes) {
    const usuario = carregarUsuario();
    
    if(!usuario) {
        console.error("Nenhum usuário encontrado");
        return false;
    }
    
    // Criar objeto do resultado
    const resultado = {
        id: gerarId(),
        data: new Date().toISOString(),
        dataFormatada: formatarData(new Date()),
        pontuacao: pontuacao,
        totalPerguntas: totalPerguntas,
        percentual: Math.round((pontuacao / totalPerguntas) * 100),
        respostas: respostas || [],
        recomendacoes: recomendacoes || gerarRecomendacoesInteligentes(pontuacao, totalPerguntas),
        nivel: obterNivelAuditoria(pontuacao, totalPerguntas)
    };
    
    // Adicionar ao histórico
    if(!usuario.historico) {
        usuario.historico = [];
    }
    
    usuario.historico.unshift(resultado); // Adicionar no início (mais recente)
    
    // Limitar histórico a 20 itens
    if(usuario.historico.length > 20) {
        usuario.historico = usuario.historico.slice(0, 20);
    }
    
    // Salvar
    salvarUsuario(usuario);
    
    // Salvar último resultado separadamente para fácil acesso
    localStorage.setItem(QUIZ_RESULTS_KEY, JSON.stringify(resultado));
    
    return true;
}

// Carregar último resultado
function carregarUltimoResultado() {
    const resultado = localStorage.getItem(QUIZ_RESULTS_KEY);
    if(resultado) {
        try {
            return JSON.parse(resultado);
        } catch(e) {
            return null;
        }
    }
    return null;
}

// ==================== FUNÇÕES AUXILIARES ====================

// Gerar ID único
function gerarId() {
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Formatar data
function formatarData(data) {
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    const horas = String(data.getHours()).padStart(2, '0');
    const minutos = String(data.getMinutes()).padStart(2, '0');
    return `${dia}/${mes}/${ano} ${horas}:${minutos}`;
}

// Formatar data curta (apenas dia/mês/ano)
function formatarDataCurta(data) {
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
}

// Obter nível de auditoria com base na pontuação
function obterNivelAuditoria(pontuacao, totalPerguntas) {
    const percentual = (pontuacao / totalPerguntas) * 100;
    
    if(percentual >= 90) {
        return { nome: "Excelente", cor: "#10B981", icone: "fas fa-crown", descricao: "Controlo interno de excelência" };
    } else if(percentual >= 75) {
        return { nome: "Bom", cor: "#F9C851", icone: "fas fa-check-circle", descricao: "Processos bem estruturados" };
    } else if(percentual >= 60) {
        return { nome: "Regular", cor: "#D4A017", icone: "fas fa-chart-line", descricao: "Necessita melhorias pontuais" };
    } else if(percentual >= 40) {
        return { nome: "Crítico", cor: "#F59E0B", icone: "fas fa-exclamation-triangle", descricao: "Riscos moderados identificados" };
    } else {
        return { nome: "Urgente", cor: "#EF4444", icone: "fas fa-skull-crossbones", descricao: "Ações corretivas urgentes necessárias" };
    }
}

// Gerar recomendações inteligentes baseadas na pontuação
function gerarRecomendacoesInteligentes(pontuacao, totalPerguntas) {
    const percentual = (pontuacao / totalPerguntas) * 100;
    const recomendacoes = [];
    
    if(percentual < 60) {
        recomendacoes.push({
            area: "Controlo Interno",
            acao: "Implementar políticas formalizadas de controlo interno",
            prioridade: "Alta"
        });
        recomendacoes.push({
            area: "Documentação",
            acao: "Criar e manter documentação atualizada dos processos",
            prioridade: "Alta"
        });
    }
    
    if(percentual < 75) {
        recomendacoes.push({
            area: "Gestão de Riscos",
            acao: "Realizar mapeamento periódico de riscos operacionais",
            prioridade: "Média"
        });
        recomendacoes.push({
            area: "Capacitação",
            acao: "Promover treinamentos regulares para a equipa",
            prioridade: "Média"
        });
    }
    
    if(percentual >= 75) {
        recomendacoes.push({
            area: "Melhoria Contínua",
            acao: "Implementar auditorias internas semestrais",
            prioridade: "Baixa"
        });
        recomendacoes.push({
            area: "Tecnologia",
            acao: "Automatizar processos críticos para maior eficiência",
            prioridade: "Média"
        });
    }
    
    // Recomendações universais
    recomendacoes.push({
        area: "Monitorização",
        acao: "Estabelecer indicadores-chave de desempenho (KPIs)",
        prioridade: "Média"
    });
    
    return recomendacoes;
}

// Gerar recomendações específicas baseadas nas respostas (mais detalhado)
function gerarRecomendacoesPorRespostas(respostas) {
    const recomendacoesEspecificas = [];
    
    if(respostas && respostas.length > 0) {
        respostas.forEach((resposta, index) => {
            if(resposta.valor < 3) { // Se pontuação baixa na pergunta
                recomendacoesEspecificas.push({
                    pergunta: resposta.pergunta,
                    sugestao: resposta.sugestao || "Revisar este processo com urgência"
                });
            }
        });
    }
    
    return recomendacoesEspecificas;
}

// ==================== FUNÇÕES DE DASHBOARD ====================

// Carregar estatísticas para o dashboard
function carregarEstatisticasDashboard() {
    const usuario = carregarUsuario();
    
    if(!usuario) {
        return {
            existe: false,
            mensagem: "Nenhum dado encontrado. Realize o primeiro diagnóstico!"
        };
    }
    
    const historico = usuario.historico || [];
    const totalDiagnosticos = historico.length;
    
    // Calcular média
    let somaPercentuais = 0;
    let melhorResultado = 0;
    let piorResultado = 100;
    
    historico.forEach(item => {
        const percentual = item.percentual || 0;
        somaPercentuais += percentual;
        if(percentual > melhorResultado) melhorResultado = percentual;
        if(percentual < piorResultado) piorResultado = percentual;
    });
    
    const mediaPercentual = totalDiagnosticos > 0 ? Math.round(somaPercentuais / totalDiagnosticos) : 0;
    const ultimoDiagnostico = historico.length > 0 ? historico[0] : null;
    const tendencia = calcularTendencia(historico);
    
    return {
        existe: true,
        usuario: {
            nome: usuario.nome,
            empresa: usuario.empresa,
            dataCriacao: usuario.dataCriacao
        },
        estatisticas: {
            totalDiagnosticos: totalDiagnosticos,
            mediaPercentual: mediaPercentual,
            melhorResultado: melhorResultado,
            piorResultado: piorResultado === 100 && totalDiagnosticos === 0 ? 0 : piorResultado,
            tendencia: tendencia
        },
        ultimoDiagnostico: ultimoDiagnostico,
        historico: historico.slice(0, 10) // Últimos 10 para gráfico
    };
}

// Calcular tendência (melhorou, piorou, estável)
function calcularTendencia(historico) {
    if(historico.length < 2) return { status: "insuficiente", texto: "Dados insuficientes" };
    
    const ultimo = historico[0].percentual;
    const anterior = historico[1].percentual;
    const diferenca = ultimo - anterior;
    
    if(diferenca > 5) return { status: "melhorou", texto: "Melhorando", cor: "#10B981", icone: "fas fa-arrow-up" };
    if(diferenca < -5) return { status: "piorou", texto: "Piorando", cor: "#EF4444", icone: "fas fa-arrow-down" };
    return { status: "estavel", texto: "Estável", cor: "#D4A017", icone: "fas fa-minus" };
}

// ==================== FUNÇÕES DE UI ====================

// Mostrar toast de notificação
function mostrarToast(mensagem, isError = false) {
    // Verificar se já existe toast
    let toast = document.getElementById('customToast');
    
    if(!toast) {
        toast = document.createElement('div');
        toast.id = 'customToast';
        toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3 rounded-full text-sm z-50 transition-all duration-300 shadow-lg flex items-center gap-2';
        toast.style.opacity = '0';
        toast.style.pointerEvents = 'none';
        document.body.appendChild(toast);
    }
    
    toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-circle-check'} text-[#D4A017]"></i> <span>${mensagem}</span>`;
    toast.style.backgroundColor = isError ? '#7F1A1A' : '#1E1B2E';
    toast.style.opacity = '1';
    
    setTimeout(() => {
        toast.style.opacity = '0';
    }, 3000);
}

// Função para atualizar dados na página index (quando retornar do quiz)
function atualizarDadosIndex() {
    const usuario = carregarUsuario();
    if(usuario && document.getElementById('welcomeArea')) {
        const welcomeArea = document.getElementById('welcomeArea');
        const welcomeName = document.getElementById('welcomeName');
        const welcomeCompany = document.getElementById('welcomeCompany');
        const lastScore = document.getElementById('lastScore');
        const dashboardBtn = document.getElementById('dashboardBtnContainer');
        
        if(welcomeName) welcomeName.innerText = usuario.nome;
        if(welcomeCompany) welcomeCompany.innerText = usuario.empresa || "Empresa não definida";
        
        const historico = usuario.historico || [];
        if(historico.length > 0 && lastScore) {
            const ultimo = historico[0];
            lastScore.innerHTML = `${ultimo.percentual || ultimo.pontuacao || 0}%`;
        }
        
        if(welcomeArea && usuario.nome && usuario.nome !== "Visitante") {
            welcomeArea.classList.remove('hidden');
        }
        
        if(dashboardBtn && historico.length > 0) {
            dashboardBtn.classList.remove('hidden');
        }
    }
}

// ==================== EXPORTAÇÃO DE DADOS ====================

// Exportar histórico para CSV
function exportarHistoricoCSV() {
    const usuario = carregarUsuario();
    if(!usuario || !usuario.historico || usuario.historico.length === 0) {
        mostrarToast("Nenhum histórico para exportar", true);
        return;
    }
    
    let csvContent = "Data,Percentual,Pontuação,Total Perguntas,Nível\n";
    
    usuario.historico.forEach(item => {
        csvContent += `${item.dataFormatada},${item.percentual}%,${item.pontuacao},${item.totalPerguntas},${item.nivel.nome}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `auditasim_historico_${usuario.nome}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    mostrarToast("✅ Histórico exportado com sucesso!");
}

// Limpar todos os dados
function limparDados() {
    if(confirm("⚠️ Tem certeza que deseja apagar todos os dados? Esta ação não pode ser desfeita.")) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(QUIZ_RESULTS_KEY);
        mostrarToast("🗑️ Todos os dados foram removidos");
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
}

// ==================== INICIALIZAÇÃO ====================

// Verificar e criar usuário padrão se não existir
function inicializarSistema() {
    if(!localStorage.getItem(STORAGE_KEY)) {
        const usuarioPadrao = {
            id: gerarId(),
            nome: "Visitante",
            empresa: "Não definida",
            dataCriacao: new Date().toISOString(),
            historico: []
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarioPadrao));
    }
    
    // Se estiver na página de quiz, carregar dados do sessionStorage
    if(window.location.pathname.includes('quiz.html')) {
        const nomeQuiz = sessionStorage.getItem("quiz_usuario_nome");
        const empresaQuiz = sessionStorage.getItem("quiz_usuario_empresa");
        
        if(nomeQuiz && document.getElementById('nomeUsuario')) {
            document.getElementById('nomeUsuario').innerText = nomeQuiz;
        }
        if(empresaQuiz && document.getElementById('empresaUsuario')) {
            document.getElementById('empresaUsuario').innerText = empresaQuiz;
        }
    }
}

// Exportar funções para uso global
window.salvarResultadoQuiz = salvarResultadoQuiz;
window.carregarEstatisticasDashboard = carregarEstatisticasDashboard;
window.exportarHistoricoCSV = exportarHistoricoCSV;
window.limparDados = limparDados;
window.atualizarDadosIndex = atualizarDadosIndex;
window.mostrarToast = mostrarToast;

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    inicializarSistema();
    
    // Se estiver na página index, atualizar dados
    if(window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
        setTimeout(() => {
            atualizarDadosIndex();
        }, 100);
    }
});

console.log("✅ AuditaSim - Script carregado com sucesso!");