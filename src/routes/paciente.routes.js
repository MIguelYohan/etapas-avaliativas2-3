import { Router } from 'express';
import {
    getAll,
    getById,
    createPaciente,
    updateById,
    deletePaciente
} from '../controllers/paciente.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createPaciente);
router.put('/:id', updateById);
router.delete('/:id', deletePaciente);

export default router;
