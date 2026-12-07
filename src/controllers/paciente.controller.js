import PacienteDAO from '../daos/PacienteDAO.js';
import { validateCreatePaciente } from '../validators/paciente.validator.js'; 

const pacienteDAO = new PacienteDAO();

export async function getAll(req, res) {
    try {
        const data = await pacienteDAO.findAll();
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar pacientes', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao consultas os pacientes cadastrados'
        });
    }
}

export async function getById(req, res) {
    try {
        const data = await pacienteDAO.findById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Paciente não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar paciente por ID', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao listar Paciente por ID'
        });
    }
}

export async function updateById(req, res) {
    try {
        const data = await pacienteDAO.updateById(req.params.id, req.body);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Paciente não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao atualizar dados do paciente', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao atualizar dados do paciente'
        });
    }
}

export async function createPaciente(req, res) {
    try {
        const validation = validateCreatePaciente(req.body);
        if (validation.status === 'error') {
            return res.status(400).json(validation);
        }
        const created = await pacienteDAO.create(req.body);
        const { _id, __v, ...data } = created.toObject();

        return res.status(201).json({
            status: 'success',
            data: data
        });
    }
    catch (e) {
        console.log('Erro ao criar paciente', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao criar paciente'
        });
    }
}

export async function deletePaciente(req, res) {
    try {
        const data = await pacienteDAO.deleteById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Paciente não encontrado'
            });
        }
        return res.status(200).json({
            status: 'success',
            message: 'Paciente excluído com sucesso'
        });
    }
    catch (e) {
        console.log('Erro ao excluir paciente', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao excluir paciente'
        });
    }
}