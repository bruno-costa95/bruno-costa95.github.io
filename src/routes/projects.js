import express from 'express';
import Project from '../models/Project.js';

const router = express.Router();

// O carrossel exibe cinco projetos; o frontend aplica o mesmo limite (src/js/services/projects.js).
const MAX_FEATURED = 5;

/** GET /api/projects: projetos públicos mais recentes, do mais novo para o mais antigo. */
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find({ privado: false })
            .sort({ criado_em: -1 })
            .limit(MAX_FEATURED)
            .lean();
        res.status(200).json(projects);
    } catch (error) {
        // O detalhe fica só no log: a mensagem do driver pode expor dados da infraestrutura (CWE-209).
        console.error("Erro ao buscar projetos: ", error);
        res.status(500).json({ message: "Erro interno do servidor ao carregar projetos." });
    }
});

export default router;