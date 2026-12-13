import db from '../db.js';

const getAllGroupMeetings = async () => {
    const result = await db.query('SELECT groupmeeting FROM aigroupmeetings ORDER BY groupmeeting ASC');
    return result.rows;
};

const getAllAssignees = async () => {
    const result = await db.query('SELECT email FROM usersfp ORDER BY email ASC');
    return result.rows;
}

const getAllStatuses = async () => {
    const result = await db.query('SELECT status FROM aistatus ORDER BY status ASC');
    return result.rows;
}

const getAllPriorities = async () => {
    const result = await db.query('SELECT priority FROM aipriority ORDER BY priority ASC');
    return result.rows;
}

const getActionItemsByGroupMeeting = async (groupmeeting) => {
    const result = await db.query('SELECT * FROM actionitems WHERE groupmeeting = $1 ORDER BY id ASC', [groupmeeting]);
    return result.rows;
}

const createHistoryEntry = async (actionitem, userEmail) => {
    const { id, groupmeeting, description, duedate, assignee, status, priority, createdby } = actionitem;
    const query = `
        INSERT INTO actionitems_history (datechanged, id, groupmeeting, description, duedate, assignee, status, priority, createdby, changedby)
        VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;
    await db.query(query, [id, groupmeeting, description, duedate, assignee, status, priority, createdby, userEmail]);
};

const createActionItem = async (actionitem, userEmail) => {
    const { groupmeeting, description, duedate, assignee, status, priority, createdby} = actionitem;

    const query = `
        INSERT INTO actionitems (groupmeeting, description, duedate, assignee, status, priority, createdby)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
    `;
    const result = await db.query(query, [groupmeeting, description, duedate, assignee, status, priority, createdby]);
    const newActionItem = result.rows[0];
    createHistoryEntry({ ...newActionItem, createdby }, userEmail);
    return newActionItem;
};

const deleteActionItem = async (id, userEmail) => {
    const deleteHistoryEntry = await db.query('DELETE FROM actionitems_history WHERE id = $1', [id]);
    const result = await db.query('DELETE FROM actionitems WHERE id = $1 AND (createdby = $2 OR assignee = $2) RETURNING *', [id, userEmail]);
    if (result.rows.length === 0) {
        return null;
    }
    return result.rows[0];
};

const updateActionItem = async (actionitem, userEmail) => {
    const { id, groupmeeting, description, duedate, assignee, status, priority, createdby } = actionitem;
    const query = `
        UPDATE actionitems
        SET
            groupmeeting = $2,
            description = $3,
            duedate = $4,
            assignee = $5,
            status = $6,
            priority = $7
        WHERE id = $1 and (createdby = $8 OR assignee = $8)
        RETURNING *
    `;

    const result = await db.query(query, [ id, groupmeeting, description, duedate, assignee, status, priority, userEmail ]);
    if (result.rows.length === 0) {
        return null;
    }
    createHistoryEntry({ id, groupmeeting, description, duedate, assignee, status, priority, createdby }, userEmail);
    return result.rows[0];

};

const getActionItemHistory = async (id) => {
    const result = await db.query('SELECT * FROM actionitems_history WHERE id = $1 ORDER BY datechanged DESC', [id]);
    return result.rows;
}

export { getAllGroupMeetings, getAllAssignees, getAllStatuses, getAllPriorities, 
    getActionItemsByGroupMeeting, createActionItem, updateActionItem, deleteActionItem, getActionItemHistory };