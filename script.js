const TAXAS = {
    real_dolar: 0.20,
    dolar_real: 5.00,
    real_euro: 0.18,
    euro_real: 5.55,
}; // taxas de câmbio base (depois a ideia é puxar isso do HTML)

const META = {
    c_f: { formula: "(C × 9/5) + 32", entrada: "°C", saida: "°F", tipo: "unidade" },
    f_c: { formula: "(F − 32) × 5/9", entrada: "°F", saida: "°C", tipo: "unidade" },
    m_cm: { formula: "m × 100", entrada: "m", saida: "cm", tipo: "unidade" },
    cm_m: { formula: "cm ÷ 100", entrada: "cm", saida: "m", tipo: "unidade" },
    kg_g: { formula: "kg × 1.000", entrada: "kg", saida: "g", tipo: "unidade" },
    h_min: { formula: "h × 60", entrada: "h", saida: "min", tipo: "unidade" },
    real_dolar: { formula: `R$ × ${TAXAS.real_dolar}`, entrada: "R$", saida: "US$", tipo: "moeda" },
    dolar_real: { formula: `US$ × ${TAXAS.dolar_real}`, entrada: "US$", saida: "R$", tipo: "moeda" },
    real_euro: { formula: `R$ × ${TAXAS.real_euro}`, entrada: "R$", saida: "€", tipo: "moeda" },
    euro_real: { formula: `€ × ${TAXAS.euro_real}`, entrada: "€", saida: "R$", tipo: "moeda" },
}; // mapa de conversões: fórmula exibida + unidade de entrada/saída

function pegarElementos() {
    return {
        valorInput: document.getElementById("valorInput"),
        tipoSelect: document.getElementById("tipoSelect"),
        btnConverter: document.getElementById("btnConverter"),
        btnLimpar: document.getElementById("btnLimpar"),
        btnLimparHistorico: document.getElementById("btnLimparHistorico"),
        erroArea: document.getElementById("erroArea"),
        resultadoSection: document.getElementById("resultadoSection"),
        resultadoValor: document.getElementById("resultadoValor"),
        formulaTexto: document.getElementById("formulaTexto"),
        historicoSection: document.getElementById("historicoSection"),
        historicoLista: document.getElementById("historicoLista"),
    };
} // centraliza todos os elementos do DOM em um só lugar

function validarEntrada(valor, tipo) {
    if (valor.trim() === "") {
        return { ok: false, msg: "⚠ CAMPO VAZIO — informe um valor numérico." };
    }

    const num = parseFloat(valor);
    if (isNaN(num)) {
        return { ok: false, msg: "⚠ VALOR INVÁLIDO — use apenas números." };
    }

    if (tipo === "") {
        return { ok: false, msg: "⚠ NENHUMA CONVERSÃO SELECIONADA — escolha um tipo." };
    }

    return { ok: true };
} // checa se o usuário realmente digitou algo válido antes de converter

function converterValor(num, tipo) {
    switch (tipo) {

        case "c_f": return (num * 9 / 5) + 32;
        case "f_c": return (num - 32) * 5 / 9;
        case "m_cm": return num * 100;
        case "cm_m": return num / 100;
        case "kg_g": return num * 1000;
        case "h_min": return num * 60;
        case "real_dolar": return num * TAXAS.real_dolar;
        case "dolar_real": return num * TAXAS.dolar_real;
        case "real_euro": return num * TAXAS.real_euro;
        case "euro_real": return num * TAXAS.euro_real;
        default: return null;
    }
} // aqui acontece a conta, dependendo do tipo escolhido

function formatarResultado(resultado, tipo) {
    const meta = META[tipo];
    const decimais = meta.tipo === "moeda" ? 2 : 4;

    const num = parseFloat(resultado.toFixed(decimais));
    const valorFormatado = num.toLocaleString("pt-BR", {
        minimumFractionDigits: meta.tipo === "moeda" ? 2 : 0,
        maximumFractionDigits: decimais,
    });

    return `${meta.saida} ${valorFormatado}`;
} // deixa o número bonito: casas decimais e no padrao

