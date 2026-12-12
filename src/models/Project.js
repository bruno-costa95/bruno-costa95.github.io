import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    titulo: { type: String, required: true, trim: true },
    descricao: { type: String, required: true, trim: true },
    status: { type: String, default: 'EM_DESENVOLVIMENTO' },
    imagem_url: { type: String, trim: true },
    repo_url: { type: String, trim: true },
    demo_url: { type: String, trim: true },
    tecnologias: { type: [String], default: [] },
    versao: { type: String, default: '1.0.0' },
    privado: { type: Boolean, default: false },
    criado_em: { type: Date, default: Date.now }
});

export default mongoose.model('Project', projectSchema);