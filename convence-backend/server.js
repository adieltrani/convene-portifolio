import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ingol from './ingol.js';
import eventos from './eventos.js';
import cors from 'cors';

const app = express(); //Cria Uma Instancia do app em express
const PORT = 3000; //Define a porta que o Server vai rodar
const SALT_ROUNDS = 10; //Define o custo da criptografia das senhas

dotenv.config(); //Premite o uso de variaveis de ambiente
app.use(cors()); //Premite a comunicacao com o Front em outra porta
app.use(express.json()); //Permite o middleware para persear requisicoes JSON

const JWT_SECRET = process.env.JWT_SECRET; //Chave secreta que assina os tokens de login
if (!JWT_SECRET){
   console.log('ATENCAO: JWT_SECRET nao definido no .env, o login nao vai funcionar!')
}

const connectDB = async () => {
  try{
     await mongoose.connect(process.env.MONGO_URI, {
     connectTimeoutMS: 60000, // Aumentado para 60 segundos
     socketTimeoutMS: 60000   // Também pode ser útil
     });
     console.log('Banco de Dados Conectado!');

  }catch(error){
    console.log('Erro ao se conectar ao Bando de Dados!', error)

  }

} //Funcao que cria uma conexao com o DB

connectDB(); //Inicia a funcao que inicia a conexao com o DB

const validarDados = (email, senha) => {
   if (!email || !senha){
      return "Por favor, preencha todos os campos.";
   }
   if (!email.includes('@') || !email.includes('.')){
      return "E-mail inválido!";
   }
   return null;
} //Funcao que valida o email e a senha recebidos do Front

const ehHash = (senha) => typeof senha === 'string' && /^\$2[aby]\$\d{2}\$/.test(senha);
//Verifica se a senha salva no DB ja esta criptografada

const lerToken = (req) => {
   const header = req.headers.authorization || '';
   if (!header.startsWith('Bearer ')){
      return null;
   }
   try {
      return jwt.verify(header.slice(7), JWT_SECRET);
   } catch (error) {
      return null;
   }
} //Le o token enviado pelo Front e devolve os dados do usuario (ou null se for invalido/expirado)

const autenticar = (req, res, next) => {
   const usuario = lerToken(req);
   if (!usuario){
      return res.status(401).json({mensagem: "Você precisa estar logado!"})
   }
   req.usuario = usuario; //Deixa o usuario logado disponivel na rota
   next();
} //Middleware que protege as rotas que precisam de login

const formatarEvento = (evento, usuario) => {
   const inscritos = (evento.inscritos || []).map((id) => String(id));
   return {
      _id: evento._id,
      nome: evento.nome,
      data: evento.data,
      descricao: evento.descricao,
      totalInscritos: inscritos.length,
      inscrito: usuario ? inscritos.includes(usuario.id) : false,
      souCriador: usuario ? String(evento.criador) === usuario.id : false,
   };
} //Monta o evento que vai pro Front, sem expor a lista de quem se inscreveu

app.get("/", (req, res) => {
   res.send("Servidor Online!")
})
app.post("/register", async (req, res) => {

 try {
   const email = String(req.body.email || '').trim().toLowerCase(); //Padroniza o email
   const senha = String(req.body.senha || '');

   const erro = validarDados(email, senha);
   if (erro){
      return res.status(400).json({mensagem: erro})
      //Aqui retorna pro usuario se faltar dado ou o email for invalido
   }

   const usuarioexist = await ingol.findOne({email: email});
   //Aqui verifica se esse email existe no DB
   if (usuarioexist){
      console.log('Ja existe uma conta com esse email!')
      return res.status(409).json({mensagem: "Já existe uma conta com esse e-mail!"})
      //Aqui retorna pro usuario se existe
   }
   else{
      const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS); //Criptografa a senha
      await ingol.create({email: email, senha: senhaHash})
      res.status(201).json({mensagem: "Conta criada com sucesso!"})
      //Aqui cria um novo usuario caso nao existir, salvando so a senha criptografada
   }

 } catch (error) {
    console.error("Erro ao criar login:", error);
    res.status(500).json({ mensagem: "Erro ao criar a conta, tente novamente!" });
 }});

app.post("/login", async (req, res) => {

 try {
   const email = String(req.body.email || '').trim().toLowerCase(); //Padroniza o email
   const senha = String(req.body.senha || '');

   const erro = validarDados(email, senha);
   if (erro){
      return res.status(400).json({mensagem: erro})
   }

   const usuario = await ingol.findOne({email: email});
   //Aqui busca o usuario pelo email no DB
   if (!usuario){
      return res.status(401).json({mensagem: "E-mail ou senha incorretos!"})
      //Mesma mensagem para email e senha, assim ninguem descobre quais emails existem
   }

   let senhaCorreta = false;
   if (ehHash(usuario.senha)){
      senhaCorreta = await bcrypt.compare(senha, usuario.senha);
      //Compara a senha digitada com a senha criptografada
   }
   else{
      senhaCorreta = usuario.senha === senha;
      //Contas antigas foram salvas sem criptografia
      if (senhaCorreta){
         usuario.senha = await bcrypt.hash(senha, SALT_ROUNDS);
         await usuario.save();
         //Aproveita o login para criptografar a senha antiga
      }
   }

   if (!senhaCorreta){
      return res.status(401).json({mensagem: "E-mail ou senha incorretos!"})
   }

   const token = jwt.sign({id: String(usuario._id), email: usuario.email}, JWT_SECRET, {expiresIn: '7d'});
   //Gera o token de acesso, valido por 7 dias

   res.status(200).json({mensagem: "Login realizado com sucesso!", email: usuario.email, token: token})
   //Nunca devolve a senha para o Front

 } catch (error) {
    console.error("Erro ao fazer login:", error);
    res.status(500).json({ mensagem: "Erro ao fazer login, tente novamente!" });
 }});

