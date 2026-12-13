import { Router } from 'express';
import {
    createActionItem,
    getAllGroupMeetings,
    getAllAssignees,
    getAllStatuses,
    getAllPriorities,
    getActionItemsByGroupMeeting,
    deleteActionItem,
    getActionItemHistory,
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
        const userEmail = req.session.user.email;
        const actionitem = await createActionItem({ groupmeeting, description, duedate, assignee, status, priority, createdby: userEmail }, userEmail);

        res.redirect('/actionitems/?groupmeeting=' + encodeURIComponent(groupmeeting));
    } catch (error) {
        console.error('Error creating action item:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/update', requireLogin, async (req, res) => {
    try {
        const { id, groupmeeting, description, duedate, assignee, status, priority } = req.body;
        const userEmail = req.session.user.email;
        const updatedItem = await updateActionItem({ id, groupmeeting, description, duedate, assignee, status, priority, createdby: userEmail }, userEmail);
        if (!updatedItem) {
            return res.status(403).send('Forbidden: You are not authorized to update this action item.');
        }
        res.redirect('/actionitems/?groupmeeting=' + encodeURIComponent(groupmeeting));
    } catch (error) {
        console.error('Error updating action item:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/delete/:id', requireLogin, async (req, res) => {
    try {
        const { id } = req.params;
        const userEmail = req.session.user.email;
        const deletedItem = await deleteActionItem(id, userEmail);
        if (!deletedItem) {
            return res.status(403).send('Forbidden: You are not authorized to delete this action item.');
        }
        res.redirect('/actionitems/?groupmeeting=' + encodeURIComponent(deletedItem.groupmeeting));
    } catch (error) {
        console.error('Error deleting action item:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.get('/history/:id', requireLogin, async (req, res) => {
    try {
        const { id } = req.params; 
        const actionItemsHistory = await getActionItemHistory(id);
        if (!actionItemsHistory) {
            return res.status(404).send('Action item not found.');
        }
        res.render('forms/login/actionitemshistory', {
            actionItemsHistory,
            title: 'Action Item History'
        });
    } catch (error) {
        console.error('Error fetching action item history:', error);
        res.status(500).send('Internal Server Error');
    }
});

export default router;