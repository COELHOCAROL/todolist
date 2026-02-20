// Configuração do Supabase
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
const supabaseUrl = 'https://amuddszhyovwllqmtvxi.supabase.co'
const supabaseKey = 'sb_publishable_hhUp0Z8QJtjDOLWXEVLLCA_7y3BLSAI'
const supabase = createClient(supabaseUrl, supabaseKey)

let idEdicao = null; // Variável global para armazenar o ID da tarefa em edição

// Função que busca os dados no banco e coloca na tela
window.carregarTarefas = async function() {
    // 1. Pede os dados para o Supabase, ordenando pela coluna 'ordem'
    const { data: tarefas, error } = await supabase
        .from('tarefas')
        .select('*')
        .order('ordem', { ascending: true });

    if (error) {
        console.error("Erro ao carregar:", error);
        return;
    }

    // Pega o corpo da tabela no HTML
    const corpoTabela = document.getElementById('corpo-tabela');
    corpoTabela.innerHTML = ''; // Limpa a tabela para não duplicar

    // Para cada tarefa do banco, cria uma linha (tr) na tabela
    let totalCusto = 0;
    tarefas.forEach(tarefa => {
        const linha = document.createElement('tr');
        
        // Regra do teste: se o custo for >= 1000, a linha fica amarela
        if (tarefa.custo >= 1000) {
            linha.style.backgroundColor = '#ffda60'; 
        }

        linha.innerHTML = `
            <td>${tarefa.id}</td>
            <td>${tarefa.nome}</td>
            <td>R$ ${parseFloat(tarefa.custo).toFixed(2)}</td>
            <td>${tarefa.data_limite}</td>
            <td>
                <button class="button-16" role="button" onclick="subirTarefa(${tarefa.id})">⬆️</button>
                <button class="button-16" role="button" onclick="descerTarefa(${tarefa.id})">⬇️</button>
                <button class="button-16" role="button" onclick="prepararEdicao(${tarefa.id})">✏️</button>
                <button class="button-16" role="button" onclick="deletarTarefa(${tarefa.id})">🗑️</button>
            </td>
        `;
        corpoTabela.appendChild(linha);
        
        // Soma os custos
        totalCusto += parseFloat(tarefa.custo);
    });
    
    // Atualiza o total na tabela
    document.getElementById('total-custo').innerText = `R$ ${totalCusto.toFixed(2)}`;
};

carregarTarefas();

window.deletarTarefa = async function(id) {
    if (confirm("Tem certeza que quer deletar essa tarefa?")) {
        const { error } = await supabase
            .from('tarefas')
            .delete()
            .eq('id', id);
        if (error) {
            alert("Erro ao deletar tarefa!");
            console.log(error);
        } else {
            carregarTarefas(); // Recarrega a tabela após exclusão
        }
    }
}
// Função para abrir o modal
window.abrirModal = function() {
    const modal = document.getElementById('modal');
    modal.classList.remove('modal-hidden'); // Mostra o modal
    document.getElementById('modal-titulo').innerText = 'INCLUIR TAREFA';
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
    if (nome === "" || custo === "" || data_limite === "") {
        alert("Preencha tudo, por favor!");
        return; 
    }

    let error = null;
    
    switch (idEdicao) {
        case null:
            // Se não estiver em modo de edição, insere uma nova tarefa
            const { error: errorInsert } = await supabase
            .from('tarefas')
            .insert([
                { 
                nome: nome, 
                custo: custo, 
                data_limite: data_limite,
                ordem: Date.now() // Deixa sempre como a última tarefa, usando o timestamp atual
            }
            ]);
            error = errorInsert;
            break;
        default:
            // Se estiver em modo de edição, atualiza a tarefa existente
            const { error: errorUpdate } = await supabase
            .from('tarefas')
            .update({
                nome: nome,
                custo: custo,
                data_limite: data_limite
            })
            .eq('id', idEdicao);
            error = errorUpdate;
            break;
        }
    if (error) {
        alert("Erro ao salvar! Verifique se o nome já existe.");
        console.log(error);
    } else {
        alert("Salvo com sucesso!");
        fecharModal();     
        carregarTarefas(); 
    }
    idEdicao = null; // Reseta o ID de edição para a próxima vez que abrir o modal
}