function exibirResultado(el, resultado, tipo) {
    const meta = META[tipo];
    const texto = formatarResultado(resultado, tipo);

    el.resultadoValor.textContent = texto;

    el.formulaTexto.textContent = meta.formula;

    el.resultadoSection.classList.remove("hidden", "tipo-unidade", "tipo-moeda");
    el.resultadoSection.classList.add(`tipo-${meta.tipo}`);

    el.resultadoSection.style.animation = "none";
    requestAnimationFrame(() => {
        el.resultadoSection.style.animation = "";
    });
} // mostra o resultado na tela e aplica o estilo certo

function exibirErro(el, mensagem) {
    el.erroArea.textContent = mensagem;
    el.erroArea.classList.add("show");
    el.resultadoSection.classList.add("hidden");

    clearTimeout(el.erroArea._timer);
    el.erroArea._timer = setTimeout(() => {
        ocultarErro(el);
    }, 4000);
} // exibe erro temporário para o usuário não ficar perdido

function ocultarErro(el) {
    el.erroArea.textContent = "";
    el.erroArea.classList.remove("show");
} // limpa a mensagem de erro da tela

function limparCampos(el) {
    el.valorInput.value = "";
    el.tipoSelect.value = "";
    el.resultadoSection.classList.add("hidden");
    ocultarErro(el);
    el.valorInput.focus();
} // reseta tudo para começar uma nova conversão

function adicionarHistorico(el, valorEntrada, resultado, tipo) {
    const meta = META[tipo];
    const textoSaida = formatarResultado(resultado, tipo);
    const agora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

    const li = document.createElement("li");
    li.classList.add("historico-item");

    const entradaFormatada = `${meta.entrada} ${parseFloat(valorEntrada).toLocaleString("pt-BR")}`;

    li.innerHTML = `
    <span class="item-conversao ${meta.tipo === "moeda" ? "moeda" : ""}">
      <span class="valor-entrada">${entradaFormatada}</span>
      <span class="seta">→</span>
      <span class="valor-saida">${textoSaida}</span>
    </span>
    <span class="item-hora">${agora}</span>
  `;

    el.historicoLista.prepend(li);

    while (el.historicoLista.children.length > 10) {
        el.historicoLista.removeChild(el.historicoLista.lastChild);
    }

    el.historicoSection.classList.remove("hidden");
} // salva a conversão feita e mantém só as 10 mais recentes

function executarConversao(el) {
    const valorStr = el.valorInput.value;
    const tipo = el.tipoSelect.value;

    const validacao = validarEntrada(valorStr, tipo);
    if (!validacao.ok) {
        exibirErro(el, validacao.msg);
        return;
    }

    ocultarErro(el);

    const num = parseFloat(valorStr);
    const resultado = converterValor(num, tipo);

    if (resultado === null) {
        exibirErro(el, "⚠ TIPO DE CONVERSÃO DESCONHECIDO.");
        return;
    }

    exibirResultado(el, resultado, tipo);
    adicionarHistorico(el, valorStr, resultado, tipo);
} // fluxo principal: valida, converte, mostra e guarda no histórico

document.addEventListener("DOMContentLoaded", () => {
    const el = pegarElementos();

    el.btnConverter.addEventListener("click", () => {
        executarConversao(el);
    });

    el.valorInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") executarConversao(el);
    });

    el.btnLimpar.addEventListener("click", () => {
        limparCampos(el);
    });

    el.tipoSelect.addEventListener("change", () => {
        if (el.valorInput.value.trim() !== "") {
            executarConversao(el);
        }
    });

    el.btnLimparHistorico.addEventListener("click", () => {
        el.historicoLista.innerHTML = "";
        el.historicoSection.classList.add("hidden");
    });
}); // inicialização geral e eventos da página
