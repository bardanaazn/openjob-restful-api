require('dotenv').config();
const express = require('express');

const UsersService = require('./services/UsersService');
const AuthenticationsService = require('./services/AuthenticationsService');
const CompaniesService = require('./services/CompaniesService');
const CategoriesService = require('./services/CategoriesService');
const JobsService = require('./services/JobsService');
const ApplicationsService = require('./services/ApplicationsService');
const BookmarksService = require('./services/BookmarksService');
const ProfileService = require('./services/ProfileService');

const createUsersRouter = require('./api/users');
const createAuthenticationsRouter = require('./api/authentications');
const createCompaniesRouter = require('./api/companies');
const createCategoriesRouter = require('./api/categories');
const createJobsRouter = require('./api/jobs');
const createApplicationsRouter = require('./api/applications');
const createBookmarksRouter = require('./api/bookmarks');
const createProfileRouter = require('./api/profile');

const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();
const host = process.env.HOST || 'localhost';
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

const usersService = new UsersService();
const authenticationsService = new AuthenticationsService();
const companiesService = new CompaniesService();
const categoriesService = new CategoriesService();
const jobsService = new JobsService();
const applicationsService = new ApplicationsService();
const bookmarksService = new BookmarksService();
const profileService = new ProfileService();

const {
    jobBookmarkRouter,
    userBookmarksRouter,
} = createBookmarksRouter(bookmarksService);

app.use('/users', createUsersRouter(usersService));
app.use(
    '/authentications',
    createAuthenticationsRouter(authenticationsService, usersService),
);
app.use('/companies', createCompaniesRouter(companiesService));
app.use('/categories', createCategoriesRouter(categoriesService));
app.use('/jobs/:jobId/bookmark', jobBookmarkRouter);
app.use('/jobs', createJobsRouter(jobsService));
app.use('/applications', createApplicationsRouter(applicationsService));
app.use('/bookmarks', userBookmarksRouter);
app.use('/profile', createProfileRouter(profileService));

app.use((req, res) => {
    res.status(404).json({
        status: 'failed',
        message: 'Resource tidak ditemukan',
    });
});

app.use(errorMiddleware);

app.listen(port, host, () => {
    console.log(`OpenJob API server berjalan di http://${host}:${port}`);
});