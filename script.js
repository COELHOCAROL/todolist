// Configuração do Supabase
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
const supabaseUrl = 'https://amuddszhyovwllqmtvxi.supabase.co'
const supabaseKey = 'sb_publishable_hhUp0Z8QJtjDOLWXEVLLCA_7y3BLSAI'
const supabase = createClient(supabaseUrl, supabaseKey)

// Função para abrir o modal
window.abrirModal = function() {
    const modal = document.getElementById('modal');
    modal.classList.remove('modal-hidden'); // Mostra o modal
    document.getElementById('modal-titulo').innerText = 'Incluir Tarefa';
    limparFormulario();
}

// Função para fechar o modal
window.fecharModal = function() {
    const modal = document.getElementById('modal');
    modal.classList.add('modal-hidden'); // Esconde o modal
}

// Função para limpar os campos
function limparFormulario() {
    document.getElementById('nome').value = '';
    document.getElementById('custo').value = '';
    document.getElementById('data').value = '';
}

// Função para salvar a tarefa
window.salvarTarefa = async function() {
    const nome = document.getElementById('nome').value;
    const custo = document.getElementById('custo').value;
    const data_limite = document.getElementById('data').value;

    // Se estiver vazio, não envia para o Supabase
    if (nome === "" || custo === "" || data === "") {
        alert("Preencha tudo, por favor!");
        return; 
    }

    // Envia para o Supabase
    const { error } = await supabase
        .from('tarefas')
        .insert([
            { 
                nome: nome, 
                custo: custo, 
                data_limite: data_limite,
                ordem: Date.now() // Deixa sempre como a última tarefa, usando o timestamp atual
            }
        ]);

    // Se der erro, mostra o alerta. Se não, fecha o modal e recarrega a tabela
    if (error) {
        alert("Erro ao salvar! Verifique se o nome já existe.");
        console.log(error);
    } else {
        alert("Salvo com sucesso!");
        fecharModal();     
        carregarTarefas(); 
    }
}


