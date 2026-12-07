import ConsultaDAO from '../daos/ConsultaDAO.js';
import { validateCreateConsulta } from '../validators/consulta.validator.js';

const consultaDAO = new ConsultaDAO();

export async function getAll(req, res) {
    try {
        const data = await consultaDAO.findAll();
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar consultas', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao listar as consultas cadastradas'
        });
    }
}

export async function getById(req, res) {
    try {
        const data = await consultaDAO.findById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Consulta não encontrada'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao listar consulta por ID', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao listar consulta por ID'
        });
    }
}

export async function updateById(req, res) {
    try {
        const data = await consultaDAO.updateById(req.params.id, req.body);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Consulta não encontrada'
            });
        }
        return res.status(200).json({
            status: 'success',
            data: data
        });
    }
    catch(e) {
        console.log('Erro ao atualizar dados da consulta', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao atualizar dados da consulta'
        });
    }
}

export async function createConsulta(req, res) {
    try {
        const validation = validateCreateConsulta(req.body);
        if (validation.status === 'error') {
            return res.status(400).json(validation);
        }
        const created = await consultaDAO.create(req.body);
        const { _id, __v, ...data } = created.toObject();

        return res.status(201).json({
            status: 'success',
            data: data
        });
    }
    catch (e) {
        console.log('Erro ao criar consulta', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao criar consulta'
        });
    }
}

export async function deleteConsulta(req, res) {
    try {
        const data = await consultaDAO.deleteById(req.params.id);
        if (!data) {
            return res.status(404).json({
                status: 'error',
                message: 'Consulta não encontrada'
            });
        }
        return res.status(200).json({
            status: 'success',
            message: 'Consulta excluída com sucesso'
        });
    }
    catch (e) {
        console.log('Erro ao excluir consulta', e);
        return res.status(500).json({
            status: 'error',
            message: 'Erro ao excluir consulta'
        });
    }
}
