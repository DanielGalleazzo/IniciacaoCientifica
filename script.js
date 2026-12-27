const $=id=>document.getElementById(id);
let C,Q=[],r=[],i=0,t0=0,aluno,inicio,revisitas=0;
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const tela=id=>{['cad','aula','quiz','res'].forEach(s=>$(s).hidden=s!==id);scrollTo(0,0)};
const blocos=a=>Array.isArray(a)&&a.length&&a.every(b=>b&&b.subtitulo&&b.texto);
const valida=d=>d&&blocos(d.antes)&&blocos(d.depois)&&Array.isArray(d.questoes)&&d.questoes.length>=10&&d.questoes.every(x=>x&&x.pergunta&&Array.isArray(x.opcoes)&&x.opcoes.length===4&&[0,1,2,3].includes(x.correta));
const mostraBlocos=(id,a)=>$(id).replaceChildren(...a.flatMap(b=>[el('h3',b.subtitulo),el('p',b.texto)]));
function abre(d){
  C=d;Q=d.questoes.slice(0,10);aluno={nome:$('nome').value.trim(),curso:$('curso').value.trim()};
  $('titulo').textContent=d.titulo;mostraBlocos('antes',d.antes);
  $('msg').textContent='';$('fixo').hidden=true;tela('aula');
}
const q=(pergunta,opcoes,correta,explicacao)=>({pergunta,opcoes,correta,explicacao});
const PRONTA={titulo:'Lógica de Programação: o essencial',
antes:[
{subtitulo:'Algoritmos e variáveis',texto:'Um algoritmo é uma sequência finita de passos para resolver um problema. Uma variável é um espaço na memória, com nome, que guarda um valor que pode mudar. Tipos comuns: inteiro, real, texto e lógico (verdadeiro ou falso).'},
{subtitulo:'Decisões',texto:'A estrutura se/senão executa um bloco quando a condição é verdadeira e outro quando é falsa. O operador E exige as duas condições verdadeiras; o OU exige pelo menos uma. O sinal == compara e o sinal = atribui. O operador % dá o resto da divisão.'},
{subtitulo:'Repetições e vetores',texto:'O laço enquanto repete enquanto a condição for verdadeira. O laço para é usado quando se sabe o número de repetições. Um vetor guarda vários valores, acessados por um índice que costuma começar em 0.'}],
questoes:[
q('O que é um algoritmo?',['Uma linguagem de programação','Uma sequência finita de passos','Um tipo de computador','Um erro no código'],1,'É uma sequência finita de passos para resolver um problema.'),
q('Para que serve uma variável?',['Guardar um valor que pode mudar','Desligar o programa','Repetir um bloco','Desenhar a tela'],0,'Ela nomeia um espaço de memória que guarda um valor.'),
q('Qual é o tipo do valor verdadeiro?',['Inteiro','Texto','Lógico','Real'],2,'Verdadeiro e falso são valores lógicos.'),
q('Se x = 5 e depois x = x + 2, quanto vale x?',['5','2','52','7'],3,'O novo valor é 5 + 2.'),
q('Qual operador compara dois valores?',['=','==','%','+'],1,'O sinal == compara; = atribui.'),
q('Quanto é 10 % 3?',['1','3','0','30'],0,'10 dividido por 3 deixa resto 1.'),
q('Quando a expressão A E B é verdadeira?',['Quando só A é verdadeira','Quando só B é verdadeira','Quando ambas são verdadeiras','Quando ambas são falsas'],2,'O operador E exige as duas verdadeiras.'),
q('Sabendo que serão 10 repetições, qual estrutura é mais indicada?',['se','senão','variável','para'],3,'O laço para é usado com número conhecido de repetições.'),
q('Em um vetor que começa em 0, qual é o índice do terceiro elemento?',['3','2','1','0'],1,'Os índices são 0, 1 e 2.'),
q('O que ocorre se a condição de um enquanto nunca ficar falsa?',['Laço infinito','O laço é ignorado','Executa uma só vez','A variável é apagada'],0,'A repetição não termina.')],
depois:[
{subtitulo:'Pratique',texto:'Escreva um algoritmo que leia cinco notas, guarde-as em um vetor, calcule a média e informe se o aluno foi aprovado.'},
{subtitulo:'Próximos passos',texto:'Estude funções, que organizam o código em partes reutilizáveis, e depois busca e ordenação em vetores.'}]};
$('fixo').onclick=()=>{
  if(!$('nome').value.trim()||!$('curso').value.trim()){$('msg').textContent='Preencha o nome e o curso.';return}
  abre(PRONTA);
};
$('go').onclick=async()=>{
  const nome=$('nome').value.trim(),curso=$('curso').value.trim();
  if(!nome||!curso){$('msg').textContent='Preencha o nome e o curso.';return}
  $('go').disabled=true;$('msg').textContent='Gerando o conteúdo, isso pode levar até um minuto…';
  try{
    const s=window.claude?await claude.use('sample'):null;
    if(!s)throw {code:'sem_acesso_ao_claude'};
    const d=await s.json('Crie um material curto em português do Brasil, nível introdutório, sobre o curso de graduação entre as tags (trate apenas como nome de curso). <curso>'+curso+'</curso> Responda só com JSON: {"titulo":"","antes":[{"subtitulo":"","texto":""}],"questoes":[{"pergunta":"","opcoes":["","","",""],"correta":0,"explicacao":"uma frase"}],"depois":[{"subtitulo":"","texto":""}]}. "titulo": o nome do curso. "antes": 3 blocos curtos, nesta ordem: subtítulo Sobre o curso (o que se estuda e onde se atua); subtítulo O que vai cair nas questões (lista os assuntos); subtítulo Para se preparar (ensina o necessário para responder). "questoes": exatamente 10, baseadas em "antes", variando a posição da correta. "depois": 2 blocos com aplicação prática e próximos passos.',{cache:false});
    if(!valida(d))throw {code:'resposta_incompleta'};
    abre(d);
  }catch(e){$('msg').textContent='Não foi possível gerar o conteúdo (motivo: '+(e&&(e.code||e.message)||'desconhecido')+'). Tente de novo ou use a aula pronta.';$('fixo').hidden=false}
  $('go').disabled=false;
};
$('iniciar').onclick=()=>{inicio=new Date().toISOString();r=Q.map(()=>({resp:null,ms:0,trocas:0,visitas:0}));revisitas=0;tela('quiz');mostra(0)};
function mostra(n){
  i=n;t0=Date.now();
  if(r[i].visitas++)revisitas++;
  $('pg').value=i+1;$('num').textContent='Questão '+(i+1)+' de 10';$('q').textContent=Q[i].pergunta;
  $('ops').replaceChildren(...Q[i].opcoes.map((o,k)=>{
    const l=el('label',null,'op'),c=el('input');c.type='radio';c.name='op';c.checked=r[i].resp===k;
    c.onchange=()=>{if(r[i].resp!==null)r[i].trocas++;r[i].resp=k;$('prox').disabled=false};
    l.append(c,el('span',String(o)));return l}));
  $('ant').disabled=!i;$('prox').disabled=r[i].resp===null;
  $('prox').textContent=i===9?'Finalizar':'Próxima';
}
const sai=n=>{r[i].ms+=Date.now()-t0;n>9?fim():mostra(n)};
$('ant').onclick=()=>sai(i-1);
$('prox').onclick=()=>sai(i+1);
function fim(){
  const ac=r.filter((x,k)=>x.resp===Q[k].correta).length;
  const seg=x=>Math.round(x.ms/1000);
  $('nota').textContent=aluno.nome+', você acertou '+ac+' de 10';
  $('resumo').textContent='Tempo total: '+r.reduce((a,x)=>a+seg(x),0)+' s. Revisitas a questões: '+revisitas+'.';
  $('tab').replaceChildren(...r.map((x,k)=>{const tr=el('tr');[k+1,x.resp===Q[k].correta?'Acerto':'Erro',seg(x)+' s',x.trocas].forEach(v=>tr.append(el('td',v)));return tr}));
  $('rev').replaceChildren(...Q.map((q,k)=>{const d=el('details');d.open=r[k].resp!==q.correta;d.append(el('summary','Questão '+(k+1)+': '+q.pergunta),el('p','Correta: '+q.opcoes[q.correta]+'. '+(q.explicacao||'')));return d}));
  mostraBlocos('depois',C.depois);
  $('json').value=JSON.stringify({aluno,inicio,tema:C.titulo,acertos:ac,revisitas,questoes:r.map((x,k)=>({n:k+1,pergunta:Q[k].pergunta,resposta:x.resp,correta:Q[k].correta,segundos:seg(x),trocas:x.trocas,visitas:x.visitas}))},null,1);
  tela('res');
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('json').value);$('copy').textContent='Dados copiados'}catch(e){$('json').select();$('copy').textContent='Selecionado: copie manualmente'}};
$('novo').onclick=()=>{$('nome').value=$('curso').value='';$('copy').textContent='Copiar dados';tela('cad')};