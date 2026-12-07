import MedicoDAO from '../daos/MedicoDAO.js';
import { validateCreateMedico } from '../validators/medico.validator.js';

const medicoDAO = new MedicoDAO();

export async function getAll(req, res) {
    try {
        const data = await medicoDAO.findAll();
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar médicos', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao listar os médicos cadastrados'
        });
    }
}

export async function getById(req, res) {
    try {
        const data = await medicoDAO.findById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Médico não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar médico por ID', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao listar médico por ID'
        });
    }
}

export async function updateById(req, res) {
    try {
        const data = await medicoDAO.updateById(req.params.id, req.body);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Médico não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao atualizar dados do médico', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao atualizar dados do médico'
        });
    }
}

export async function createMedico(req, res) {
    try {
        const validation = validateCreateMedico(req.body);
        if (validation.status === 'error') {
            return res.status(400).json(validation);
        }
        const created = await medicoDAO.create(req.body);
        const { _id, __v, ...data } = created.toObject();

        return res.status(201).json({
            status: 'success',
            data: data
        });
    }
    catch (e) {
        console.log('Erro ao criar médico', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao criar médico'
        });
    }
}

export async function deleteMedico(req, res) {
    try {
        const data = await medicoDAO.deleteById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Médico não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            message: 'Médico excluído com sucesso'
        });
    }
    catch (e) {
        console.log('Erro ao excluir médico', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao excluir médico'
        });
    }
}
