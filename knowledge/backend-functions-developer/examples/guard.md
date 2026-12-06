const { error } = await requireUser(req, { role: 'super_admin' }); if (error) return error;