window.prepararEdicao = async function(id) {
    //  Busca os dados dessa tarefa específica no banco
    const { data, error } = await supabase
        .from('tarefas')
        .select('*')
        .eq('id', id)
        .single(); // Pega apenas um resultado

    if (data) {
        idEdicao = id; // Guarda o ID para o botão salvar saber quem editar
        
        // Preenche os campos do modal
        document.getElementById('nome').value = data.nome;
        document.getElementById('custo').value = data.custo;
        document.getElementById('data').value = data.data_limite;
        
        // Muda o título do modal e abre
        document.getElementById('modal-titulo').innerText = 'EDITAR TAREFA';
        document.getElementById('modal').classList.remove('modal-hidden');
    }
};
window.subirTarefa = async function(id) {
    // 1. Busca a tarefa atual para pegar a ordem
    const { data: tarefaAtual, error: errorAtual } = await supabase
        .from('tarefas')
        .select('ordem')
        .eq('id', id)
        .single();

    if (errorAtual) {
        alert("Erro ao buscar tarefa!");
        console.log(errorAtual);
        return;
    }

    // 2. Busca a tarefa anterior (com ordem menor)
    const { data: tarefaAnterior, error: errorAnterior } = await supabase
        .from('tarefas')
        .select('*')
        .lt('ordem', tarefaAtual.ordem)
        .order('ordem', { ascending: false })
        .limit(1);

    if (errorAnterior) {
        alert("Erro ao buscar tarefa anterior!");
        console.log(errorAnterior);
        return;
    }

    if (!tarefaAnterior || tarefaAnterior.length === 0) {
        alert("Esta tarefa já está no topo!");
        return;
    }

    // 3. Troca as ordens das duas tarefas
    const idTarefaAtual = id;
    const idTarefaAnterior = tarefaAnterior[0].id;

    const { error: errorTroca } = await supabase
        .from('tarefas')
        .update({ ordem: tarefaAtual.ordem })
        .eq('id', idTarefaAnterior);

    if (errorTroca) {
        alert("Erro ao trocar ordens!");
        console.log(errorTroca);
        return;
    }

    const { error: errorTroca2 } = await supabase
        .from('tarefas')
        .update({ ordem: tarefaAnterior[0].ordem })
        .eq('id', idTarefaAtual);

    if (errorTroca2) {
        alert("Erro ao trocar ordens!");
        console.log(errorTroca2);
        return;
    }

    carregarTarefas(); // Recarrega a tabela após a troca de ordens
}
window.descerTarefa = async function(id) {
    // Busca a tarefa atual para pegar a ordem
    const { data: tarefaAtual, error: errorAtual } = await supabase
        .from('tarefas')
        .select('ordem')
        .eq('id', id)
        .single();

    if (errorAtual) {
        alert("Erro ao buscar tarefa!");
        console.log(errorAtual);
        return;
    }

    //  Busca a tarefa seguinte (com ordem maior)
    const { data: tarefaSeguinte, error: errorSeguinte } = await supabase
        .from('tarefas')
        .select('*')
        .gt('ordem', tarefaAtual.ordem)
        .order('ordem', { ascending: true })
        .limit(1);

    if (errorSeguinte) {
        alert("Erro ao buscar tarefa seguinte!");
        console.log(errorSeguinte);
        return;
    }

    if (!tarefaSeguinte || tarefaSeguinte.length === 0) {
        alert("Esta tarefa já está no final!");
        return;
    }

    // Troca as ordens das duas tarefas
    const idTarefaAtual = id;
    const idTarefaSeguinte = tarefaSeguinte[0].id;

    const { error: errorTroca } = await supabase
        .from('tarefas')
        .update({ ordem: tarefaAtual.ordem })
        .eq('id', idTarefaSeguinte);

    if (errorTroca) {
        alert("Erro ao trocar ordens!");
        console.log(errorTroca);
        return;
    }

    const { error: errorTroca2 } = await supabase
        .from('tarefas')
        .update({ ordem: tarefaSeguinte[0].ordem })
        .eq('id', idTarefaAtual);

    if (errorTroca2) {
        alert("Erro ao trocar ordens!");
        console.log(errorTroca2);
        return;
    }

    carregarTarefas(); // Recarrega a tabela após a troca de ordens
}