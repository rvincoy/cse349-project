
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import {
    createPriority,
    deletePriority,
    getAllPriorities
} from '../../models/forms/priority.js';
import {requireAdminOrManager } from './users.js';

const router = Router();

/**
 * Display the add priority form and existing priorities.
 */
const showAddPriorityForm = async (req, res) => {
    try {
        const priorities = await getAllPriorities();

        res.render('forms/login/addpriority', {
            title: 'Add Priority',
            priorities,
            errors: []
        });
    } catch (error) {
        console.error('Error retrieving priorities:', error);

        res.status(500).send('Unable to retrieve priorities.');
    }
};

/**
 * Handle priority form submission.
 */
const handleAddPriority = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const priorities = await getAllPriorities();

        return res.status(400).render('forms/login/addpriority', {
            title: 'Add Priority',
            priorities,
            errors: errors.array(),
            submittedPriority: req.body.priority
        });
    }

    const { priority } = req.body;

    try {
        await createPriority(priority);

        console.log('Priority created successfully');

        res.redirect('/addpriority');
    } catch (error) {
        console.error('Error saving priority:', error);

        res.status(500).send('Unable to create priority.');
    }
};

const handleDeletePriority = async (req, res) => {
    const priority = req.params.priority;

    try {
        const deletedPriority = await deletePriority(priority);
        if (!deletedPriority) {
            return res.status(404).send('Priority not found.');
        }
        console.log('Priority deleted successfully');
        res.redirect('/addpriority');
    } catch (error) {
        console.error('Error deleting priority:', error);
        res.status(500).send('Unable to delete priority.');
    }
};

/**
 * GET /addpriority
 */
router.get('/', requireAdminOrManager, showAddPriorityForm);

/**
 * POST /addpriority
 */
router.post(
    '/',
    [
        body('priority')
            .trim()
            .notEmpty()
            .withMessage('Priority is required.')
            .isLength({ min: 2 })
            .withMessage('Priority must be at least 2 characters.')
    ], requireAdminOrManager,
    handleAddPriority
);

router.post('/delete/:priority', requireAdminOrManager, handleDeletePriority);

export default router;
