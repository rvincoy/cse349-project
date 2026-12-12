
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import {
    createStatus,
    deleteStatus,
    getAllStatuses
} from '../../models/forms/status.js';
import {requireAdminOrManager } from './users.js';

const router = Router();

/**
 * Display the add status form and existing statuses.
 */
const showAddStatusForm = async (req, res) => {
    try {
        const statuses = await getAllStatuses();

        res.render('forms/login/addstatus', {
            title: 'Add Status',
            statuses,
            errors: []
        });
    } catch (error) {
        console.error('Error retrieving statuses:', error);

        res.status(500).send('Unable to retrieve statuses.');
    }
};

/**
 * Handle status form submission.
 */
const handleAddStatus = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const statuses = await getAllStatuses();

        return res.status(400).render('forms/login/addstatus', {
            title: 'Add Status',
            statuses,
            errors: errors.array(),
            submittedStatus: req.body.status
        });
    }

    const { status } = req.body;

    try {
        await createStatus(status);

        console.log('Status created successfully');

        res.redirect('/addstatus');
    } catch (error) {
        console.error('Error saving status:', error);

        res.status(500).send('Unable to create status.');
    }
};

const handleDeleteStatus = async (req, res) => {
    const status = req.params.status;

    try {
        const deletedStatus = await deleteStatus(status);
        if (!deletedStatus) {
            return res.status(404).send('Status not found.');
        }
        console.log('Status deleted successfully');
        res.redirect('/addstatus');
    } catch (error) {
        console.error('Error deleting status:', error);
        res.status(500).send('Unable to delete status.');
    }
};

/**
 * GET /addstatus
 */
router.get('/', requireAdminOrManager, showAddStatusForm);

/**
 * POST /addstatus
 */
router.post(
    '/',
    [
        body('status')
            .trim()
            .notEmpty()
            .withMessage('Status is required.')
            .isLength({ min: 2 })
            .withMessage('Status must be at least 2 characters.')
    ], requireAdminOrManager,
    handleAddStatus
);

router.post('/delete/:status', requireAdminOrManager, handleDeleteStatus);

export default router;