app.get("/perfil", autenticar, async (req, res) => {

 try {
   const usuario = await ingol.findById(req.usuario.id).lean();
   if (!usuario){
      return res.status(404).json({mensagem: "Usuário não encontrado!"})
   }

   const inscritos = await eventos.find({inscritos: req.usuario.id}).lean(); //Eventos em que o usuario se inscreveu
   const criados = await eventos.find({criador: req.usuario.id}).lean(); //Eventos que o usuario cadastrou

   res.json({
      email: usuario.email,
      membroDesde: usuario._id.getTimestamp(), //Data de criacao da conta, tirada do proprio _id
      eventosInscritos: inscritos.map((evento) => formatarEvento(evento, req.usuario)),
      eventosCriados: criados.map((evento) => formatarEvento(evento, req.usuario)),
   })
   //Nunca devolve a senha para o Front

 } catch (error) {
    console.error("Erro ao buscar perfil:", error);
    res.status(500).json({ mensagem: "Erro ao buscar o perfil!" });
 }});

 app.get("/consult", async (req, res) => {

   try {
     const usuario = lerToken(req); //Se estiver logado, mostra se ja esta inscrito em cada evento
     const consulta = await eventos.find({}).lean();
        console.log('Consultando DB!')
        res.json(consulta.map((evento) => formatarEvento(evento, usuario)));

   } catch (error) {
      console.error("Erro ao consultar eventos:", error);
      res.status(500).json({ mensagem: "Erro ao buscar os eventos!" });
      //Responde o Front mesmo com erro, para a pagina nao ficar carregando para sempre
   }});

app.post("/eventos", autenticar, async (req, res) => {

 try {
   const nome = String(req.body.nome || '').trim();
   const data = String(req.body.data || '').trim();
   const descricao = String(req.body.descricao || '').trim();

   if (!nome || !data || !descricao){
      return res.status(400).json({mensagem: "Por favor, preencha todos os campos."})
   }

   const novoEvento = await eventos.create({
      nome: nome,
      data: data,
      descricao: descricao,
      criador: req.usuario.id,
      inscritos: [],
   })
   //Cria o evento ja ligado ao usuario que cadastrou

   res.status(201).json({mensagem: "Evento cadastrado com sucesso!", evento: formatarEvento(novoEvento, req.usuario)})

 } catch (error) {
    console.error("Erro ao cadastrar evento:", error);
    res.status(500).json({ mensagem: "Erro ao cadastrar o evento!" });
 }});

app.post("/eventos/:id/inscricao", autenticar, async (req, res) => {

 try {
   if (!mongoose.isValidObjectId(req.params.id)){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }

   const evento = await eventos.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { inscritos: req.usuario.id } }, //addToSet nao deixa inscrever duas vezes
      { new: true }
   ).lean();

   if (!evento){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }

   res.json({mensagem: "Inscrição realizada!", evento: formatarEvento(evento, req.usuario)})

 } catch (error) {
    console.error("Erro ao se inscrever:", error);
    res.status(500).json({ mensagem: "Erro ao fazer a inscrição!" });
 }});

app.delete("/eventos/:id/inscricao", autenticar, async (req, res) => {

 try {
   if (!mongoose.isValidObjectId(req.params.id)){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }

   const evento = await eventos.findByIdAndUpdate(
      req.params.id,
      { $pull: { inscritos: req.usuario.id } }, //Remove o usuario da lista de inscritos
      { new: true }
   ).lean();

   if (!evento){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }

   res.json({mensagem: "Inscrição cancelada!", evento: formatarEvento(evento, req.usuario)})

 } catch (error) {
    console.error("Erro ao cancelar inscricao:", error);
    res.status(500).json({ mensagem: "Erro ao cancelar a inscrição!" });
 }});

app.delete("/eventos/:id", autenticar, async (req, res) => {

 try {
   if (!mongoose.isValidObjectId(req.params.id)){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }

   const evento = await eventos.findById(req.params.id).lean();
   if (!evento){
      return res.status(404).json({mensagem: "Evento não encontrado!"})
   }
   if (String(evento.criador) !== req.usuario.id){
      return res.status(403).json({mensagem: "Somente quem cadastrou pode excluir o evento!"})
   }

   await eventos.findByIdAndDelete(req.params.id);
   res.json({mensagem: "Evento excluído!"})

 } catch (error) {
    console.error("Erro ao excluir evento:", error);
    res.status(500).json({ mensagem: "Erro ao excluir o evento!" });
 }});

app.listen(PORT, () => console.log(`O Servidor está rodando na porta ${PORT}`));
