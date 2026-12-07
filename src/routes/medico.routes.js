import { Router } from 'express';
import {
    getAll,
    getById,
    createMedico,
    updateById,
    deleteMedico
} from '../controllers/medico.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createMedico);
router.put('/:id', updateById);
router.delete('/:id', deleteMedico);

export default router;
