const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

const createBookmarksRouter = (bookmarksService) => {
    const router = express.Router();

    // Endpoint di bawah /jobs/:jobId/bookmark
    const jobBookmarkRouter = express.Router({ mergeParams: true });

    jobBookmarkRouter.post('/', authMiddleware, async (req, res, next) => {
        try {
            const bookmark = await bookmarksService.addBookmark(
                req.auth.id,
                req.params.jobId,
            );
            return res.status(201).json({
                status: 'success',
                message: 'Bookmark berhasil ditambahkan',
                data: bookmark,
            });
        } catch (error) {
            return next(error);
        }
    });

    jobBookmarkRouter.get('/:id', authMiddleware, async (req, res, next) => {
        try {
            const bookmark = await bookmarksService.getBookmarkById(
                req.params.jobId,
                req.params.id,
            );
            return res.status(200).json({
                status: 'success',
                data: bookmark,
            });
        } catch (error) {
            return next(error);
        }
    });

    jobBookmarkRouter.delete('/', authMiddleware, async (req, res, next) => {
        try {
            await bookmarksService.deleteBookmark(req.auth.id, req.params.jobId);
            return res.status(200).json({
                status: 'success',
                message: 'Bookmark berhasil dihapus',
            });
        } catch (error) {
            return next(error);
        }
    });

    // Endpoint di bawah /bookmarks
    const userBookmarksRouter = express.Router();

    userBookmarksRouter.get('/', authMiddleware, async (req, res, next) => {
        try {
            const bookmarks = await bookmarksService.getBookmarksByUserId(req.auth.id);
            return res.status(200).json({
                status: 'success',
                data: {
                    bookmarks,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    return {
        jobBookmarkRouter,
        userBookmarksRouter,
    };
};

module.exports = createBookmarksRouter;