
// ===============================
// FIREBASE
// ===============================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getDatabase,
    ref,
    push,
    set,
    update,
    remove,
    onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {

    apiKey: "AIzaSyBIJMux--chky336LvAL3KuN9gf52Tm4TY",

    authDomain: "jogo-das-vendas.firebaseapp.com",

    databaseURL: "https://jogo-das-vendas-default-rtdb.firebaseio.com",

    projectId: "jogo-das-vendas",

    storageBucket: "jogo-das-vendas.firebasestorage.app",

    messagingSenderId: "678119617977",

    appId: "1:678119617977:web:84fcff889be110954cb268"

};

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

const colaboradoresRef = ref(db,"colaboradores");

let colaboradores = [];

// ===============================
// ELEMENTOS
// ===============================

const ranking = document.getElementById("ranking");

const btnNovo = document.getElementById("novoColaborador");

// ===============================
// LER FIREBASE EM TEMPO REAL
// ===============================

onValue(colaboradoresRef,(snapshot)=>{

    colaboradores=[];

    snapshot.forEach((item)=>{

        colaboradores.push({

            id:item.key,

            ...item.val()

        });

    });

    colaboradores.sort((a,b)=>b.vendas-a.vendas);

    desenharRanking();

});
// ===============================
// DESENHAR RANKING
// ===============================

function desenharRanking(){

    ranking.innerHTML="";

    colaboradores.forEach((col)=>{

        let porcentagem = 0;

        if(col.meta>0){

            porcentagem = (col.vendas/col.meta)*100;

        }

        if(porcentagem>100){

            porcentagem=100;

        }

        const card=document.createElement("div");

        card.className="card";

        card.innerHTML=`

        <h2>${col.nome}</h2>

        <div class="setor">${col.setor}</div>

        <p><strong>Vendas:</strong> ${col.vendas}</p>

        <p><strong>Meta:</strong> ${col.meta}</p>

        <div class="meta">

            <progress value="${porcentagem}" max="100"></progress>

            <p>${porcentagem.toFixed(1)}%</p>

        </div>

        <div class="acoes">

            <button onclick="adicionarVenda('${col.id}')">
                + Venda
            </button>

            <button onclick="editarColaborador('${col.id}')">
                Editar
            </button>

            <button onclick="excluirColaborador('${col.id}')">
                Excluir
            </button>

        </div>

        `;

        ranking.appendChild(card);

    });

}

// ===============================
// NOVO COLABORADOR
// ===============================

btnNovo.addEventListener("click",()=>{

    let nome=prompt("Nome do colaborador");

    if(!nome) return;

    let setor=prompt("Setor");

    if(!setor) setor="Sem setor";

    let meta=Number(prompt("Meta"));

    if(isNaN(meta)) meta=0;

    const novoRef=push(colaboradoresRef);

    set(novoRef,{

        nome:nome,

        setor:setor,

        vendas:0,

        meta:meta

    });

});
// ===============================
// ADICIONAR VENDA
// ===============================

window.adicionarVenda = function(id){

    const colaborador = colaboradores.find(c => c.id === id);

    if(!colaborador) return;

    update(ref(db,"colaboradores/"+id),{

        vendas: Number(colaborador.vendas) + 1

    });

}

// ===============================
// EDITAR COLABORADOR
// ===============================

window.editarColaborador = function(id){

    const colaborador = colaboradores.find(c => c.id === id);

    if(!colaborador) return;

    let nome = prompt("Nome", colaborador.nome);

    if(nome === null) return;

    let setor = prompt("Setor", colaborador.setor);

    if(setor === null) return;

    let meta = prompt("Meta", colaborador.meta);

    if(meta === null) return;

    update(ref(db,"colaboradores/"+id),{

        nome: nome,

        setor: setor,

        meta: Number(meta)

    });

}

// ===============================
// EXCLUIR COLABORADOR
// ===============================

window.excluirColaborador = function(id){

    if(confirm("Deseja realmente excluir este colaborador?")){

        remove(ref(db,"colaboradores/"+id));

    }

}

// ===============================
// TOTAL DE VENDAS
// ===============================

function calcularTotal(){

    let totalVendas = 0;
    let totalMeta = 0;

    colaboradores.forEach(c => {

        totalVendas += Number(c.vendas);
        totalMeta += Number(c.meta);

    });

    let percentual = 0;

    if(totalMeta > 0){
        percentual = (totalVendas / totalMeta) * 100;
    }

    document.getElementById("totalVendas").textContent = totalVendas;

    document.getElementById("totalMeta").textContent = totalMeta;

    document.getElementById("percentualGeral").textContent =
        percentual.toFixed(0) + "%";

}

// Atualiza o total sempre que redesenha
const desenharOriginal = desenharRanking;

desenharRanking = function(){

    desenharOriginal();

    calcularTotal();

}

console.log("FIM DO SCRIPT!");