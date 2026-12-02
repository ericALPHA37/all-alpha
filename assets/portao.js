/* ============================================================
   ALL-ALPHA · portão de acesso progressivo da série ALPHA CODE
   O Volume I é livre. O II abre a quem responder ao Volume I.
   O III abre a quem responder ao Volume II.
   As respostas são validadas no servidor; o ficheiro só sai de lá
   depois disso, por link assinado com prazo de 30 minutos.
   ============================================================ */
(function () {
  "use strict";

  var CHAVE = "alpha-portao-v2";
  var ENTREGA = "https://catalisador-alpha-240b44e7.base44.app/functions/entregarVolume";

  var QUIZZES = {
    "2": {
      anterior: "I",
      titulo: "Este volume abre depois do primeiro.",
      texto: "O Volume II não é uma continuação solta: é a construção que só faz sentido depois do corte. Lê o Volume I e responde a cinco perguntas sobre ele. Quatro certas abrem a porta.",
      perguntas: [
        { p: "Como se chama o Capítulo 01 do Volume I?", o: ["Corta ou Continua", "A Morte do Antigo", "Silêncio é Estratégia", "Disciplina é Liberdade"] },
        { p: "Onde cresceu o autor, segundo a introdução do Volume I?", o: ["Na Mafalala, na Rua de Goa", "No Alto Maé", "Em Matola Rio", "Na Beira"] },
        { p: "Quantos capítulos tem o Volume I?", o: ["Três", "Quatro", "Cinco", "Sete"] },
        { p: "No Capítulo 03, o que é apresentado como estratégia?", o: ["A voz alta", "O silêncio", "A pressa", "A companhia"] },
        { p: "Na nota final, quantos dias são propostos para assumir responsabilidade total?", o: ["7 dias", "21 dias", "30 dias", "90 dias"] }
      ]
    },
    "3": {
      anterior: "II",
      requer: "2",
      titulo: "Este volume fecha a trilogia.",
      texto: "O Volume III não se lê antes do II. Responde a cinco perguntas sobre o Volume II. Quatro certas abrem a porta.",
      perguntas: [
        { p: "Quantos capítulos tem o Volume II?", o: ["Nove", "Dez", "Onze", "Doze"] },
        { p: "No Capítulo 05, o código assenta em quantos pilares?", o: ["Três", "Quatro", "Cinco", "Sete"] },
        { p: "Que frase resume o Capítulo 03 sobre o passado?", o: ["O passado é sentença", "O passado é biblioteca, não moradia", "O passado é desculpa", "O passado é um lugar para voltar"] },
        { p: "O que significa ALL-ALPHA, no Capítulo 09?", o: ["Todos têm um ALPHA", "Todos são iguais", "Além do Alpha", "A Liga Alpha"] },
        { p: "No Capítulo 10, o arquitecto constrói o quê?", o: ["Um emprego", "Sistemas, não empregos", "Uma imagem", "Uma equipa grande"] }
      ]
    }
  };

  function ler() {
    try { return JSON.parse(localStorage.getItem(CHAVE) || "{}") || {}; } catch (e) { return {}; }
  }
  function gravar(estado) {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {}
  }
  function registar(detalhe) {
    try {
      fetch("https://catalisador-alpha-240b44e7.base44.app/functions/registarEvento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: "previa", pagina: location.pathname.slice(0, 140), obra: "alpha-code",
          volume: "", idioma: "", referrer: "", dispositivo: "", sessao: "", utm: "",
          detalhe: detalhe
        }),
        keepalive: true, mode: "cors"
      }).catch(function () {});
    } catch (e) {}
  }

  var raiz = document.querySelector("[data-portao]");
  if (!raiz) return;
  var vol = raiz.getAttribute("data-portao");
  var dados = QUIZZES[vol];
  if (!dados) return;

  var estado = ler();
  var leitor = document.getElementById("leitor");
  var formulario = raiz.querySelector(".portao__quiz");
  var titulo = raiz.querySelector(".portao__titulo");
  var texto = raiz.querySelector(".portao__texto");
  var acoes = raiz.querySelector(".portao__acoes");
  var aviso = raiz.querySelector(".portao__aviso");

  function mostrarLeitor(links) {
    raiz.classList.add("portao--aberto");
    if (leitor) {
      leitor.hidden = false;
      leitor.classList.remove("trancado");
      var frame = leitor.querySelector("iframe[data-src]");
      if (frame) frame.src = links.url;
      var baixar = leitor.querySelector("a[data-download]");
      if (baixar) baixar.href = links.descarga;
    }
    if (formulario) formulario.hidden = true;
    if (acoes) acoes.hidden = true;
    if (titulo) titulo.textContent = "Está aberto.";
    if (texto) texto.textContent = "Boa leitura. O volume fica disponível abaixo durante trinta minutos; ao recarregar, o acesso é renovado automaticamente.";
    if (aviso) aviso.hidden = true;
  }

  function pedirLink(corpo, aoFalhar) {
    fetch(ENTREGA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j && res.j.success) mostrarLeitor(res.j);
        else if (aoFalhar) aoFalhar(res.j);
      })
      .catch(function () { if (aoFalhar) aoFalhar({ error: "sem-ligacao" }); });
  }

  // já desbloqueado neste navegador? renova o link sem voltar a perguntar
  if (estado["v" + vol] && estado["v" + vol].respostas) {
    pedirLink({ volume: vol, respostas: estado["v" + vol].respostas }, function () {
      delete estado["v" + vol]; gravar(estado);
    });
    return;
  }

  if (dados.requer && !estado["v" + dados.requer]) {
    if (titulo) titulo.textContent = "Primeiro o Volume " + dados.anterior + ".";
    if (texto) texto.textContent = "O acesso é progressivo: cada volume abre depois do anterior. Começa pelo Volume " + dados.anterior + ".";
    if (formulario) formulario.hidden = true;
    if (acoes) {
      acoes.hidden = false;
      var b = acoes.querySelector("[data-ir]");
      if (b) b.setAttribute("href", dados.requer === "1" ? "../alpha-code-vol-1/" : "../alpha-code-vol-2/");
    }
    if (leitor) leitor.hidden = true;
    return;
  }

  if (acoes) acoes.hidden = true;
  if (!formulario) return;

  formulario.hidden = false;
  var html = "";
  dados.perguntas.forEach(function (q, i) {
    html += '<fieldset class="portao__pergunta"><legend><span class="portao__n">' + (i + 1) + "</span>" + q.p + "</legend>";
    q.o.forEach(function (op, j) {
      var id = "q" + vol + "_" + i + "_" + j;
      html += '<label class="portao__opcao" for="' + id + '"><input type="radio" id="' + id + '" name="q' + vol + "_" + i + '" value="' + j + '"><span>' + op + "</span></label>";
    });
    html += "</fieldset>";
  });
  html += '<div class="portao__rodape"><button class="button portao__enviar" type="button">Validar respostas</button><p class="portao__resultado" role="status" aria-live="polite"></p></div>';
  formulario.innerHTML = html;

  formulario.querySelector(".portao__enviar").addEventListener("click", function () {
    var res = formulario.querySelector(".portao__resultado");
    var respostas = [];
    for (var i = 0; i < dados.perguntas.length; i++) {
      var escolhido = formulario.querySelector('input[name="q' + vol + "_" + i + '"]:checked');
      if (!escolhido) {
        res.className = "portao__resultado portao__resultado--erro";
        res.textContent = "Faltam respostas.";
        return;
      }
      respostas.push(Number(escolhido.value));
    }
    res.className = "portao__resultado";
    res.textContent = "A validar…";

    pedirLink({ volume: vol, respostas: respostas }, function (j) {
      res.className = "portao__resultado portao__resultado--erro";
      if (j && j.error === "respostas-insuficientes") {
        res.textContent = "Acertaste " + j.acertos + " de " + j.total + ". Volta ao Volume " + dados.anterior + " e tenta outra vez.";
      } else if (j && j.error === "sem-ligacao") {
        res.textContent = "Sem ligação. Tenta outra vez.";
      } else {
        res.textContent = "Não foi possível abrir. Tenta outra vez.";
      }
    });

    // guarda as respostas só depois de o servidor as aceitar
    var espera = setInterval(function () {
      if (raiz.classList.contains("portao--aberto")) {
        clearInterval(espera);
        estado["v" + vol] = { respostas: respostas, em: new Date().toISOString() };
        gravar(estado);
        registar("desbloqueio-v" + vol);
      }
    }, 400);
    setTimeout(function () { clearInterval(espera); }, 20000);
  });
})();
