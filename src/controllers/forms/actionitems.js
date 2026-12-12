import { Router } from 'express';
import {
    createActionItem,
    getAllGroupMeetings,
    getAllAssignees,
    getAllStatuses,
    getAllPriorities,
    getActionItemsByGroupMeeting,
    updateActionItem
} from '../../models/forms/actionitems.js';
import { requireLogin } from '../../middleware/auth.js';

const router = Router();

router.get('/', requireLogin, async (req, res) => {
    try {
        const groupmeetings = await getAllGroupMeetings();
        const assignees = await getAllAssignees();
        const statuses = await getAllStatuses();
        const priorities = await getAllPriorities();

        const selectedGroupMeeting = req.query.groupmeeting || null;
        let actionItems = [];

        if (selectedGroupMeeting) {
            actionItems = await getActionItemsByGroupMeeting(selectedGroupMeeting);
        }

        res.render('forms/login/actionitems', {
            groupmeetings,
            assignees,
            statuses,
            priorities,
            actionItems,
            selectedGroupMeeting,
            userEmail: req.session.user ? req.session.user.email : null,
            title: 'Action Items'
        });
    } catch (error) {
        console.error('Error fetching action items:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/create', requireLogin, async (req, res) => {
    try {
        const { groupmeeting, description, duedate, assignee, status, priority } = req.body;
        const createdby = req.session.user.email;
        const actionitem = await createActionItem({ groupmeeting, description, duedate, assignee, status, priority, createdby });

        res.redirect('/actionitems/?groupmeeting=' + encodeURIComponent(groupmeeting));
    } catch (error) {
        console.error('Error creating action item:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/update', requireLogin, async (req, res) => {
    try {
        const { id, groupmeeting, description, duedate, assignee, status, priority } = req.body;
        const createdby = req.session.user.email;
        const updatedItem = await updateActionItem({ id, groupmeeting, description, duedate, assignee, status, priority, createdby });
        if (!updatedItem) {
            return res.status(403).send('Forbidden: You are not authorized to update this action item.');
        }
        res.redirect('/actionitems/?groupmeeting=' + encodeURIComponent(groupmeeting));
    } catch (error) {
        console.error('Error updating action item:', error);
        res.status(500).send('Internal Server Error');
    }
});

export default router;