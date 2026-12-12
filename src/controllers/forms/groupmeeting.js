
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import {
    createGroupMeeting,
    deleteGroupMeeting,
    getAllGroupMeetings
} from '../../models/forms/groupmeeting.js';
import {requireAdminOrManager } from './users.js';

const router = Router();

/**
 * Display the add group/meeting form and existing groupmeetings.
 */
const showAddGroupMeetingForm = async (req, res) => {
    try {
        const groupmeetings = await getAllGroupMeetings();

        res.render('forms/login/addgroupmeeting', {
            title: 'Add Group/Meeting',
            groupmeetings,
            errors: []
        });
    } catch (error) {
        console.error('Error retrieving groupmeetings:', error);

        res.status(500).send('Unable to retrieve groupmeetings.');
    }
};

/**
 * Handle group/meeting form submission.
 */
const handleAddGroupMeeting = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const groupmeetings = await getAllGroupMeetings();

        return res.status(400).render('forms/login/addgroupmeeting', {
            title: 'Add Group/Meeting',
            groupmeetings,
            errors: errors.array(),
            submittedGroupMeeting: req.body.groupmeeting
        });
    }

    const { groupmeeting } = req.body;

    try {
        await createGroupMeeting(groupmeeting);

        console.log('Group/Meeting created successfully');

        res.redirect('/addgroupmeeting');
    } catch (error) {
        console.error('Error saving group/meeting:', error);

        res.status(500).send('Unable to create group/meeting.');
    }
};

const handleDeleteGroupMeeting = async (req, res) => {
    const groupmeeting = req.params.groupmeeting;

    try {
        const deletedGroupMeeting = await deleteGroupMeeting(groupmeeting);
        if (!deletedGroupMeeting) {
            return res.status(404).send('Group/Meeting not found.');
        }
        console.log('Group/Meeting deleted successfully');
        res.redirect('/addgroupmeeting');
    } catch (error) {
        console.error('Error deleting group/meeting:', error);
        res.status(500).send('Unable to delete group/meeting.');
    }
};

/**
 * GET /addgroupmeeting
 */
router.get('/', requireAdminOrManager, showAddGroupMeetingForm);

/**
 * POST /addgroupmeeting
 */
router.post(
    '/',
    [
        body('groupmeeting')
            .trim()
            .notEmpty()
            .withMessage('Group/Meeting is required.')
            .isLength({ min: 2 })
            .withMessage('Group/Meeting must be at least 2 characters.')
    ], requireAdminOrManager,
    handleAddGroupMeeting
);

/**
 * POST /deletegroupmeeting
 */
router.post('/delete/:groupmeeting', requireAdminOrManager, handleDeleteGroupMeeting);

export default router;
