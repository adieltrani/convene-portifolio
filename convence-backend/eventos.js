import mongoose from "mongoose";

const eventosSchema = new mongoose.Schema({
    nome: String,
    data: String,
    descricao: String,
    criador: { type: mongoose.Schema.Types.ObjectId, ref: 'ingol' }, //Usuario que cadastrou o evento
    inscritos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ingol' }], //Usuarios inscritos no evento
})

export default mongoose.model('eventos', eventosSchema, 'eventosdbs');
