exports.up = (pgm) => {
    pgm.createTable('jobs', {
        id: {
            type: 'VARCHAR(50)',
            primaryKey: true,
        },
        company_id: {
            type: 'VARCHAR(50)',
            notNull: true,
        },
        category_id: {
            type: 'VARCHAR(50)',
            notNull: true,
        },
        title: {
            type: 'VARCHAR(255)',
            notNull: true,
        },
        description: {
            type: 'TEXT',
            notNull: true,
        },
        job_type: {
            type: 'VARCHAR(50)',
            notNull: true,
        },
        experience_level: {
            type: 'VARCHAR(50)',
            notNull: true,
        },
        location_type: {
            type: 'VARCHAR(50)',
            notNull: true,
        },
        location_city: {
            type: 'VARCHAR(255)',
        },
        salary_min: {
            type: 'INTEGER',
        },
        salary_max: {
            type: 'INTEGER',
        },
        is_salary_visible: {
            type: 'BOOLEAN',
            notNull: true,
            default: false,
        },
        status: {
            type: 'VARCHAR(50)',
            notNull: true,
            default: 'open',
        },
        created_at: {
            type: 'TIMESTAMP',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
        updated_at: {
            type: 'TIMESTAMP',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
    });

    pgm.addConstraint(
        'jobs',
        'fk_jobs.company_id_companies.id',
        'FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE',
    );

    pgm.addConstraint(
        'jobs',
        'fk_jobs.category_id_categories.id',
        'FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE CASCADE',
    );
};

exports.down = (pgm) => {
    pgm.dropTable('jobs');
};