
const form = document.getElementById("form-produto");
const listaProdutos = document.getElementById("lista-produtos");
const btnExportar = document.getElementById("exportar-pdf");
const btnImprimir = document.getElementById("imprimir-i9");
const totalPedidoElem = document.getElementById("total-pedido");
const clienteInfoElem = document.getElementById("cliente-info");
const preVisualizacao = document.getElementById("pre-visualizacao");

let produtos = [];
let clienteNome = "";
let clienteDefinido = false;

function calcularTotal() {
  return produtos.reduce((acc, p) => acc + (p.preco * p.quantidade), 0);
}

function atualizarTotal() {
  const total = calcularTotal();
  totalPedidoElem.textContent = `Total do Pedido: ${total.toFixed(2)}`;
}

function renderizarProdutos(lista) {
  listaProdutos.innerHTML = "";

  if (clienteNome) {
    clienteInfoElem.textContent = `Cliente: ${clienteNome}`;
  }

  if (lista.length === 0) {
    listaProdutos.innerHTML = "<p>Nenhum produto encontrado.</p>";
    atualizarTotal();
    preVisualizacao.textContent = "";
    return;
  }

  lista.forEach((p, index) => {
    const subtotal = p.preco * p.quantidade;
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>${p.nome} - ${p.preco.toFixed(2)}</h3>
      <p><strong>Quantidade:</strong> ${p.quantidade}</p>
      <p><strong>Subtotal:</strong> ${subtotal.toFixed(2)}</p>
      <button class="btn-editar" onclick="editarProduto(${index})">Editar</button>
      <button class="btn-remover" onclick="removerProduto(${index})">Remover</button>
    `;

    listaProdutos.appendChild(card);
  });

  atualizarTotal();
  atualizarPreVisualizacao();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!clienteDefinido) {
    clienteNome = document.getElementById("nome-cliente").value;
    clienteDefinido = true;
    document.getElementById("nome-cliente").disabled = true;
  }

  const nome = document.getElementById("nome-produto").value;
  const quantidade = parseInt(document.getElementById("quantidade").value);
  const preco = parseFloat(document.getElementById("preco").value);

  produtos.push({ nome, preco, quantidade });

  form.reset();
  renderizarProdutos(produtos);
});

// ----------- EXPORTAR PDF ----------- 
btnExportar.addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 111, 0); // título em laranja
  doc.text(`Relatório de Produtos - Cliente: ${clienteNome}`, 10, 10);

  doc.autoTable({
    head: [["Nome", "Quantidade", "Preço", "Subtotal"]],
    body: produtos.map(p => [
      p.nome,
      p.quantidade.toString(),
      p.preco.toFixed(2),
      (p.preco * p.quantidade).toFixed(2),
    ]),
    styles: { halign: "center" },
    headStyles: { fillColor: [255, 111, 0] }, // cabeçalho laranja
  });

  const total = calcularTotal();
  doc.setTextColor(0, 0, 0);
  doc.text(
    `Total do Pedido: ${total.toFixed(2)}`,
    10,
    doc.lastAutoTable.finalY + 10
  );

  doc.save("produtos.pdf");

  // ---- LIMPAR DADOS ----
  produtos = [];
  renderizarProdutos(produtos);
  clienteDefinido = false;
  clienteNome = "";
  document.getElementById("nome-cliente").disabled = false;
  document.getElementById("nome-cliente").value = "";
  clienteInfoElem.textContent = "";
});

// ----------- IMPRESSÃO PROFISSIONAL I9 ----------- 
function atualizarPreVisualizacao() {
  if (!clienteNome) return;
  let texto = `  Gaucho Car\n  Cliente: ${clienteNome}\n  ------------------------------\n`;
  texto += `  Produto           Qtd  Valor  Subtotal\n`;
  texto += `  ------------------------------\n`;
  produtos.forEach(p => {
    const nome = p.nome.padEnd(16, ' ').substring(0,16);
    const qtd = p.quantidade.toString().padStart(3,' ');
    const valor = p.preco.toFixed(2).padStart(6,' ');
    const subtotal = (p.preco*p.quantidade).toFixed(2).padStart(7,' ');
    texto += `  ${nome} ${qtd} ${valor} ${subtotal}\n`;
  });
  texto += `  ------------------------------\n`;
  texto += `  TOTAL: ${calcularTotal().toFixed(2)}\n`;
  preVisualizacao.textContent = texto;
}

btnImprimir.addEventListener("click", () => {
  if (!clienteNome) return alert("Informe o cliente e produtos antes de imprimir.");

  const printContent = preVisualizacao.textContent;
  const printWindow = window.open('', '', 'width=300,height=600');
  printWindow.document.write('<pre style="font-family:monospace; font-size:14px; margin:0; padding:0;">');
  printWindow.document.write(printContent);
  printWindow.document.write('</pre>');
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();

  produtos = [];
  renderizarProdutos(produtos);
  clienteDefinido = false;
  clienteNome = "";
  document.getElementById("nome-cliente").disabled = false;
  document.getElementById("nome-cliente").value = "";
  clienteInfoElem.textContent = "";
});

function removerProduto(index) {
  produtos.splice(index, 1);
  renderizarProdutos(produtos);
}

function editarProduto(index) {
  const produto = produtos[index];
  const novaQuantidade = parseInt(prompt("Nova quantidade:", produto.quantidade));
  const novoPreco = parseFloat(prompt("Novo preço:", produto.preco));

  if (!isNaN(novaQuantidade) && !isNaN(novoPreco)) {
    produtos[index].quantidade = novaQuantidade;
    produtos[index].preco = novoPreco;
    renderizarProdutos(produtos);
  }
}

renderizarProdutos(produtos);
